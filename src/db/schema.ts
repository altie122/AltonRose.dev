import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Keep the physical Astro DB names and defaults so existing rows remain usable.
export const GithubStatsCache = sqliteTable("GithubStatsCache", {
    id: text("id").primaryKey(),
    stars: integer("stars").notNull(),
    createdAt: integer("createdAt").notNull().default(sql`(strftime('%s', 'now'))`),
    currentCycleStartedAt: integer("currentCycleStartedAt").notNull().default(sql`(strftime('%s', 'now'))`),
    cacheExpiresAt: integer("cacheExpiresAt").notNull().default(sql`(strftime('%s', 'now', '+7 days'))`),
});

export const ContactRateLimit = sqliteTable("ContactRateLimit", {
    id: text("id").primaryKey(),
    count: integer("count").notNull(),
    expiresAt: integer("expiresAt").notNull(),
});
