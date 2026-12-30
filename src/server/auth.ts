import { ADMIN_EMAIL, ADMIN_PASSWORD, BETTER_AUTH_SECRET, PUBLIC_SITE_URL } from 'astro:env/server';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { eq } from 'drizzle-orm';
import { getDb } from './db';
import * as schema from './schema';

export function getAuth() {
  if (!BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is missing. Generate one with openssl rand -base64 32.');
  return betterAuth({
    appName: 'Perfect Practice',
    baseURL: PUBLIC_SITE_URL || undefined,
    secret: BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: 'pg', schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    // Our text primary keys have no database default. Supply IDs before insertion.
    advanced: { database: { generateId: () => crypto.randomUUID() } },
  });
}

/** Create the configured administrator once, only during a matching server-side login. */
export async function provisionAdmin(email: unknown, password: unknown) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || typeof email !== 'string' || typeof password !== 'string') return;
  if (email.trim().toLowerCase() !== ADMIN_EMAIL.trim().toLowerCase() || password !== ADMIN_PASSWORD) return;

  const db = getDb();
  const [existing] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, ADMIN_EMAIL)).limit(1);
  if (existing) return;

  try {
    await getAuth().api.signUpEmail({ body: { name: 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
  } catch (error) {
    // Concurrent first logins can race the unique email constraint. Accept that only if the account now exists.
    const [created] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, ADMIN_EMAIL)).limit(1);
    if (!created) throw error;
  }
}
