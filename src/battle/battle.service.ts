import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Card, UserCard, Transaction, TransactionType, Currency, QuestObjective, User } from '../database/entities';
import { CardsService } from '../cards/cards.service';
import { UsersService } from '../users/users.service';
import { ExperienceService } from '../users/experience.service';
import { QuestsService } from '../quests/quests.service';

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

@Injectable()
export class BattleService {
  constructor(
    private readonly em: EntityManager,
    private cardsService: CardsService,
    private usersService: UsersService,
    private experienceService: ExperienceService,
    private questsService: QuestsService,
  ) {}

  /**
   * PvE бой
   */
  async startPvEBattle(userId: string, userCardIds: string[], difficulty: Difficulty) {
    if (userCardIds.length !== 5) {
      throw new BadRequestException('Нужно выбрать ровно 5 карт');
    }

    // Получаем карты игрока
    const playerCards = await this.em.find(UserCard, {
      id: { $in: userCardIds },
      user: userId,
    }, { populate: ['card'] });

    if (playerCards.length !== 5) {
      throw new BadRequestException('Некоторые карты не найдены');
    }

    // Расчет силы игрока
    const playerPower = this.calculatePower(playerCards.map(uc => uc.card));

    // Генерация противника
    const enemyPower = this.generateEnemyPower(difficulty);
    const enemyName = this.getEnemyName(difficulty);

    // Определяем победителя
    const playerWins = playerPower > enemyPower;

    // Награды
    let reward = 0;
    let xpReward = 0;

    if (playerWins) {
      switch (difficulty) {
        case Difficulty.EASY:
          reward = 100;
          xpReward = 50;
          break;
        case Difficulty.MEDIUM:
          reward = 300;
          xpReward = 150;
          break;
        case Difficulty.HARD:
          reward = 800;
          xpReward = 400;
          break;
      }

      // Начисляем награду
      await this.usersService.updateBalance(userId, reward, 0);

      const transaction = this.em.create(Transaction, {
        user: userId as any,
        type: TransactionType.ADMIN_GRANT,
        amount: reward,
        currency: Currency.COINS,
        description: `Победа в PvE бою (${difficulty})`,
      });

      await this.em.persistAndFlush(transaction);

      // Начисляем XP
      await this.experienceService.grantExperience(userId, xpReward, 'Победа в бою');

      // Обновляем квесты
      await this.questsService.updateQuestProgress(userId, QuestObjective.WIN_BATTLES, 1);

      // Повышаем репутацию
      const user = await this.em.findOne(User, { id: userId });
      if (user) {
        user.reputation += 5;
        await this.em.persistAndFlush(user);
      }
    }

    return {
      playerPower,
      enemyPower,
      enemyName,
      win: playerWins,
      reward: playerWins ? reward : 0,
      xpReward: playerWins ? xpReward : 0,
      message: playerWins 
        ? `🎉 Победа! Вы победили ${enemyName}!`
        : `😢 Поражение! ${enemyName} оказался сильнее`,
    };
  }

  /**
   * Рассчитать силу команды
   */
  private calculatePower(cards: Card[]): number {
    let totalPower = cards.reduce((sum, card) => sum + card.power, 0);

    // Бонус за синергию фракций
    const factions = cards.map(c => c.faction);
    const uniqueFactions = new Set(factions);
    
    if (uniqueFactions.size === 1) {
      // Все карты одной фракции
      totalPower = Math.floor(totalPower * 1.2); // +20%
    }

    // Бонус за типы
    const types = cards.map(c => c.type);
    const typeCount: Record<string, number> = types.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    if (Object.values(typeCount).some((count: number) => count >= 3)) {
      // 3+ карты одного типа
      totalPower = Math.floor(totalPower * 1.1); // +10%
    }

    // Бонус за легендарки
    const hasLegendary = cards.some(c => 
      c.rarity === 'LEGENDARY' || c.rarity === 'MYTHIC'
    );
    
    if (hasLegendary) {
      totalPower = Math.floor(totalPower * 1.15); // +15%
    }

    return totalPower;
  }

  /**
   * Генерация силы противника
   */
  private generateEnemyPower(difficulty: Difficulty): number {
    switch (difficulty) {
      case Difficulty.EASY:
        return 80 + Math.floor(Math.random() * 40); // 80-120
      case Difficulty.MEDIUM:
        return 150 + Math.floor(Math.random() * 50); // 150-200
      case Difficulty.HARD:
        return 250 + Math.floor(Math.random() * 100); // 250-350
      default:
        return 100;
    }
  }

  /**
   * Имя противника
   */
  private getEnemyName(difficulty: Difficulty): string {
    const enemies = {
      [Difficulty.EASY]: ['Гоблин-разбойник', 'Дикий волк', 'Слабый скелет'],
      [Difficulty.MEDIUM]: ['Орк-воин', 'Темный маг', 'Каменный тролль'],
      [Difficulty.HARD]: ['Древний дракон', 'Демон-лорд', 'Титан хаоса'],
    };

    const list = enemies[difficulty] || enemies[Difficulty.EASY];
    return list[Math.floor(Math.random() * list.length)];
  }
}

