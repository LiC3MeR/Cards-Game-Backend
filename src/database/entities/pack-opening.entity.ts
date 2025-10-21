import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';
import { Pack } from './pack.entity';

@Entity({ tableName: 'pack_openings' })
export class PackOpening {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => Pack)
  pack!: Pack;

  @Property({ type: 'text[]' })
  cardsWon: string[] = [];

  @Property({ default: 0 })
  paidCoins: number = 0;

  @Property({ default: 0 })
  paidGems: number = 0;

  @Property()
  openedAt: Date = new Date();
}

