import { Module } from '@nestjs/common';
import { FusionService } from './fusion.service';
import { FusionController } from './fusion.controller';
import { CardsModule } from '../cards/cards.module';
import { UsersModule } from '../users/users.module';
import { QuestsModule } from '../quests/quests.module';

@Module({
  imports: [CardsModule, UsersModule, QuestsModule],
  controllers: [FusionController],
  providers: [FusionService],
})
export class FusionModule {}

