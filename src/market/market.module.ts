import { Module } from '@nestjs/common';
import { MarketService } from './market.service';
import { MarketController } from './market.controller';
import { CardsModule } from '../cards/cards.module';
import { UsersModule } from '../users/users.module';
import { QuestsModule } from '../quests/quests.module';

@Module({
  imports: [CardsModule, UsersModule, QuestsModule],
  controllers: [MarketController],
  providers: [MarketService],
})
export class MarketModule {}

