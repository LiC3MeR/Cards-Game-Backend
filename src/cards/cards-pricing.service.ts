import { Injectable } from '@nestjs/common';
import { Rarity } from '../database/entities';

@Injectable()
export class CardsPricingService {
  // Базовые цены по редкости
  private readonly basePrices = {
    [Rarity.COMMON]: 50,
    [Rarity.RARE]: 200,
    [Rarity.EPIC]: 800,
    [Rarity.LEGENDARY]: 3000,
    [Rarity.MYTHIC]: 10000,
  };

  // Рекомендуемые цены с диапазоном
  private readonly priceRanges = {
    [Rarity.COMMON]: { min: 10, max: 100, recommended: 50 },
    [Rarity.RARE]: { min: 100, max: 500, recommended: 200 },
    [Rarity.EPIC]: { min: 500, max: 2000, recommended: 800 },
    [Rarity.LEGENDARY]: { min: 2000, max: 10000, recommended: 3000 },
    [Rarity.MYTHIC]: { min: 5000, max: 50000, recommended: 10000 },
  };

  /**
   * Получить базовую цену карты
   */
  getBasePrice(rarity: Rarity): number {
    return this.basePrices[rarity] || 50;
  }

  /**
   * Получить рекомендуемую цену с учетом мощи карты
   */
  getRecommendedPrice(rarity: Rarity, power: number = 0): number {
    const basePrice = this.basePrices[rarity] || 50;
    
    // Модификатор на основе мощи (чем мощнее, тем дороже)
    const powerMultiplier = 1 + (power / 100);
    
    return Math.floor(basePrice * powerMultiplier);
  }

  /**
   * Получить динамическую цену с учетом рыночного спроса
   */
  getDynamicPrice(
    rarity: Rarity,
    power: number = 0,
    marketSupply: number = 0,
    marketDemand: number = 0,
  ): number {
    let price = this.getRecommendedPrice(rarity, power);

    // Модификатор спроса/предложения
    if (marketSupply > 0) {
      const supplyDemandRatio = marketDemand / marketSupply;
      
      if (supplyDemandRatio > 2) {
        // Высокий спрос - цена выше
        price = Math.floor(price * 1.5);
      } else if (supplyDemandRatio < 0.5) {
        // Низкий спрос - цена ниже
        price = Math.floor(price * 0.7);
      }
    }

    return price;
  }

  /**
   * Получить диапазон цен для карты
   */
  getPriceRange(rarity: Rarity) {
    return this.priceRanges[rarity] || { min: 10, max: 100, recommended: 50 };
  }

  /**
   * Проверить адекватность цены
   */
  isReasonablePrice(rarity: Rarity, price: number): boolean {
    const range = this.getPriceRange(rarity);
    return price >= range.min && price <= range.max * 2; // Даем немного свободы
  }

  /**
   * Получить подсказку по цене
   */
  getPriceSuggestion(rarity: Rarity, power: number = 0): {
    min: number;
    recommended: number;
    max: number;
    suggestion: string;
  } {
    const range = this.getPriceRange(rarity);
    const recommended = this.getRecommendedPrice(rarity, power);

    let suggestion = '';
    if (power > 80) {
      suggestion = 'Мощная карта! Можно продать дороже';
    } else if (power < 20) {
      suggestion = 'Слабая карта, лучше продать дешевле';
    } else {
      suggestion = 'Средняя цена для этой редкости';
    }

    return {
      min: range.min,
      recommended,
      max: range.max,
      suggestion,
    };
  }

  /**
   * Рассчитать цену пака на основе содержимого
   */
  calculatePackPrice(cardRarities: Rarity[]): number {
    let totalValue = 0;
    
    for (const rarity of cardRarities) {
      totalValue += this.getBasePrice(rarity);
    }

    // Скидка за пак (20%)
    return Math.floor(totalValue * 0.8);
  }

  /**
   * Получить информацию о всех ценах
   */
  getAllPrices() {
    return Object.entries(this.priceRanges).map(([rarity, range]) => ({
      rarity,
      ...range,
      basePrice: this.basePrices[rarity as Rarity],
    }));
  }
}

