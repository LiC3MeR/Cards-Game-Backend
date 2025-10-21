import { Entity, PrimaryKey, Property, ManyToOne, Unique } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';
import { Achievement } from './achievement.entity';

@Entity({ tableName: 'user_achievements' })
@Unique({ properties: ['user', 'achievement'] })
export class UserAchievement {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => Achievement)
  achievement!: Achievement;

  @Property()
  unlockedAt: Date = new Date();
}

