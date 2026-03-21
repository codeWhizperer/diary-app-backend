import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').default(sql`uuid_generate_v4()`).primaryKey(),
  firstname: varchar('firstname', { length: 255 }).notNull(),
  lastname: varchar('lastname', { length: 255 }).notNull(),
  email: varchar('email', { length: 128 }).unique().notNull(),
  password: varchar('password', { length: 250 }).notNull(),
  created_on: timestamp('created_on').defaultNow(),
});

export const diary = pgTable('diary', {
  id: uuid('id').default(sql`uuid_generate_v4()`).primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  created_on: timestamp('created_on').defaultNow(),
  updated_at: timestamp('updated_at'),
  deleted_at: timestamp('deleted_at')
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  diary: many(diary),
}));

export const diaryRelations = relations(diary, ({ one }) => ({
  user: one(users, {
    fields: [diary.user_id],
    references: [users.id],
  }),
}));