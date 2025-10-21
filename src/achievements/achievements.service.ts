import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Achievement, UserAchievement, PackOpening, UserCard, MarketOrder, OrderStatus, Transaction, TransactionType, Currency, User } from '../database/entities';

@Injectable()
export class AchievementsService {
  constructor(private readonly em: EntityManager) {}

  async getAllAchievements() {
    return this.em.find(Achievement, {});
  }

  async getUserAchievements(userId: string) {
    return this.em.find(UserAchievement, { user: userId }, {
      populate: ['achievement'],
      orderBy: { unlockedAt: 'DESC' },
    });
  }

  async checkAndUnlockAchievements(userId: string) {
    // Простая логика проверки достижений
    const packsOpened = await this.em.count(PackOpening, { user: userId });
    const cardsOwned = await this.em.count(UserCard, { user: userId });
    const cardsSold = await this.em.count(MarketOrder, {
      seller: userId,
      status: OrderStatus.SOLD,
    });

    // Проверяем достижение "Первый шаг"
    if (packsOpened >= 1) {
      await this.unlockAchievement(userId, 'Первый шаг');
    }

    // Проверяем достижение "Коллекционер"
    if (cardsOwned >= 50) {
      await this.unlockAchievement(userId, 'Коллекционер');
    }

    // Проверяем достижение "Торговец"
    if (cardsSold >= 10) {
      await this.unlockAchievement(userId, 'Торговец');
    }

    return this.getUserAchievements(userId);
  }

  private async unlockAchievement(userId: string, achievementName: string) {
    const achievement = await this.em.findOne(Achievement, { name: achievementName });

    if (!achievement) return;

    // Проверяем, не разблокировано ли уже
    const existing = await this.em.findOne(UserAchievement, {
      user: userId,
      achievement: achievement.id,
    });

    if (existing) return;

    // Разблокируем
    const userAchievement = this.em.create(UserAchievement, {
      user: userId as any,
      achievement: achievement.id as any,
    });

    // Начисляем награду
    const user = await this.em.findOne(User, { id: userId });
    if (user) {
      user.coins += achievement.rewardCoins;
      user.gems += achievement.rewardGems;
    }

    const transaction = this.em.create(Transaction, {
      user: userId as any,
      type: TransactionType.ACHIEVEMENT_REWARD,
      amount: achievement.rewardCoins,
      currency: Currency.COINS,
      description: `Достижение: ${achievement.name}`,
    });

    await this.em.persistAndFlush([userAchievement, user, transaction]);
  }
}
