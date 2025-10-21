import { Module } from '@nestjs/common';
import { CardsService } from './cards.service';
import { CardsController } from './cards.controller';
import { CardsPricingService } from './cards-pricing.service';
import { CardsPricingController } from './cards-pricing.controller';

@Module({
  controllers: [CardsController, CardsPricingController],
  providers: [CardsService, CardsPricingService],
  exports: [CardsService, CardsPricingService],
})
export class CardsModule {}

