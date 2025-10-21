import { Module } from '@nestjs/common';
import { GamesService } from './games.service';
import { GamesController } from './games.controller';
import { CardsModule } from '../cards/cards.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [CardsModule, UsersModule],
  controllers: [GamesController],
  providers: [GamesService],
})
export class GamesModule {}

