-- Adopt existing Astro DB tables without replacing them, and create any missing tables.
CREATE TABLE IF NOT EXISTS `ContactRateLimit` (
	`id` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`expiresAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `GithubStatsCache` (
	`id` text PRIMARY KEY NOT NULL,
	`stars` integer NOT NULL,
	`createdAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`currentCycleStartedAt` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`cacheExpiresAt` integer DEFAULT (strftime('%s', 'now', '+7 days')) NOT NULL
);
