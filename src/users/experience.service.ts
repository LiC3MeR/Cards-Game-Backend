import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { User, Rarity } from '../database/entities';

@Injectable()
export class ExperienceService {
  constructor(private readonly em: EntityManager) {}

  // XP за разные действия
  private readonly XP_REWARDS = {
    OPEN_PACK: 50,
    CARD_COMMON: 10,
    CARD_RARE: 25,
    CARD_EPIC: 60,
    CARD_LEGENDARY: 150,
    CARD_MYTHIC: 500,
    SELL_CARD: 5,
    BUY_CARD: 5,
    FUSION: 30,
    WIN_BATTLE: 100,
    DAILY_LOGIN: 20,
    ACHIEVEMENT: 200,
  };

  /**
   * Начислить опыт пользователю
   */
  async grantExperience(userId: string, amount: number, reason?: string) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) return null;

    const oldLevel = user.level;
    user.experience += amount;

    // Проверяем повышение уровня
    const newLevel = this.calculateLevel(user.experience);
    
    if (newLevel > oldLevel) {
      user.level = newLevel;
      // Бонус за повышение уровня
      user.coins += newLevel * 100;
      user.gems += Math.floor(newLevel / 5);
    }

    await this.em.persistAndFlush(user);

    return {
      oldLevel,
      newLevel: user.level,
      leveledUp: newLevel > oldLevel,
      experience: user.experience,
      nextLevelXP: this.getXPForNextLevel(user.level),
      reward: newLevel > oldLevel ? {
        coins: newLevel * 100,
        gems: Math.floor(newLevel / 5),
      } : null,
    };
  }

  /**
   * Рассчитать уровень по опыту
   */
  private calculateLevel(experience: number): number {
    // Формула: Level = floor(sqrt(XP / 100))
    return Math.floor(Math.sqrt(experience / 100));
  }

  /**
   * XP необходимый для следующего уровня
   */
  private getXPForNextLevel(level: number): number {
    return (level + 1) * (level + 1) * 100;
  }

  /**
   * Начислить XP за открытие пака
   */
  async grantPackOpenXP(userId: string) {
    return this.grantExperience(userId, this.XP_REWARDS.OPEN_PACK, 'Открытие пака');
  }

  /**
   * Начислить XP за получение карты
   */
  async grantCardXP(userId: string, rarity: Rarity) {
    const xpMap = {
      [Rarity.COMMON]: this.XP_REWARDS.CARD_COMMON,
      [Rarity.RARE]: this.XP_REWARDS.CARD_RARE,
      [Rarity.EPIC]: this.XP_REWARDS.CARD_EPIC,
      [Rarity.LEGENDARY]: this.XP_REWARDS.CARD_LEGENDARY,
      [Rarity.MYTHIC]: this.XP_REWARDS.CARD_MYTHIC,
    };

    return this.grantExperience(userId, xpMap[rarity] || 10, `Получена ${rarity} карта`);
  }

  /**
   * Начислить XP за продажу
   */
  async grantSellXP(userId: string) {
    return this.grantExperience(userId, this.XP_REWARDS.SELL_CARD, 'Продажа карты');
  }

  /**
   * Начислить XP за fusion
   */
  async grantFusionXP(userId: string) {
    return this.grantExperience(userId, this.XP_REWARDS.FUSION, 'Улучшение карты');
  }

  /**
   * Получить информацию о прогрессе
   */
  async getProgress(userId: string) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) return null;

    const currentLevel = user.level;
    const currentXP = user.experience;
    const xpForCurrentLevel = currentLevel * currentLevel * 100;
    const xpForNextLevel = this.getXPForNextLevel(currentLevel);
    const xpInCurrentLevel = currentXP - xpForCurrentLevel;
    const xpNeededForNextLevel = xpForNextLevel - currentXP;

    return {
      level: currentLevel,
      experience: currentXP,
      xpInCurrentLevel,
      xpForNextLevel: xpNeededForNextLevel,
      progressPercent: (xpInCurrentLevel / (xpForNextLevel - xpForCurrentLevel)) * 100,
    };
  }
}

