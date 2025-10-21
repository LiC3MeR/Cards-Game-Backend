import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UsersModule } from '../users/users.module';
import { CardsModule } from '../cards/cards.module';
import { PacksModule } from '../packs/packs.module';

@Module({
  imports: [UsersModule, CardsModule, PacksModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

