import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { FusionService } from './fusion.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('fusion')
@UseGuards(JwtAuthGuard)
export class FusionController {
  constructor(private fusionService: FusionService) {}

  @Post('fuse')
  async fuseCards(@Request() req, @Body() body: { cardIds: string[] }) {
    return this.fusionService.fuseCards(req.user.id, body.cardIds);
  }

  @Get('recipes')
  async getRecipes() {
    return this.fusionService.getFusionRecipes();
  }
}

