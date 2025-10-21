import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { User, UserCard, PackOpening, UserAchievement } from '../database/entities';

@Injectable()
export class UsersService {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<User> {
    return this.em.findOne(User, { id }, {
      fields: [
        'id', 'email', 'username', 'avatar', 'coins', 'gems',
        'level', 'experience', 'reputation', 'isAdmin', 'lastLoginAt', 'createdAt'
      ] as any,
    });
  }

  async getProfile(userId: string): Promise<any> {
    const user = await this.findById(userId);
    
    const cardCount = await this.em.count(UserCard, { user: userId });
    const packsOpened = await this.em.count(PackOpening, { user: userId });
    const achievementsCount = await this.em.count(UserAchievement, { user: userId });

    // Проверяем получал ли пользователь бонус сегодня
    const canClaimDailyBonus = await this.canClaimDailyBonus(userId);

    return {
      ...user,
      stats: {
        cardCount,
        packsOpened,
        achievementsCount,
      },
      canClaimDailyBonus,
    };
  }

  async canClaimDailyBonus(userId: string): Promise<boolean> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { Transaction, TransactionType } = await import('../database/entities');

    const existingBonus = await this.em.findOne(Transaction, {
      user: userId,
      type: TransactionType.DAILY_BONUS,
      createdAt: { $gte: today },
    });

    return !existingBonus;
  }

  async updateBalance(userId: string, coins: number, gems: number) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) return null;

    user.coins += coins;
    user.gems += gems;
    
    await this.em.persistAndFlush(user);
    return user;
  }
}
