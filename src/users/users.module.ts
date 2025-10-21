import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { ExperienceService } from './experience.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, ExperienceService],
  exports: [UsersService, ExperienceService],
})
export class UsersModule {}

