import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Transaction, TransactionType, Currency } from '../database/entities';
import { UsersService } from '../users/users.service';

@Injectable()
export class EconomyService {
  constructor(
    private readonly em: EntityManager,
    private usersService: UsersService,
  ) {}

  async getTransactions(userId: string, limit = 20) {
    return this.em.find(Transaction, { user: userId }, {
      orderBy: { createdAt: 'DESC' },
      limit,
    });
  }

  async grantDailyBonus(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Проверяем, получал ли пользователь бонус сегодня
    const existingBonus = await this.em.findOne(Transaction, {
      user: userId,
      type: TransactionType.DAILY_BONUS,
      createdAt: { $gte: today },
    });

    if (existingBonus) {
      return { success: false, message: 'Вы уже получили ежедневный бонус' };
    }

    // Начисляем бонус
    const bonusCoins = 100;
    await this.usersService.updateBalance(userId, bonusCoins, 0);

    const transaction = this.em.create(Transaction, {
      user: userId as any,
      type: TransactionType.DAILY_BONUS,
      amount: bonusCoins,
      currency: Currency.COINS,
      description: 'Ежедневный бонус',
    });

    await this.em.persistAndFlush(transaction);

    return {
      success: true,
      message: `Получено ${bonusCoins} монет!`,
      coins: bonusCoins,
    };
  }

  async getBalance(userId: string) {
    const user = await this.usersService.findById(userId);
    return {
      coins: user.coins,
      gems: user.gems,
    };
  }
}
