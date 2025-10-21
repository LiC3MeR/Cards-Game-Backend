import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class ImageGeneratorService {
  // Pollinations.ai - полностью бесплатно!
  private readonly imageApiUrl = 'https://image.pollinations.ai/prompt';

  /**
   * Генерация изображения для карты
   */
  async generateCardImage(cardName: string, description: string, rarity: string): Promise<string> {
    // Создаем промпт для изображения
    const imagePrompt = this.createImagePrompt(cardName, description, rarity);
    
    // URL для генерации
    const imageUrl = `${this.imageApiUrl}/${encodeURIComponent(imagePrompt)}?width=512&height=768&model=flux&nologo=true`;
    
    // Скачиваем изображение
    try {
      const response = await fetch(imageUrl);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Сохраняем в backend/public/images/cards/
      const fileName = `${cardName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.jpg`;
      const savePath = path.join(process.cwd(), 'public', 'images', 'cards', fileName);
      
      // Создаем директорию если не существует
      await fs.mkdir(path.dirname(savePath), { recursive: true });
      
      // Сохраняем файл
      await fs.writeFile(savePath, buffer);
      
      return `/images/cards/${fileName}`;
    } catch (error) {
      console.error('Error generating image:', error);
      // Возвращаем дефолтное изображение
      return '/images/cards/default.jpg';
    }
  }

  /**
   * Создать промпт для изображения
   */
  private createImagePrompt(cardName: string, description: string, rarity: string): string {
    // Стиль в зависимости от редкости
    const styleMap = {
      COMMON: 'simple fantasy art, clean',
      RARE: 'detailed fantasy art, magical glow',
      EPIC: 'epic fantasy art, dramatic lighting, mystical aura',
      LEGENDARY: 'masterpiece fantasy art, divine light, legendary epic, ultra detailed',
      MYTHIC: 'god-tier fantasy art, cosmic power, ethereal, magnificent, ultra realistic',
    };

    const style = styleMap[rarity] || styleMap.COMMON;

    return `${cardName}, ${description}, ${style}, trading card game art, centered, portrait, high quality, 4k`;
  }

  /**
   * Генерация изображения для пака
   */
  async generatePackImage(packName: string, theme: string): Promise<string> {
    const imagePrompt = `${packName}, ${theme}, card pack box, booster pack, fantasy art, vibrant colors, game card pack design, high quality`;
    
    const imageUrl = `${this.imageApiUrl}/${encodeURIComponent(imagePrompt)}?width=512&height=512&model=flux&nologo=true`;
    
    try {
      const response = await fetch(imageUrl);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      const fileName = `${packName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.jpg`;
      const savePath = path.join(process.cwd(), 'public', 'images', 'packs', fileName);
      
      await fs.mkdir(path.dirname(savePath), { recursive: true });
      await fs.writeFile(savePath, buffer);
      
      return `/images/packs/${fileName}`;
    } catch (error) {
      console.error('Error generating pack image:', error);
      return '/images/packs/default.jpg';
    }
  }

  /**
   * Пакетная генерация (для всех карт сразу)
   */
  async generateImagesForCards(cards: any[]): Promise<Map<string, string>> {
    const imageMap = new Map<string, string>();
    
    // Генерируем параллельно (но с небольшой задержкой)
    for (const card of cards) {
      try {
        const imageUrl = await this.generateCardImage(
          card.name,
          card.description,
          card.rarity
        );
        imageMap.set(card.name, imageUrl);
        
        // Задержка 500мс между запросами
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Error generating image for ${card.name}:`, error);
        imageMap.set(card.name, '/images/cards/default.jpg');
      }
    }
    
    return imageMap;
  }
}

