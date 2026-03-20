import * as dotenv from 'dotenv';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import * as path from 'path';
import { Pool } from 'pg';
import { exit } from 'process';
import * as allSchema from './schema';
import { sql } from 'drizzle-orm';

dotenv.config({
  path: '.env',
});

(async () => {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  let db: NodePgDatabase<typeof allSchema> | null = null;

  db = drizzle(pool, {
    schema: {
      ...allSchema,
    },
  });

  // Enable uuid extension before running migrations
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

  const migrationPath = path.join(process.cwd(), 'src/drizzle/migrations');

  await migrate(db, { migrationsFolder: migrationPath });

  console.log('Migration complete');
  exit(0);
})();