import { Entity, PrimaryKey, Property, Enum } from '@mikro-orm/core';
import { v4 } from 'uuid';

export enum QuestType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  SPECIAL = 'SPECIAL',
}

export enum QuestObjective {
  OPEN_PACKS = 'OPEN_PACKS',
  SELL_CARDS = 'SELL_CARDS',
  BUY_CARDS = 'BUY_CARDS',
  WIN_BATTLES = 'WIN_BATTLES',
  COLLECT_CARDS = 'COLLECT_CARDS',
  FUSE_CARDS = 'FUSE_CARDS',
}

@Entity({ tableName: 'quests' })
export class Quest {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property()
  name!: string;

  @Property()
  description!: string;

  @Enum(() => QuestType)
  type!: QuestType;

  @Enum(() => QuestObjective)
  objective!: QuestObjective;

  @Property()
  targetCount!: number;

  @Property({ default: 0 })
  rewardCoins: number = 0;

  @Property({ default: 0 })
  rewardGems: number = 0;

  @Property({ default: 0 })
  rewardXP: number = 0;

  @Property({ default: true })
  isActive: boolean = true;

  @Property()
  createdAt: Date = new Date();

  @Property({ nullable: true })
  expiresAt?: Date;
}

