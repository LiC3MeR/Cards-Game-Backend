import { Module } from '@nestjs/common';
import { BattleService } from './battle.service';
import { BattleController } from './battle.controller';
import { CardsModule } from '../cards/cards.module';
import { UsersModule } from '../users/users.module';
import { QuestsModule } from '../quests/quests.module';

@Module({
  imports: [CardsModule, UsersModule, QuestsModule],
  controllers: [BattleController],
  providers: [BattleService],
})
export class BattleModule {}

