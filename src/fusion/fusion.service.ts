import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Card, UserCard, Rarity, Transaction, TransactionType, Currency, QuestObjective } from '../database/entities';
import { CardsService } from '../cards/cards.service';
import { UsersService } from '../users/users.service';
import { ExperienceService } from '../users/experience.service';
import { QuestsService } from '../quests/quests.service';

@Injectable()
export class FusionService {
  constructor(
    private readonly em: EntityManager,
    private cardsService: CardsService,
    private usersService: UsersService,
    private experienceService: ExperienceService,
    private questsService: QuestsService,
  ) {}

  private readonly rarityUpgrade = {
    [Rarity.COMMON]: Rarity.RARE,
    [Rarity.RARE]: Rarity.EPIC,
    [Rarity.EPIC]: Rarity.LEGENDARY,
    [Rarity.LEGENDARY]: Rarity.MYTHIC,
  };

  private readonly fusionCosts = {
    [Rarity.COMMON]: 100,
    [Rarity.RARE]: 500,
    [Rarity.EPIC]: 2000,
    [Rarity.LEGENDARY]: 5000,
  };

  async fuseCards(userId: string, cardIds: string[]) {
    if (cardIds.length !== 3) {
      throw new BadRequestException('Нужно ровно 3 карты для улучшения');
    }

    // Получаем карты пользователя
    const userCards = await this.em.find(UserCard, {
      id: { $in: cardIds },
      user: userId,
    }, { populate: ['card'] });

    if (userCards.length !== 3) {
      throw new BadRequestException('Некоторые карты не найдены');
    }

    // Проверяем что все карты одинаковые
    const firstCardId = userCards[0].card.id;
    const allSame = userCards.every(uc => uc.card.id === firstCardId);
    
    if (!allSame) {
      throw new BadRequestException('Все карты должны быть одинаковыми');
    }

    const sourceCard = userCards[0].card;
    const targetRarity = this.rarityUpgrade[sourceCard.rarity];

    if (!targetRarity) {
      throw new BadRequestException('Эту карту нельзя улучшить');
    }

    // Проверяем баланс
    const cost = this.fusionCosts[sourceCard.rarity] || 0;
    const user = await this.usersService.findById(userId);
    
    if (user.coins < cost) {
      throw new BadRequestException('Недостаточно монет');
    }

    // Списываем монеты
    await this.usersService.updateBalance(userId, -cost, 0);

    // Удаляем 3 карты
    for (const userCard of userCards) {
      await this.em.remove(userCard);
    }

    // Получаем случайную карту нужной редкости
    const availableCards = await this.em.find(Card, { rarity: targetRarity });
    
    if (availableCards.length === 0) {
      throw new BadRequestException('Нет доступных карт для этой редкости');
    }

    const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)];

    // Добавляем новую карту
    const newUserCard = this.em.create(UserCard, {
      user: userId as any,
      card: randomCard.id as any,
    });

    // Создаем транзакцию
    const transaction = this.em.create(Transaction, {
      user: userId as any,
      type: TransactionType.ADMIN_GRANT,
      amount: -cost,
      currency: Currency.COINS,
      description: `Fusion: ${sourceCard.name} → ${randomCard.name}`,
    });

    await this.em.persistAndFlush([newUserCard, transaction]);

    // Загружаем полную информацию о новой карте
    await this.em.populate(newUserCard, ['card']);

    // Начисляем XP за fusion
    await this.experienceService.grantFusionXP(userId);
    
    // Начисляем XP за полученную карту
    await this.experienceService.grantCardXP(userId, randomCard.rarity);

    // Обновляем квесты
    await this.questsService.updateQuestProgress(userId, QuestObjective.FUSE_CARDS, 1);

    return {
      success: true,
      newCard: newUserCard,
      cost,
    };
  }

  async getFusionRecipes() {
    return Object.entries(this.rarityUpgrade).map(([from, to]) => ({
      from,
      to,
      cost: this.fusionCosts[from as Rarity] || 0,
      required: 3,
    }));
  }
}

