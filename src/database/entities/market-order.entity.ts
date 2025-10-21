import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';

export enum OrderStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  CANCELLED = 'CANCELLED',
}

@Entity({ tableName: 'market_orders' })
export class MarketOrder {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  seller!: User;

  @Property()
  cardId!: string;

  @Property()
  price!: number;

  @Enum(() => OrderStatus)
  status: OrderStatus = OrderStatus.ACTIVE;

  @Property()
  createdAt: Date = new Date();

  @Property({ nullable: true })
  soldAt?: Date;

  @Property({ nullable: true })
  buyerId?: string;
}

