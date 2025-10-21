import { Entity, PrimaryKey, Property, OneToMany, Collection } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { PackCard } from './pack-card.entity';
import { PackOpening } from './pack-opening.entity';

@Entity({ tableName: 'packs' })
export class Pack {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property()
  name!: string;

  @Property({ nullable: true })
  description?: string;

  @Property()
  imageUrl!: string;

  @Property({ default: 0 })
  coinPrice: number = 0;

  @Property({ default: 0 })
  gemPrice: number = 0;

  @Property({ default: 5 })
  cardCount: number = 5;

  @Property({ default: true })
  isAvailable: boolean = true;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @OneToMany(() => PackCard, packCard => packCard.pack)
  cards = new Collection<PackCard>(this);

  @OneToMany(() => PackOpening, opening => opening.pack)
  openings = new Collection<PackOpening>(this);
}

