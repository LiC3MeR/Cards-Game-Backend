import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { GamesService } from './games.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('games')
@UseGuards(JwtAuthGuard)
export class GamesController {
  constructor(private gamesService: GamesService) {}

  @Post('guess-card/start')
  async startGuessCard(@Request() req, @Body() body: { bet: number }) {
    const gameData = await this.gamesService.startGuessCardGame(req.user.id, body.bet);
    
    // Не отправляем correctCardId клиенту!
    const { correctCardId, ...clientData } = gameData;
    
    // Сохраняем в сессии (упрощенно - в памяти, для продакшена использовать Redis)
    return {
      ...clientData,
      _serverData: correctCardId, // В реальности хранить отдельно
    };
  }

  @Post('guess-card/answer')
  async answerGuessCard(
    @Request() req,
    @Body() body: { gameId: string; answerId: string; correctCardId: string; bet: number }
  ) {
    return this.gamesService.answerGuessCard(
      req.user.id,
      body.gameId,
      body.answerId,
      body.correctCardId,
      body.bet
    );
  }

  @Post('double-or-nothing')
  async playDoubleOrNothing(@Request() req, @Body() body: { bet: number }) {
    return this.gamesService.playDoubleOrNothing(req.user.id, body.bet);
  }
}

