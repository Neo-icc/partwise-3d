CREATE TABLE `events` (
	`event` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `event_expiry` ON `events` (`created`);--> statement-breakpoint
CREATE INDEX `user_limit` ON `events` (`key`,`created`);--> statement-breakpoint
CREATE TABLE `ideas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`normalized` text NOT NULL,
	`author` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_idea` ON `ideas` (`normalized`);--> statement-breakpoint
CREATE INDEX `by_author` ON `ideas` (`author`,`created`);--> statement-breakpoint
CREATE TABLE `visitors` (
	`key` text PRIMARY KEY NOT NULL,
	`country` text NOT NULL,
	`region` text NOT NULL,
	`visits` integer NOT NULL,
	`clicks` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`idea` integer NOT NULL,
	`voter` text NOT NULL,
	PRIMARY KEY(`idea`, `voter`),
	FOREIGN KEY (`idea`) REFERENCES `ideas`(`id`) ON UPDATE no action ON DELETE cascade
);
