import { defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import { SeedManager } from '@mikro-orm/seeder';

export default defineConfig({
  entities: ['./dist/database/entities'],
  entitiesTs: ['./src/database/entities'],
  dbName: process.env.DB_NAME || 'cards_game',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'cards_user',
  password: process.env.DB_PASSWORD || 'cards_pass',
  migrations: {
    path: './dist/database/migrations',
    pathTs: './src/database/migrations',
  },
  seeder: {
    path: './dist/database/seeders',
    pathTs: './src/database/seeders',
  },
  extensions: [Migrator, SeedManager],
  debug: process.env.NODE_ENV !== 'production',
});

