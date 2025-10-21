import { Controller, Get, Post, UseGuards, Request, Query } from '@nestjs/common';
import { EconomyService } from './economy.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('economy')
@UseGuards(JwtAuthGuard)
export class EconomyController {
  constructor(private economyService: EconomyService) {}

  @Get('balance')
  async getBalance(@Request() req) {
    return this.economyService.getBalance(req.user.id);
  }

  @Get('transactions')
  async getTransactions(@Request() req, @Query('limit') limit?: number) {
    return this.economyService.getTransactions(req.user.id, limit || 20);
  }

  @Post('daily-bonus')
  async getDailyBonus(@Request() req) {
    return this.economyService.grantDailyBonus(req.user.id);
  }
}

