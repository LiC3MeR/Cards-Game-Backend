import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';
import { Card } from './card.entity';

@Entity({ tableName: 'user_cards' })
export class UserCard {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => Card)
  card!: Card;

  @Property({ default: 1 })
  level: number = 1;

  @Property({ default: false })
  isFavorite: boolean = false;

  @Property()
  acquiredAt: Date = new Date();
}

