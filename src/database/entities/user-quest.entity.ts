import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/core';
import { v4 } from 'uuid';
import { User } from './user.entity';
import { Quest } from './quest.entity';

@Entity({ tableName: 'user_quests' })
export class UserQuest {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => Quest)
  quest!: Quest;

  @Property({ default: 0 })
  progress: number = 0;

  @Property({ default: false })
  completed: boolean = false;

  @Property({ nullable: true })
  completedAt?: Date;

  @Property()
  createdAt: Date = new Date();
}

