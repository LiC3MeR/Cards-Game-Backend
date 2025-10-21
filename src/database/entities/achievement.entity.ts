import { Entity, PrimaryKey, Property, OneToMany, Collection } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { UserAchievement } from './user-achievement.entity';

@Entity({ tableName: 'achievements' })
export class Achievement {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property()
  name!: string;

  @Property()
  description!: string;

  @Property({ nullable: true })
  iconUrl?: string;

  @Property({ default: 0 })
  rewardCoins: number = 0;

  @Property({ default: 0 })
  rewardGems: number = 0;

  @Property()
  createdAt: Date = new Date();

  @OneToMany(() => UserAchievement, userAchievement => userAchievement.achievement)
  users = new Collection<UserAchievement>(this);
}

