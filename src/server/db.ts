import { DATABASE_URL } from 'astro:env/server';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
let db: Db | undefined;
export function getDb() {
  if (!DATABASE_URL) throw new Error('DATABASE_URL is missing. Copy .env.example to .env and add your Neon connection string.');
  db ??= drizzle(neon(DATABASE_URL), { schema });
  return db;
}
