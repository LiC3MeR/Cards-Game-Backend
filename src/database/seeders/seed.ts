import { MikroORM } from '@mikro-orm/core';
import * as bcrypt from 'bcrypt';
import config from '../../../mikro-orm.config';
import { User, Card, Pack, PackCard, Achievement, Rarity } from '../entities';

async function seed() {
  console.log('🌱 Seeding database...');

  const orm = await MikroORM.init(config);
  const em = orm.em.fork();

  try {
    // Создаем админа
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = em.create(User, {
      email: 'admin@cards.game',
      username: 'admin',
      password: hashedPassword,
      coins: 10000,
      gems: 1000,
      isAdmin: true,
    });

    console.log('✅ Admin created:', admin.email);

    // Создаем тестового пользователя
    const testUser = em.create(User, {
      email: 'test@cards.game',
      username: 'testuser',
      password: await bcrypt.hash('test123', 10),
      coins: 5000,
      gems: 100,
    });

    console.log('✅ Test user created:', testUser.email);

    // Создаем карточки
    const cardData = [
      // Common Cards
      { name: 'Огненный Элементаль', rarity: Rarity.COMMON, power: 10, type: 'Атака', faction: 'Огонь', imageUrl: '/images/cards/fire_elemental.jpg' },
      { name: 'Водный Страж', rarity: Rarity.COMMON, power: 8, type: 'Защита', faction: 'Вода', imageUrl: '/images/cards/water_guardian.jpg' },
      { name: 'Лесной Лучник', rarity: Rarity.COMMON, power: 12, type: 'Атака', faction: 'Природа', imageUrl: '/images/cards/forest_archer.jpg' },
      { name: 'Каменный Голем', rarity: Rarity.COMMON, power: 15, type: 'Защита', faction: 'Земля', imageUrl: '/images/cards/stone_golem.jpg' },
      { name: 'Ветряный Дух', rarity: Rarity.COMMON, power: 9, type: 'Поддержка', faction: 'Воздух', imageUrl: '/images/cards/wind_spirit.jpg' },
      
      // Rare Cards
      { name: 'Феникс', rarity: Rarity.RARE, power: 25, type: 'Атака', faction: 'Огонь', imageUrl: '/images/cards/phoenix.jpg' },
      { name: 'Кракен', rarity: Rarity.RARE, power: 28, type: 'Атака', faction: 'Вода', imageUrl: '/images/cards/kraken.jpg' },
      { name: 'Древень', rarity: Rarity.RARE, power: 22, type: 'Защита', faction: 'Природа', imageUrl: '/images/cards/treant.jpg' },
      { name: 'Каменный Титан', rarity: Rarity.RARE, power: 30, type: 'Защита', faction: 'Земля', imageUrl: '/images/cards/stone_titan.jpg' },
      { name: 'Буревестник', rarity: Rarity.RARE, power: 20, type: 'Поддержка', faction: 'Воздух', imageUrl: '/images/cards/stormcaller.jpg' },
      
      // Epic Cards
      { name: 'Повелитель Пламени', rarity: Rarity.EPIC, power: 45, type: 'Атака', faction: 'Огонь', imageUrl: '/images/cards/flame_lord.jpg' },
      { name: 'Владыка Глубин', rarity: Rarity.EPIC, power: 42, type: 'Атака', faction: 'Вода', imageUrl: '/images/cards/deep_lord.jpg' },
      { name: 'Хранитель Леса', rarity: Rarity.EPIC, power: 40, type: 'Защита', faction: 'Природа', imageUrl: '/images/cards/forest_keeper.jpg' },
      { name: 'Горный Король', rarity: Rarity.EPIC, power: 50, type: 'Защита', faction: 'Земля', imageUrl: '/images/cards/mountain_king.jpg' },
      
      // Legendary Cards
      { name: 'Драконий Лорд', rarity: Rarity.LEGENDARY, power: 80, type: 'Атака', faction: 'Огонь', imageUrl: '/images/cards/dragon_lord.jpg' },
      { name: 'Левиафан', rarity: Rarity.LEGENDARY, power: 75, type: 'Атака', faction: 'Вода', imageUrl: '/images/cards/leviathan.jpg' },
      { name: 'Мать Природа', rarity: Rarity.LEGENDARY, power: 70, type: 'Поддержка', faction: 'Природа', imageUrl: '/images/cards/mother_nature.jpg' },
      
      // Mythic Cards
      { name: 'Создатель Миров', rarity: Rarity.MYTHIC, power: 100, type: 'Поддержка', faction: 'Все', imageUrl: '/images/cards/world_creator.jpg', isLimited: true },
    ];

    const cards: Card[] = [];
    for (const data of cardData) {
      const card = em.create(Card, {
        ...data,
        description: `Мощная карта фракции ${data.faction}`,
      });
      cards.push(card);
    }

    console.log(`✅ Created ${cards.length} cards`);

    // Создаем паки
    const basicPack = em.create(Pack, {
      name: 'Базовый Пак',
      description: '5 карт, гарантированно 1 редкая или выше',
      imageUrl: '/images/packs/basic_pack.jpg',
      coinPrice: 500,
      gemPrice: 0,
      cardCount: 5,
    });

    const premiumPack = em.create(Pack, {
      name: 'Премиум Пак',
      description: '10 карт, гарантированно 1 эпическая, шанс легендарной 10%',
      imageUrl: '/images/packs/premium_pack.jpg',
      coinPrice: 0,
      gemPrice: 50,
      cardCount: 10,
    });

    const epicPack = em.create(Pack, {
      name: 'Эпический Пак',
      description: '7 карт, гарантированно 1 легендарная',
      imageUrl: '/images/packs/epic_pack.jpg',
      coinPrice: 2000,
      gemPrice: 150,
      cardCount: 7,
    });

    console.log('✅ Created packs');

    // Добавляем карты в паки с шансами дропа
    const basicPackCards = [
      // Common - 70%
      ...cards.filter(c => c.rarity === Rarity.COMMON).map(c => em.create(PackCard, { pack: basicPack, card: c, dropChance: 14 })),
      // Rare - 25%
      ...cards.filter(c => c.rarity === Rarity.RARE).map(c => em.create(PackCard, { pack: basicPack, card: c, dropChance: 5 })),
      // Epic - 4%
      ...cards.filter(c => c.rarity === Rarity.EPIC).map(c => em.create(PackCard, { pack: basicPack, card: c, dropChance: 1 })),
      // Legendary - 1%
      ...cards.filter(c => c.rarity === Rarity.LEGENDARY).map(c => em.create(PackCard, { pack: basicPack, card: c, dropChance: 0.3 })),
    ];

    const premiumPackCards = [
      // Common - 50%
      ...cards.filter(c => c.rarity === Rarity.COMMON).map(c => em.create(PackCard, { pack: premiumPack, card: c, dropChance: 10 })),
      // Rare - 30%
      ...cards.filter(c => c.rarity === Rarity.RARE).map(c => em.create(PackCard, { pack: premiumPack, card: c, dropChance: 6 })),
      // Epic - 15%
      ...cards.filter(c => c.rarity === Rarity.EPIC).map(c => em.create(PackCard, { pack: premiumPack, card: c, dropChance: 3.75 })),
      // Legendary - 5%
      ...cards.filter(c => c.rarity === Rarity.LEGENDARY).map(c => em.create(PackCard, { pack: premiumPack, card: c, dropChance: 1.67 })),
    ];

    console.log('✅ Added cards to packs');

    // Создаем достижения
    const achievements = [
      em.create(Achievement, { name: 'Первый шаг', description: 'Открыть первый пак', iconUrl: '/icons/first_pack.png', rewardCoins: 100, rewardGems: 0 }),
      em.create(Achievement, { name: 'Коллекционер', description: 'Собрать 50 карт', iconUrl: '/icons/collector.png', rewardCoins: 500, rewardGems: 10 }),
      em.create(Achievement, { name: 'Торговец', description: 'Продать 10 карт на рынке', iconUrl: '/icons/trader.png', rewardCoins: 300, rewardGems: 5 }),
      em.create(Achievement, { name: 'Легендарный охотник', description: 'Получить легендарную карту', iconUrl: '/icons/legendary.png', rewardCoins: 1000, rewardGems: 50 }),
    ];

    console.log('✅ Created achievements');

    await em.flush();
    console.log('✨ Seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await orm.close();
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

