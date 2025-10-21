import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Get('current-season')
  getCurrentSeason() {
    return this.aiService.getCurrentSeason();
  }

  @UseGuards(JwtAuthGuard)
  @Post('generate-pack')
  async generatePack(@Body() body: { theme?: string; generateImages?: boolean }) {
    return this.aiService.createThematicPack(body.theme, body.generateImages !== false);
  }

  @UseGuards(JwtAuthGuard)
  @Post('preview-cards')
  async previewCards(@Body() body: { theme?: string }) {
    return this.aiService.generateThematicCards(body.theme);
  }
}

