import { IsString, IsNumber, Min } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  userCardId: string;

  @IsNumber()
  @Min(1)
  price: number;
}

