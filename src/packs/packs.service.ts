import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Pack, PackOpening, Transaction, TransactionType, Currency, QuestObjective } from '../database/entities';
import { CardsService } from '../cards/cards.service';
import { UsersService } from '../users/users.service';
import { ExperienceService } from '../users/experience.service';
import { QuestsService } from '../quests/quests.service';

@Injectable()
export class PacksService {
  constructor(
    private readonly em: EntityManager,
    private cardsService: CardsService,
    private usersService: UsersService,
    private experienceService: ExperienceService,
    private questsService: QuestsService,
  ) {}

  async getAllPacks() {
    return this.em.find(Pack, { isAvailable: true });
  }

  async getPackById(id: string) {
    return this.em.findOne(Pack, { id }, {
      populate: ['cards', 'cards.card'],
    });
  }

  async openPack(userId: string, packId: string) {
    // Получаем пак
    const pack = await this.getPackById(packId);
    if (!pack) {
      throw new BadRequestException('Пак не найден');
    }

    // Получаем пользователя
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new BadRequestException('Пользователь не найден');
    }

    // Проверяем баланс
    if (pack.coinPrice > 0 && user.coins < pack.coinPrice) {
      throw new BadRequestException('Недостаточно монет');
    }
    if (pack.gemPrice > 0 && user.gems < pack.gemPrice) {
      throw new BadRequestException('Недостаточно гемов');
    }

    // Генерируем дроп
    const droppedCards = await this.generateDrop(pack);

    // Списываем валюту
    await this.usersService.updateBalance(
      userId,
      -pack.coinPrice,
      -pack.gemPrice,
    );

    // Добавляем карты пользователю
    const userCards = [];
    for (const cardId of droppedCards) {
      const userCard = await this.cardsService.addCardToUser(userId, cardId);
      userCards.push(userCard);
    }

    // Создаем запись об открытии
    const opening = this.em.create(PackOpening, {
      user: userId as any,
      pack: packId as any,
      cardsWon: droppedCards,
      paidCoins: pack.coinPrice,
      paidGems: pack.gemPrice,
    });

    // Записываем транзакцию
    const transaction = this.em.create(Transaction, {
      user: userId as any,
      type: TransactionType.PACK_PURCHASE,
      amount: pack.coinPrice > 0 ? pack.coinPrice : pack.gemPrice,
      currency: pack.coinPrice > 0 ? Currency.COINS : Currency.GEMS,
      description: `Открыт пак: ${pack.name}`,
    });

    await this.em.persistAndFlush([opening, transaction]);

    // Начисляем XP за открытие пака
    await this.experienceService.grantPackOpenXP(userId);

    // Начисляем XP за каждую полученную карту
    for (const userCard of userCards) {
      await this.experienceService.grantCardXP(userId, userCard.card.rarity);
    }

    // Обновляем квесты
    await this.questsService.updateQuestProgress(userId, QuestObjective.OPEN_PACKS, 1);
    await this.questsService.updateQuestProgress(userId, QuestObjective.COLLECT_CARDS, userCards.length);

    return {
      pack,
      cards: userCards,
    };
  }

  private async generateDrop(pack: any): Promise<string[]> {
    const droppedCards: string[] = [];
    const packCards = pack.cards.getItems();

    if (!packCards || packCards.length === 0) {
      throw new BadRequestException('В паке нет карт');
    }

    // Генерируем нужное количество карт
    for (let i = 0; i < pack.cardCount; i++) {
      const card = this.selectRandomCard(packCards);
      droppedCards.push(card.card.id);
    }

    return droppedCards;
  }

  private selectRandomCard(packCards: any[]): any {
    // Вычисляем общую сумму шансов
    const totalChance = packCards.reduce((sum, pc) => sum + pc.dropChance, 0);
    
    // Генерируем случайное число
    let random = Math.random() * totalChance;
    
    // Выбираем карту на основе шанса
    for (const packCard of packCards) {
      random -= packCard.dropChance;
      if (random <= 0) {
        return packCard;
      }
    }
    
    return packCards[packCards.length - 1];
  }

  async getUserPackHistory(userId: string) {
    return this.em.find(PackOpening, { user: userId }, {
      populate: ['pack'],
      orderBy: { openedAt: 'DESC' },
      limit: 20,
    });
  }
}
