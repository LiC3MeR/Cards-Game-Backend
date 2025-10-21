import { Controller, Get, Query } from '@nestjs/common';
import { CardsPricingService } from './cards-pricing.service';
import { Rarity } from '../database/entities';

@Controller('pricing')
export class CardsPricingController {
  constructor(private pricingService: CardsPricingService) {}

  @Get('all')
  getAllPrices() {
    return this.pricingService.getAllPrices();
  }

  @Get('range')
  getPriceRange(@Query('rarity') rarity: Rarity) {
    return this.pricingService.getPriceRange(rarity);
  }

  @Get('suggestion')
  getPriceSuggestion(
    @Query('rarity') rarity: Rarity,
    @Query('power') power?: string,
  ) {
    return this.pricingService.getPriceSuggestion(
      rarity,
      power ? parseInt(power) : 0,
    );
  }
}

