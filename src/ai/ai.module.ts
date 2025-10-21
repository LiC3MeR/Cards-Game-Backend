import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { ImageGeneratorService } from './image-generator.service';
import { CardsModule } from '../cards/cards.module';
import { PacksModule } from '../packs/packs.module';

@Module({
  imports: [CardsModule, PacksModule],
  controllers: [AiController],
  providers: [AiService, ImageGeneratorService],
  exports: [AiService, ImageGeneratorService],
})
export class AiModule {}

