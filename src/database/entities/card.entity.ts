import { Entity, PrimaryKey, Property, OneToMany, Collection, Enum } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { UserCard } from './user-card.entity';
import { PackCard } from './pack-card.entity';

export enum Rarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
  MYTHIC = 'MYTHIC',
}

@Entity({ tableName: 'cards' })
export class Card {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property()
  name!: string;

  @Property({ nullable: true })
  description?: string;

  @Property()
  imageUrl!: string;

  @Enum(() => Rarity)
  rarity!: Rarity;

  @Property({ default: 0 })
  power: number = 0;

  @Property({ nullable: true })
  type?: string;

  @Property({ nullable: true })
  faction?: string;

  @Property({ nullable: true })
  season?: string;

  @Property({ default: false })
  isLimited: boolean = false;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @OneToMany(() => UserCard, userCard => userCard.card)
  userCards = new Collection<UserCard>(this);

  @OneToMany(() => PackCard, packCard => packCard.card)
  packCards = new Collection<PackCard>(this);
}

