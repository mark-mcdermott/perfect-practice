import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

const moment = (name: string) => timestamp(name, { withTimezone: true });

// Better Auth tables. Auth is owned by the server; browser calls go through its same-origin API.
export const user = pgTable('users', {
  id: text('id').primaryKey(), name: text('name').notNull(), email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false), image: text('image'),
  createdAt: moment('created_at').notNull().defaultNow(), updatedAt: moment('updated_at').notNull().defaultNow(),
});
export const session = pgTable('sessions', {
  id: text('id').primaryKey(), expiresAt: moment('expires_at').notNull(), token: text('token').notNull().unique(),
  createdAt: moment('created_at').notNull().defaultNow(), updatedAt: moment('updated_at').notNull().defaultNow(),
  ipAddress: text('ip_address'), userAgent: text('user_agent'), userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
}, (t) => [index('sessions_user_id_idx').on(t.userId)]);
export const account = pgTable('accounts', {
  id: text('id').primaryKey(), accountId: text('account_id').notNull(), providerId: text('provider_id').notNull(), userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'), refreshToken: text('refresh_token'), idToken: text('id_token'), accessTokenExpiresAt: moment('access_token_expires_at'), refreshTokenExpiresAt: moment('refresh_token_expires_at'), scope: text('scope'), password: text('password'),
  createdAt: moment('created_at').notNull().defaultNow(), updatedAt: moment('updated_at').notNull().defaultNow(),
}, (t) => [index('accounts_user_id_idx').on(t.userId)]);
export const verification = pgTable('verifications', {
  id: text('id').primaryKey(), identifier: text('identifier').notNull(), value: text('value').notNull(), expiresAt: moment('expires_at').notNull(),
  createdAt: moment('created_at').notNull().defaultNow(), updatedAt: moment('updated_at').notNull().defaultNow(),
}, (t) => [index('verifications_identifier_idx').on(t.identifier)]);

export const practiceEntry = pgTable('practice_entries', {
  id: text('id').primaryKey(), userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  lessonId: text('lesson_id').notNull(), lessonTitle: text('lesson_title').notNull(), minutes: integer('minutes').notNull().default(15),
  note: text('note').notNull().default(''), practicedAt: moment('practiced_at').notNull().defaultNow(),
}, (t) => [index('practice_entries_user_date_idx').on(t.userId, t.practicedAt)]);
export const lessonProgress = pgTable('lesson_progress', {
  id: text('id').primaryKey(), userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  lessonId: text('lesson_id').notNull(), checked: jsonb('checked').$type<number[]>().notNull().default([]),
  completedAt: moment('completed_at'), updatedAt: moment('updated_at').notNull().defaultNow(),
}, (t) => [uniqueIndex('lesson_progress_user_lesson_idx').on(t.userId, t.lessonId)]);

export const quizReview = pgTable('quiz_review', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  cardId: text('card_id').notNull(),
  stage: integer('stage').notNull(),
  due: moment('due').notNull(),
}, t => [uniqueIndex('quiz_review_user_card_idx').on(t.userId,t.cardId)]);
