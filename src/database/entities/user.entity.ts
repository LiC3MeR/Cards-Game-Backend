import { Entity, PrimaryKey, Property, OneToMany, Collection } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { UserCard } from './user-card.entity';
import { Transaction } from './transaction.entity';
import { MarketOrder } from './market-order.entity';
import { UserAchievement } from './user-achievement.entity';
import { PackOpening } from './pack-opening.entity';

@Entity({ tableName: 'users' })
export class User {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property({ unique: true })
  email!: string;

  @Property({ unique: true })
  username!: string;

  @Property()
  password!: string;

  @Property({ nullable: true })
  avatar?: string;

  @Property({ default: 1000 })
  coins: number = 1000;

  @Property({ default: 50 })
  gems: number = 50;

  @Property({ default: 1 })
  level: number = 1;

  @Property({ default: 0 })
  experience: number = 0;

  @Property({ default: 0 })
  reputation: number = 0;

  @Property({ default: false })
  isAdmin: boolean = false;

  @Property({ nullable: true })
  lastLoginAt?: Date;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @OneToMany(() => UserCard, card => card.user)
  cards = new Collection<UserCard>(this);

  @OneToMany(() => Transaction, transaction => transaction.user)
  transactions = new Collection<Transaction>(this);

  @OneToMany(() => MarketOrder, order => order.seller)
  marketOrders = new Collection<MarketOrder>(this);

  @OneToMany(() => UserAchievement, achievement => achievement.user)
  achievements = new Collection<UserAchievement>(this);

  @OneToMany(() => PackOpening, opening => opening.user)
  packOpenings = new Collection<PackOpening>(this);
}

