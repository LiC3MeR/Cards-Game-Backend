import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { MarketService } from './market.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('market')
export class MarketController {
  constructor(private marketService: MarketService) {}

  @Get('orders')
  async getActiveOrders(
    @Query('limit') limit?: number,
    @Query('rarity') rarity?: string,
  ) {
    return this.marketService.getActiveOrders(limit || 50, rarity);
  }

  @UseGuards(JwtAuthGuard)
  @Post('orders')
  async createOrder(@Request() req, @Body() dto: CreateOrderDto) {
    return this.marketService.createOrder(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('quick-sell/:userCardId')
  async quickSell(@Request() req, @Param('userCardId') userCardId: string) {
    return this.marketService.quickSell(req.user.id, userCardId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('orders/:id/buy')
  async buyOrder(@Request() req, @Param('id') orderId: string) {
    return this.marketService.buyOrder(req.user.id, orderId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('orders/:id')
  async cancelOrder(@Request() req, @Param('id') orderId: string) {
    return this.marketService.cancelOrder(req.user.id, orderId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders')
  async getMyOrders(@Request() req): Promise<any> {
    return this.marketService.getUserOrders(req.user.id);
  }
}
