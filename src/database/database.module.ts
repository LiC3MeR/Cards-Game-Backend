import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import {
  User,
  Card,
  UserCard,
  Pack,
  PackCard,
  PackOpening,
  MarketOrder,
  Transaction,
  Achievement,
  UserAchievement,
  Quest,
  UserQuest,
} from './entities';

const entities = [
  User,
  Card,
  UserCard,
  Pack,
  PackCard,
  PackOpening,
  MarketOrder,
  Transaction,
  Achievement,
  UserAchievement,
  Quest,
  UserQuest,
];

@Module({
  imports: [
    MikroOrmModule.forRoot({
      driver: PostgreSqlDriver,
      entities,
      dbName: process.env.DB_NAME || 'cards_game',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'cards_user',
      password: process.env.DB_PASSWORD || 'cards_pass',
      debug: process.env.NODE_ENV !== 'production',
    }),
    MikroOrmModule.forFeature(entities),
  ],
  exports: [MikroOrmModule],
})
export class DatabaseModule {}

