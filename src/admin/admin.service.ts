import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { User, Card, Pack, PackCard, Rarity } from '../database/entities';
import { UsersService } from '../users/users.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly em: EntityManager,
    private usersService: UsersService,
  ) {}

  /**
   * Получить всех пользователей
   */
  async getAllUsers(limit = 50, offset = 0) {
    const users = await this.em.find(User, {}, {
      limit,
      offset,
      orderBy: { createdAt: 'DESC' },
    });

    const total = await this.em.count(User, {});

    return {
      users: users.map(u => ({
        id: u.id,
        email: u.email,
        username: u.username,
        coins: u.coins,
        gems: u.gems,
        level: u.level,
        experience: u.experience,
        reputation: u.reputation,
        isAdmin: u.isAdmin,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
      total,
      limit,
      offset,
    };
  }

  /**
   * Обновить баланс пользователя
   */
  async updateUserBalance(userId: string, coins: number, gems: number) {
    return this.usersService.updateBalance(userId, coins, gems);
  }

  /**
   * Установить баланс пользователя
   */
  async setUserBalance(userId: string, coins: number, gems: number) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new BadRequestException('Пользователь не найден');
    }

    user.coins = coins;
    user.gems = gems;

    await this.em.persistAndFlush(user);
    return user;
  }

  /**
   * Изменить уровень пользователя
   */
  async setUserLevel(userId: string, level: number, experience: number) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new BadRequestException('Пользователь не найден');
    }

    user.level = level;
    user.experience = experience;

    await this.em.persistAndFlush(user);
    return user;
  }

  /**
   * Сделать админом
   */
  async toggleAdmin(userId: string) {
    const user = await this.em.findOne(User, { id: userId });
    if (!user) {
      throw new BadRequestException('Пользователь не найден');
    }

    user.isAdmin = !user.isAdmin;

    await this.em.persistAndFlush(user);
    return user;
  }

  /**
   * Создать карту
   */
  async createCard(cardData: {
    name: string;
    description: string;
    imageUrl: string;
    rarity: Rarity;
    power: number;
    type: string;
    faction: string;
    season?: string;
    isLimited?: boolean;
  }) {
    const card = this.em.create(Card, cardData);
    await this.em.persistAndFlush(card);
    return card;
  }

  /**
   * Обновить карту
   */
  async updateCard(cardId: string, updates: Partial<Card>) {
    const card = await this.em.findOne(Card, { id: cardId });
    if (!card) {
      throw new BadRequestException('Карта не найдена');
    }

    Object.assign(card, updates);
    await this.em.persistAndFlush(card);
    return card;
  }

  /**
   * Удалить карту
   */
  async deleteCard(cardId: string) {
    const card = await this.em.findOne(Card, { id: cardId });
    if (!card) {
      throw new BadRequestException('Карта не найдена');
    }

    await this.em.removeAndFlush(card);
    return { success: true, message: 'Карта удалена' };
  }

  /**
   * Создать пак
   */
  async createPack(packData: {
    name: string;
    description: string;
    imageUrl: string;
    coinPrice: number;
    gemPrice: number;
    cardCount: number;
  }) {
    const pack = this.em.create(Pack, packData);
    await this.em.persistAndFlush(pack);
    return pack;
  }

  /**
   * Обновить пак
   */
  async updatePack(packId: string, updates: Partial<Pack>) {
    const pack = await this.em.findOne(Pack, { id: packId });
    if (!pack) {
      throw new BadRequestException('Пак не найден');
    }

    Object.assign(pack, updates);
    await this.em.persistAndFlush(pack);
    return pack;
  }

  /**
   * Добавить карту в пак
   */
  async addCardToPack(packId: string, cardId: string, dropChance: number) {
    const packCard = this.em.create(PackCard, {
      pack: packId as any,
      card: cardId as any,
      dropChance,
    });

    await this.em.persistAndFlush(packCard);
    return packCard;
  }

  /**
   * Удалить карту из пака
   */
  async removeCardFromPack(packCardId: string) {
    const packCard = await this.em.findOne(PackCard, { id: packCardId });
    if (!packCard) {
      throw new BadRequestException('Связь не найдена');
    }

    await this.em.removeAndFlush(packCard);
    return { success: true };
  }

  /**
   * Статистика
   */
  async getStats() {
    const totalUsers = await this.em.count(User, {});
    const totalCards = await this.em.count(Card, {});
    const totalPacks = await this.em.count(Pack, {});
    
    const activeUsers = await this.em.count(User, {
      lastLoginAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    });

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
      },
      cards: {
        total: totalCards,
      },
      packs: {
        total: totalPacks,
      },
    };
  }
}

