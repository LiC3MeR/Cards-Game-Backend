import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { ConfigService } from '@nestjs/config';
import { Card, Pack, PackCard, Rarity } from '../database/entities';
import { ImageGeneratorService } from './image-generator.service';

@Injectable()
export class AiService {
  private readonly apiKey: string;
  private readonly apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

  constructor(
    private readonly em: EntityManager,
    private config: ConfigService,
    private imageGenerator: ImageGeneratorService,
  ) {
    this.apiKey = this.config.get('GEMINI_API_KEY');
  }

  /**
   * Определить текущую тему на основе даты
   */
  private getCurrentTheme(): string {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();

    // Хэллоуин
    if (month === 10) {
      return 'Хэллоуин - мистика, тыквы, призраки, ведьмы';
    }
    // Рождество
    if (month === 12 && day >= 20) {
      return 'Рождество и Новый Год - снег, подарки, елки';
    }
    // Валентинов день
    if (month === 2 && day <= 14) {
      return 'День Святого Валентина - любовь, сердца, купидон';
    }
    // Пасха (примерно апрель)
    if (month === 4) {
      return 'Пасха - весна, яйца, кролики, цветы';
    }
    // Лето
    if (month >= 6 && month <= 8) {
      return 'Лето - пляж, солнце, море, отдых';
    }
    // Осень
    if (month >= 9 && month <= 11) {
      return 'Осень - листья, урожай, дождь';
    }
    // Зима
    if (month >= 12 || month <= 2) {
      return 'Зима - снег, лед, холод';
    }
    // Весна
    return 'Весна - цветы, природа, пробуждение';
  }

  /**
   * Генерация карт через Gemini AI
   */
  async generateThematicCards(theme?: string) {
    const actualTheme = theme || this.getCurrentTheme();
    
    const prompt = `Создай 10 карточек для коллекционной карточной игры на тему "${actualTheme}".

Требования:
- Карты должны быть разной редкости (3 COMMON, 3 RARE, 2 EPIC, 2 LEGENDARY)
- Мощь (power) от 10 до 100 зависит от редкости
- Типы карт: Атака, Защита, Поддержка
- Фракции могут быть тематическими
- Названия и описания на русском языке

Верни ТОЛЬКО JSON без дополнительного текста:

{
  "theme": "Название темы",
  "season": "название сезона",
  "cards": [
    {
      "name": "Название карты",
      "description": "Подробное описание карты",
      "rarity": "COMMON",
      "power": 15,
      "type": "Атака",
      "faction": "Тематическая фракция"
    }
  ],
  "pack": {
    "name": "Название пака",
    "description": "Описание пака с темой"
  }
}`;

    try {
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        }),
      });

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0]) {
        throw new Error('Нет ответа от Gemini');
      }

      const generatedText = data.candidates[0].content.parts[0].text;
      
      // Парсим JSON из ответа
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Не удалось распарсить JSON');
      }

      const generatedData = JSON.parse(jsonMatch[0]);
      
      return generatedData;
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Ошибка генерации через AI');
    }
  }

  /**
   * Создать тематический пак с картами
   */
  async createThematicPack(theme?: string, generateImages: boolean = true) {
    const generatedData = await this.generateThematicCards(theme);

    console.log('🎨 Генерация изображений для карт...');
    
    // Генерируем изображения для всех карт
    let imageMap = new Map<string, string>();
    
    if (generateImages) {
      try {
        imageMap = await this.imageGenerator.generateImagesForCards(generatedData.cards);
        console.log(`✅ Сгенерировано ${imageMap.size} изображений`);
      } catch (error) {
        console.error('Ошибка генерации изображений:', error);
      }
    }

    // Создаем карты
    const createdCards: Card[] = [];
    
    for (const cardData of generatedData.cards) {
      const imageUrl = imageMap.get(cardData.name) || '/images/cards/default.jpg';
      
      const card = this.em.create(Card, {
        name: cardData.name,
        description: cardData.description,
        rarity: cardData.rarity as Rarity,
        power: cardData.power,
        type: cardData.type,
        faction: cardData.faction,
        season: generatedData.season,
        isLimited: true,
        imageUrl,
      });
      
      createdCards.push(card);
    }

    // Генерируем изображение для пака
    let packImageUrl = '/images/packs/default.jpg';
    
    if (generateImages) {
      try {
        console.log('🎨 Генерация изображения для пака...');
        packImageUrl = await this.imageGenerator.generatePackImage(
          generatedData.pack.name,
          generatedData.theme
        );
        console.log('✅ Изображение пака готово');
      } catch (error) {
        console.error('Ошибка генерации изображения пака:', error);
      }
    }

    // Создаем пак
    const pack = this.em.create(Pack, {
      name: generatedData.pack.name,
      description: generatedData.pack.description,
      imageUrl: packImageUrl,
      coinPrice: 1000,
      gemPrice: 75,
      cardCount: 7,
    });

    await this.em.persistAndFlush([...createdCards, pack]);

    // Добавляем карты в пак с шансами
    const packCards: PackCard[] = [];
    
    for (const card of createdCards) {
      let dropChance = 10;
      
      switch (card.rarity) {
        case Rarity.COMMON:
          dropChance = 20;
          break;
        case Rarity.RARE:
          dropChance = 10;
          break;
        case Rarity.EPIC:
          dropChance = 5;
          break;
        case Rarity.LEGENDARY:
          dropChance = 2;
          break;
      }

      const packCard = this.em.create(PackCard, {
        pack,
        card,
        dropChance,
      });
      
      packCards.push(packCard);
    }

    await this.em.persistAndFlush(packCards);

    return {
      pack,
      cards: createdCards,
      theme: generatedData.theme,
      season: generatedData.season,
    };
  }

  /**
   * Получить текущий сезон для отображения
   */
  getCurrentSeason() {
    return {
      theme: this.getCurrentTheme(),
      canGenerate: !!this.apiKey,
    };
  }
}

