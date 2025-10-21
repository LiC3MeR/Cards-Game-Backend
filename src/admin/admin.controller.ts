import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  // === Пользователи ===
  
  @Get('users')
  async getUsers(
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.adminService.getAllUsers(limit || 50, offset || 0);
  }

  @Post('users/:id/balance')
  async updateBalance(
    @Param('id') userId: string,
    @Body() body: { coins: number; gems: number },
  ) {
    return this.adminService.updateUserBalance(userId, body.coins, body.gems);
  }

  @Put('users/:id/balance')
  async setBalance(
    @Param('id') userId: string,
    @Body() body: { coins: number; gems: number },
  ) {
    return this.adminService.setUserBalance(userId, body.coins, body.gems);
  }

  @Put('users/:id/level')
  async setLevel(
    @Param('id') userId: string,
    @Body() body: { level: number; experience: number },
  ) {
    return this.adminService.setUserLevel(userId, body.level, body.experience);
  }

  @Post('users/:id/toggle-admin')
  async toggleAdmin(@Param('id') userId: string) {
    return this.adminService.toggleAdmin(userId);
  }

  // === Карты ===

  @Post('cards')
  async createCard(@Body() body: any) {
    return this.adminService.createCard(body);
  }

  @Put('cards/:id')
  async updateCard(@Param('id') cardId: string, @Body() body: any) {
    return this.adminService.updateCard(cardId, body);
  }

  @Delete('cards/:id')
  async deleteCard(@Param('id') cardId: string) {
    return this.adminService.deleteCard(cardId);
  }

  // === Паки ===

  @Post('packs')
  async createPack(@Body() body: any) {
    return this.adminService.createPack(body);
  }

  @Put('packs/:id')
  async updatePack(@Param('id') packId: string, @Body() body: any) {
    return this.adminService.updatePack(packId, body);
  }

  @Post('packs/:packId/cards')
  async addCardToPack(
    @Param('packId') packId: string,
    @Body() body: { cardId: string; dropChance: number },
  ) {
    return this.adminService.addCardToPack(packId, body.cardId, body.dropChance);
  }

  @Delete('pack-cards/:id')
  async removeCardFromPack(@Param('id') packCardId: string) {
    return this.adminService.removeCardFromPack(packCardId);
  }

  // === Статистика ===

  @Get('stats')
  async getStats() {
    return this.adminService.getStats();
  }
}

