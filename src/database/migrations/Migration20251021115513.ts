import { Migration } from '@mikro-orm/migrations';

export class Migration20251021115513 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "quests" ("id" uuid not null, "name" varchar(255) not null, "description" varchar(255) not null, "type" text check ("type" in ('DAILY', 'WEEKLY', 'SPECIAL')) not null, "objective" text check ("objective" in ('OPEN_PACKS', 'SELL_CARDS', 'BUY_CARDS', 'WIN_BATTLES', 'COLLECT_CARDS', 'FUSE_CARDS')) not null, "target_count" int not null, "reward_coins" int not null default 0, "reward_gems" int not null default 0, "reward_xp" int not null default 0, "is_active" boolean not null default true, "created_at" timestamptz not null, "expires_at" timestamptz null, constraint "quests_pkey" primary key ("id"));`);

    this.addSql(`create table "user_quests" ("id" uuid not null, "user_id" uuid not null, "quest_id" uuid not null, "progress" int not null default 0, "completed" boolean not null default false, "completed_at" timestamptz null, "created_at" timestamptz not null, constraint "user_quests_pkey" primary key ("id"));`);

    this.addSql(`alter table "user_quests" add constraint "user_quests_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade;`);
    this.addSql(`alter table "user_quests" add constraint "user_quests_quest_id_foreign" foreign key ("quest_id") references "quests" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "user_quests" drop constraint "user_quests_quest_id_foreign";`);

    this.addSql(`drop table if exists "quests" cascade;`);

    this.addSql(`drop table if exists "user_quests" cascade;`);
  }

}
