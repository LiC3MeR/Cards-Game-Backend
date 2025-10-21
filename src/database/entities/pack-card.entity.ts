import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { Pack } from './pack.entity';
import { Card } from './card.entity';

@Entity({ tableName: 'pack_cards' })
export class PackCard {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => Pack)
  pack!: Pack;

  @ManyToOne(() => Card)
  card!: Card;

  @Property({ default: 10.0 })
  dropChance: number = 10.0;
}

