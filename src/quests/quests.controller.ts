import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { QuestsService } from './quests.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('quests')
@UseGuards(JwtAuthGuard)
export class QuestsController {
  constructor(private questsService: QuestsService) {}

  @Get('my')
  async getMyQuests(@Request() req) {
    return this.questsService.getUserQuests(req.user.id);
  }

  @Get('available')
  async getAvailableQuests() {
    return this.questsService.getAvailableQuests();
  }

  @Post('create-daily')
  async createDailyQuests() {
    const count = await this.questsService.createDailyQuests();
    return { success: true, count };
  }
}

