import { Controller, Get, UseGuards, Request, Param } from '@nestjs/common';
import { CardsService } from './cards.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('cards')
export class CardsController {
  constructor(private cardsService: CardsService) {}

  @Get()
  async getAllCards() {
    return this.cardsService.getAllCards();
  }

  @Get(':id')
  async getCardById(@Param('id') id: string) {
    return this.cardsService.getCardById(id);
  }

  @Get(':id/stats')
  async getCardStats(@Param('id') id: string) {
    return this.cardsService.getCardStats(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my/collection')
  async getMyCards(@Request() req) {
    return this.cardsService.getUserCards(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my/collection/by-rarity')
  async getMyCardsByRarity(@Request() req) {
    return this.cardsService.getUserCardsByRarity(req.user.id);
  }
}

