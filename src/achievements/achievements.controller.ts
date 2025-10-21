import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('achievements')
export class AchievementsController {
  constructor(private achievementsService: AchievementsService) {}

  @Get()
  async getAllAchievements() {
    return this.achievementsService.getAllAchievements();
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async getMyAchievements(@Request() req) {
    return this.achievementsService.getUserAchievements(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('check')
  async checkAchievements(@Request() req) {
    return this.achievementsService.checkAndUnlockAchievements(req.user.id);
  }
}

