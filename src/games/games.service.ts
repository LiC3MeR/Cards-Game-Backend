import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Card, Transaction, TransactionType, Currency } from '../database/entities';
import { CardsService } from '../cards/cards.service';
import { UsersService } from '../users/users.service';
import { ExperienceService } from '../users/experience.service';

@Injectable()
export class GamesService {
  constructor(
    private readonly em: EntityManager,
    private cardsService: CardsService,
    private usersService: UsersService,
    private experienceService: ExperienceService,
  ) {}

  /**
   * Угадай карту - начать игру
   */
  async startGuessCardGame(userId: string, bet: number) {
    if (bet < 10) {
      throw new BadRequestException('Минимальная ставка 10 монет');
    }

    const user = await this.usersService.findById(userId);
    if (user.coins < bet) {
      throw new BadRequestException('Недостаточно монет');
    }

    // Выбираем 3 случайные карты
    const allCards = await this.em.find(Card, {});
    const shuffled = allCards.sort(() => 0.5 - Math.random());
    const selectedCards = shuffled.slice(0, 3);

    // Одна из них правильная
    const correctCard = selectedCards[Math.floor(Math.random() * 3)];

    // Генерируем подсказку
    const hint = this.generateHint(correctCard);

    return {
      gameId: `game_${userId}_${Date.now()}`,
      bet,
      hint,
      options: selectedCards.map(c => ({
        id: c.id,
        name: c.name,
        rarity: c.rarity,
      })),
      correctCardId: correctCard.id, // Не отправляем клиенту!
    };
  }

  /**
   * Угадай карту - ответ
   */
  async answerGuessCard(userId: string, gameId: string, answerId: string, correctCardId: string, bet: number) {
    const user = await this.usersService.findById(userId);

    const isCorrect = answerId === correctCardId;

    if (isCorrect) {
      // Правильный ответ - удваиваем ставку
      const reward = bet * 2;
      await this.usersService.updateBalance(userId, reward - bet, 0);

      const transaction = this.em.create(Transaction, {
        user: userId as any,
        type: TransactionType.ADMIN_GRANT,
        amount: reward - bet,
        currency: Currency.COINS,
        description: 'Выигрыш в "Угадай карту"',
      });

      await this.em.persistAndFlush(transaction);

      // Начисляем XP
      await this.experienceService.grantExperience(userId, 20, 'Выигрыш в мини-игре');

      return {
        success: true,
        correct: true,
        reward,
        message: `🎉 Правильно! Вы выиграли ${reward} монет!`,
      };
    } else {
      // Неправильный ответ - теряем ставку
      await this.usersService.updateBalance(userId, -bet, 0);

      const transaction = this.em.create(Transaction, {
        user: userId as any,
        type: TransactionType.ADMIN_GRANT,
        amount: -bet,
        currency: Currency.COINS,
        description: 'Проигрыш в "Угадай карту"',
      });

      await this.em.persistAndFlush(transaction);

      return {
        success: true,
        correct: false,
        lost: bet,
        message: `😢 Неправильно! Вы потеряли ${bet} монет`,
      };
    }
  }

  /**
   * Удвой или ничего
   */
  async playDoubleOrNothing(userId: string, bet: number) {
    if (bet < 50) {
      throw new BadRequestException('Минимальная ставка 50 монет');
    }

    const user = await this.usersService.findById(userId);
    if (user.coins < bet) {
      throw new BadRequestException('Недостаточно монет');
    }

    // 50% шанс
    const win = Math.random() < 0.5;

    if (win) {
      // Выигрыш - удваиваем
      const reward = bet * 2;
      await this.usersService.updateBalance(userId, reward - bet, 0);

      const transaction = this.em.create(Transaction, {
        user: userId as any,
        type: TransactionType.ADMIN_GRANT,
        amount: reward - bet,
        currency: Currency.COINS,
        description: 'Выигрыш в "Удвой или ничего"',
      });

      await this.em.persistAndFlush(transaction);

      await this.experienceService.grantExperience(userId, 30, 'Выигрыш в азартной игре');

      return {
        success: true,
        win: true,
        reward,
        message: `🎉 Вы выиграли! Получено ${reward} монет!`,
      };
    } else {
      // Проигрыш
      await this.usersService.updateBalance(userId, -bet, 0);

      const transaction = this.em.create(Transaction, {
        user: userId as any,
        type: TransactionType.ADMIN_GRANT,
        amount: -bet,
        currency: Currency.COINS,
        description: 'Проигрыш в "Удвой или ничего"',
      });

      await this.em.persistAndFlush(transaction);

      return {
        success: true,
        win: false,
        lost: bet,
        message: `😢 Не повезло! Вы потеряли ${bet} монет`,
      };
    }
  }

  /**
   * Генерация подсказки для угадайки
   */
  private generateHint(card: Card): string {
    const hints = [
      `Эта карта имеет редкость ${card.rarity}`,
      `Мощь этой карты ${card.power}`,
      `Эта карта принадлежит фракции ${card.faction}`,
      `Это карта типа ${card.type}`,
      `Название начинается на "${card.name[0]}"`,
    ];

    return hints[Math.floor(Math.random() * hints.length)];
  }
}

