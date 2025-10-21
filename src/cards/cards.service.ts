import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { Card, UserCard, MarketOrder, OrderStatus } from '../database/entities';

@Injectable()
export class CardsService {
  constructor(private readonly em: EntityManager) {}

  async getAllCards() {
    return this.em.find(Card, {}, {
      orderBy: [
        { rarity: 'DESC' },
        { power: 'DESC' },
      ],
    });
  }

  async getCardById(id: string) {
    return this.em.findOne(Card, { id });
  }

  async getUserCards(userId: string) {
    return this.em.find(UserCard, { user: userId }, {
      populate: ['card'],
      orderBy: { acquiredAt: 'DESC' },
    });
  }

  async getUserCardsByRarity(userId: string) {
    const userCards = await this.getUserCards(userId);
    
    const grouped = userCards.reduce((acc, uc) => {
      const rarity = uc.card.rarity;
      if (!acc[rarity]) {
        acc[rarity] = [];
      }
      acc[rarity].push(uc);
      return acc;
    }, {} as Record<string, any[]>);

    return grouped;
  }

  async getCardStats(cardId: string) {
    const ownersCount = await this.em.count(UserCard, { card: cardId });
    const marketListings = await this.em.count(MarketOrder, { 
      cardId,
      status: OrderStatus.ACTIVE,
    });

    return {
      ownersCount,
      marketListings,
    };
  }

  async addCardToUser(userId: string, cardId: string) {
    const userCard = this.em.create(UserCard, {
      user: userId as any,
      card: cardId as any,
    });

    await this.em.persistAndFlush(userCard);
    
    return this.em.findOne(UserCard, { id: userCard.id }, { populate: ['card'] });
  }

  async removeCardFromUser(userCardId: string) {
    const userCard = await this.em.findOne(UserCard, { id: userCardId });
    if (userCard) {
      await this.em.removeAndFlush(userCard);
    }
    return userCard;
  }
}
