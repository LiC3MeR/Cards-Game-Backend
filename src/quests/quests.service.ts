import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Quest, UserQuest, QuestType, QuestObjective } from '../database/entities';
import { UsersService } from '../users/users.service';
import { ExperienceService } from '../users/experience.service';

@Injectable()
export class QuestsService {
  constructor(
    private readonly em: EntityManager,
    private usersService: UsersService,
    private experienceService: ExperienceService,
  ) {}

  /**
   * Создать дневные квесты
   */
  async createDailyQuests() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dailyQuests = [
      {
        name: 'Открой 3 пака',
        description: 'Откройте 3 пака любого типа',
        type: QuestType.DAILY,
        objective: QuestObjective.OPEN_PACKS,
        targetCount: 3,
        rewardCoins: 200,
        rewardXP: 100,
        expiresAt: tomorrow,
      },
      {
        name: 'Продай 5 карт',
        description: 'Продайте 5 карт любым способом',
        type: QuestType.DAILY,
        objective: QuestObjective.SELL_CARDS,
        targetCount: 5,
        rewardCoins: 150,
        rewardXP: 80,
        expiresAt: tomorrow,
      },
      {
        name: 'Выиграй 2 боя',
        description: 'Победите в 2 PvE боях',
        type: QuestType.DAILY,
        objective: QuestObjective.WIN_BATTLES,
        targetCount: 2,
        rewardCoins: 300,
        rewardXP: 150,
        expiresAt: tomorrow,
      },
    ];

    for (const questData of dailyQuests) {
      const quest = this.em.create(Quest, questData);
      await this.em.persistAndFlush(quest);
    }

    return dailyQuests.length;
  }

  /**
   * Получить активные квесты пользователя
   */
  async getUserQuests(userId: string) {
    const now = new Date();
    
    const userQuests = await this.em.find(UserQuest, { user: userId }, {
      populate: ['quest'],
    });

    // Фильтруем активные
    return userQuests.filter(uq => 
      !uq.completed && 
      uq.quest.isActive &&
      (!uq.quest.expiresAt || uq.quest.expiresAt > now)
    );
  }

  /**
   * Обновить прогресс квеста
   */
  async updateQuestProgress(userId: string, objective: QuestObjective, count: number = 1) {
    // Получаем активные квесты этого типа
    const activeQuests = await this.em.find(Quest, {
      objective,
      isActive: true,
    });

    for (const quest of activeQuests) {
      // Получаем или создаем прогресс
      let userQuest = await this.em.findOne(UserQuest, {
        user: userId,
        quest: quest.id,
      }, { populate: ['quest'] });

      if (!userQuest) {
        userQuest = this.em.create(UserQuest, {
          user: userId as any,
          quest: quest.id as any,
          progress: 0,
        });
      }

      if (userQuest.completed) continue;

      // Обновляем прогресс
      userQuest.progress += count;

      // Проверяем завершение
      if (userQuest.progress >= quest.targetCount) {
        userQuest.completed = true;
        userQuest.completedAt = new Date();

        // Выдаем награды
        await this.usersService.updateBalance(userId, quest.rewardCoins, quest.rewardGems);
        
        if (quest.rewardXP > 0) {
          await this.experienceService.grantExperience(userId, quest.rewardXP, `Квест: ${quest.name}`);
        }
      }

      await this.em.persistAndFlush(userQuest);
    }
  }

  /**
   * Получить доступные квесты
   */
  async getAvailableQuests() {
    const now = new Date();
    
    return this.em.find(Quest, {
      isActive: true,
      $or: [
        { expiresAt: { $gte: now } },
        { expiresAt: null },
      ],
    });
  }
}

