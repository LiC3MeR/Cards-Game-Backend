# Backend - Cards Game API

NestJS backend для карточной игры.

## 🚀 Установка

```bash
npm install
```

## ⚙️ Конфигурация

Создайте `.env` файл:

```env
DATABASE_URL="postgresql://cards_user:cards_pass@localhost:5432/cards_game?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
FRONTEND_URL="http://localhost:3001"
```

## 📦 База данных

```bash
# Применить схему к БД
npm run prisma:push

# Или создать миграцию
npm run prisma:migrate

# Заполнить тестовыми данными
npm run seed

# Открыть Prisma Studio
npm run prisma:studio
```

## 🏃 Запуск

```bash
# Разработка
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📚 API Documentation

### Auth Endpoints

**POST /api/auth/register**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**GET /api/auth/me**
Headers: `Authorization: Bearer <token>`

### Cards Endpoints

**GET /api/cards** - Все карты

**GET /api/cards/:id** - Карта по ID

**GET /api/cards/my/collection** - Моя коллекция (требует auth)

### Packs Endpoints

**GET /api/packs** - Все паки

**POST /api/packs/:id/open** - Открыть пак (требует auth)

### Market Endpoints

**GET /api/market/orders?rarity=RARE** - Активные ордера

**POST /api/market/orders** - Создать ордер (требует auth)
```json
{
  "userCardId": "card-id",
  "price": 500
}
```

**POST /api/market/orders/:id/buy** - Купить карту (требует auth)

**DELETE /api/market/orders/:id** - Отменить ордер (требует auth)

### Economy Endpoints

**GET /api/economy/balance** - Баланс (требует auth)

**POST /api/economy/daily-bonus** - Получить ежедневный бонус (требует auth)

**GET /api/economy/transactions** - История транзакций (требует auth)

## 🗄️ Database Schema

### Основные таблицы

- **users** - Пользователи
- **cards** - Шаблоны карт
- **user_cards** - Карты пользователей (экземпляры)
- **packs** - Паки
- **pack_cards** - Карты в паках (дроп-таблица)
- **pack_openings** - История открытий
- **market_orders** - Торговые ордера
- **transactions** - История транзакций
- **achievements** - Достижения
- **user_achievements** - Достижения пользователей

## 🎮 Игровая логика

### Дроп система

Карты выпадают на основе вероятностей в таблице `pack_cards`:

```typescript
// Пример дроп-шансов для базового пака:
Common: 70%
Rare: 25%
Epic: 4%
Legendary: 1%
```

### Экономика

- Стартовый баланс: 1000 монет, 50 гемов
- Ежедневный бонус: 100 монет
- Цены паков настраиваются в БД

## 🔒 Безопасность

- JWT токены для аутентификации
- Bcrypt для хеширования паролей
- Валидация данных через class-validator
- Guards для защиты роутов

## 📝 Примечания

- Все API endpoint'ы имеют префикс `/api`
- Защищенные роуты требуют заголовок `Authorization: Bearer <token>`
- Prisma Studio доступен на `http://localhost:5555`

