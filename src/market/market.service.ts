import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { MarketOrder, OrderStatus, Transaction, TransactionType, Currency, UserCard, QuestObjective, User } from '../database/entities';
import { CreateOrderDto } from './dto/create-order.dto';
import { CardsService } from '../cards/cards.service';
import { UsersService } from '../users/users.service';
import { CardsPricingService } from '../cards/cards-pricing.service';
import { ExperienceService } from '../users/experience.service';
import { QuestsService } from '../quests/quests.service';

@Injectable()
export class MarketService {
  constructor(
    private readonly em: EntityManager,
    private cardsService: CardsService,
    private usersService: UsersService,
    private pricingService: CardsPricingService,
    private experienceService: ExperienceService,
    private questsService: QuestsService,
  ) {}

  async getActiveOrders(limit = 50, rarity?: string): Promise<any[]> {
    const where: any = { status: OrderStatus.ACTIVE };

    const orders = await this.em.find(MarketOrder, where, {
      populate: ['seller'],
      limit,
      orderBy: { createdAt: 'DESC' },
    });

    // Получаем информацию о картах
    const ordersWithCards = await Promise.all(
      orders.map(async (order) => {
        const card = await this.cardsService.getCardById(order.cardId);
        return {
          ...order,
          card,
        };
      }),
    );

    return ordersWithCards;
  }

  async createOrder(userId: string, dto: CreateOrderDto) {
    // Проверяем, что карта принадлежит пользователю
    const userCards = await this.cardsService.getUserCards(userId);
    const userCard = userCards.find(uc => uc.id === dto.userCardId);

    if (!userCard) {
      throw new BadRequestException('Карта не найдена в вашей коллекции');
    }

    // Создаем ордер
    const order = this.em.create(MarketOrder, {
      seller: userId as any,
      cardId: userCard.card.id,
      price: dto.price,
    });

    await this.em.persistAndFlush(order);

    // Удаляем карту из коллекции пользователя
    await this.cardsService.removeCardFromUser(dto.userCardId);

    const orderWithSeller = await this.em.findOne(MarketOrder, { id: order.id }, {
      populate: ['seller'],
    });

    return orderWithSeller;
  }

  /**
   * Быстрая продажа - моментально продать системе
   */
  async quickSell(userId: string, userCardId: string) {
    // Проверяем, что карта принадлежит пользователю
    const userCards = await this.cardsService.getUserCards(userId);
    const userCard = userCards.find(uc => uc.id === userCardId);

    if (!userCard) {
      throw new BadRequestException('Карта не найдена в вашей коллекции');
    }

    // Получаем минимальную цену
    const priceRange = this.pricingService.getPriceRange(userCard.card.rarity);
    const quickSellPrice = Math.floor(priceRange.min * 0.8); // 80% от минимальной цены

    // Начисляем монеты пользователю
    await this.usersService.updateBalance(userId, quickSellPrice, 0);

    // Удаляем карту
    await this.cardsService.removeCardFromUser(userCardId);

    // Создаем транзакцию
    const transaction = this.em.create(Transaction, {
      user: userId as any,
      type: TransactionType.CARD_SOLD,
      amount: quickSellPrice,
      currency: Currency.COINS,
      description: `Быстрая продажа: ${userCard.card.name}`,
    });

    await this.em.persistAndFlush(transaction);

    // Начисляем XP за продажу
    await this.experienceService.grantSellXP(userId);

    // Обновляем квесты
    await this.questsService.updateQuestProgress(userId, QuestObjective.SELL_CARDS, 1);

    return {
      success: true,
      coins: quickSellPrice,
      message: `Карта продана за ${quickSellPrice} монет`,
    };
  }

  async buyOrder(buyerId: string, orderId: string) {
    const order = await this.em.findOne(MarketOrder, { id: orderId }, {
      populate: ['seller'],
    });

    if (!order) {
      throw new NotFoundException('Ордер не найден');
    }

    if (order.status !== OrderStatus.ACTIVE) {
      throw new BadRequestException('Ордер уже неактивен');
    }

    if (order.seller.id === buyerId) {
      throw new BadRequestException('Нельзя купить свою же карту');
    }

    // Проверяем баланс покупателя
    const buyer = await this.usersService.findById(buyerId);
    if (buyer.coins < order.price) {
      throw new BadRequestException('Недостаточно монет');
    }

    // Списываем монеты у покупателя
    await this.usersService.updateBalance(buyerId, -order.price, 0);

    // Начисляем монеты продавцу
    await this.usersService.updateBalance(order.seller.id, order.price, 0);

    // Добавляем карту покупателю
    await this.cardsService.addCardToUser(buyerId, order.cardId);

    // Обновляем статус ордера
    order.status = OrderStatus.SOLD;
    order.buyerId = buyerId;
    order.soldAt = new Date();

    // Создаем транзакции
    const transaction1 = this.em.create(Transaction, {
      user: buyerId as any,
      type: TransactionType.CARD_PURCHASED,
      amount: -order.price,
      currency: Currency.COINS,
      description: 'Куплена карта на рынке',
    });

    const transaction2 = this.em.create(Transaction, {
      user: order.seller.id as any,
      type: TransactionType.CARD_SOLD,
      amount: order.price,
      currency: Currency.COINS,
      description: 'Продана карта на рынке',
    });

    await this.em.persistAndFlush([order, transaction1, transaction2]);

    // Начисляем XP покупателю и продавцу
    await this.experienceService.grantExperience(buyerId, 5, 'Покупка карты');
    await this.experienceService.grantSellXP(order.seller.id);

    // Обновляем квесты
    await this.questsService.updateQuestProgress(buyerId, QuestObjective.BUY_CARDS, 1);
    await this.questsService.updateQuestProgress(order.seller.id, QuestObjective.SELL_CARDS, 1);

    // Повышаем репутацию за честную сделку
    const buyerUser = await this.em.findOne(User, { id: buyerId });
    const sellerUser = await this.em.findOne(User, { id: order.seller.id });
    
    if (buyerUser) {
      buyerUser.reputation += 1;
    }
    if (sellerUser) {
      sellerUser.reputation += 2; // Продавцу больше
    }
    
    await this.em.persistAndFlush([buyerUser, sellerUser]);

    return { success: true, message: 'Карта успешно куплена' };
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.em.findOne(MarketOrder, { id: orderId });

    if (!order) {
      throw new NotFoundException('Ордер не найден');
    }

    if (order.seller.id !== userId) {
      throw new BadRequestException('Это не ваш ордер');
    }

    if (order.status !== OrderStatus.ACTIVE) {
      throw new BadRequestException('Ордер уже неактивен');
    }

    // Возвращаем карту пользователю
    await this.cardsService.addCardToUser(userId, order.cardId);

    // Отменяем ордер
    order.status = OrderStatus.CANCELLED;
    await this.em.persistAndFlush(order);

    return { success: true, message: 'Ордер отменен' };
  }

  async getUserOrders(userId: string): Promise<any[]> {
    const orders = await this.em.find(MarketOrder, { seller: userId }, {
      orderBy: { createdAt: 'DESC' },
    });

    const ordersWithCards = await Promise.all(
      orders.map(async (order) => {
        const card = await this.cardsService.getCardById(order.cardId);
        return { ...order, card };
      }),
    );

    return ordersWithCards;
  }
}
