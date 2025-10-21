import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CardsModule } from './cards/cards.module';
import { PacksModule } from './packs/packs.module';
import { MarketModule } from './market/market.module';
import { EconomyModule } from './economy/economy.module';
import { AchievementsModule } from './achievements/achievements.module';
import { FusionModule } from './fusion/fusion.module';
import { GamesModule } from './games/games.module';
import { AiModule } from './ai/ai.module';
import { BattleModule } from './battle/battle.module';
import { QuestsModule } from './quests/quests.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    CardsModule,
    PacksModule,
    MarketModule,
    EconomyModule,
    AchievementsModule,
    FusionModule,
    GamesModule,
    AiModule,
    BattleModule,
    QuestsModule,
    AdminModule,
  ],
})
export class AppModule {}

