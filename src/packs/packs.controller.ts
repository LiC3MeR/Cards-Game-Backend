import { Controller, Get, Post, UseGuards, Request, Param } from '@nestjs/common';
import { PacksService } from './packs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('packs')
export class PacksController {
  constructor(private packsService: PacksService) {}

  @Get()
  async getAllPacks() {
    return this.packsService.getAllPacks();
  }

  @Get(':id')
  async getPackById(@Param('id') id: string): Promise<any> {
    const pack = await this.packsService.getPackById(id);
    
    // Преобразуем для клиента
    return {
      ...pack,
      cards: pack.cards ? pack.cards.getItems().map(pc => ({
        card: pc.card,
        dropChance: pc.dropChance,
      })) : [],
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/open')
  async openPack(@Request() req, @Param('id') packId: string) {
    return this.packsService.openPack(req.user.id, packId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my/history')
  async getMyPackHistory(@Request() req) {
    return this.packsService.getUserPackHistory(req.user.id);
  }
}

