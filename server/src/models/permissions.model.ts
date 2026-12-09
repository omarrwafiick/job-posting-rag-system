import {
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const permissions = pgTable('permissions', {
  id: text('id').primaryKey(),
  urls: text('urls').array().notNull(),
  expiresAt: timestamp('expires_at', {
    withTimezone: true,
  }).notNull(),
});