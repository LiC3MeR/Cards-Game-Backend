import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { BattleService, Difficulty } from './battle.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('battle')
@UseGuards(JwtAuthGuard)
export class BattleController {
  constructor(private battleService: BattleService) {}

  @Post('pve')
  async startPvEBattle(
    @Request() req,
    @Body() body: { cardIds: string[]; difficulty: Difficulty }
  ) {
    return this.battleService.startPvEBattle(req.user.id, body.cardIds, body.difficulty);
  }
}

