import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';

export enum TransactionType {
  PACK_PURCHASE = 'PACK_PURCHASE',
  CARD_SOLD = 'CARD_SOLD',
  CARD_PURCHASED = 'CARD_PURCHASED',
  QUEST_REWARD = 'QUEST_REWARD',
  ACHIEVEMENT_REWARD = 'ACHIEVEMENT_REWARD',
  DAILY_BONUS = 'DAILY_BONUS',
  ADMIN_GRANT = 'ADMIN_GRANT',
}

export enum Currency {
  COINS = 'COINS',
  GEMS = 'GEMS',
}

@Entity({ tableName: 'transactions' })
export class Transaction {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  user!: User;

  @Enum(() => TransactionType)
  type!: TransactionType;

  @Property()
  amount!: number;

  @Enum(() => Currency)
  currency!: Currency;

  @Property({ nullable: true })
  description?: string;

  @Property()
  createdAt: Date = new Date();
}

