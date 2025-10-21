import { Module } from '@nestjs/common';
import { PacksService } from './packs.service';
import { PacksController } from './packs.controller';
import { CardsModule } from '../cards/cards.module';
import { UsersModule } from '../users/users.module';
import { EconomyModule } from '../economy/economy.module';
import { QuestsModule } from '../quests/quests.module';

@Module({
  imports: [CardsModule, UsersModule, EconomyModule, QuestsModule],
  controllers: [PacksController],
  providers: [PacksService],
})
export class PacksModule {}

