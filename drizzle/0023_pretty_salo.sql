CREATE TABLE `emailPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`weeklyDigest` int NOT NULL DEFAULT 1,
	`instantAlerts` int NOT NULL DEFAULT 1,
	`minMatchScore` int NOT NULL DEFAULT 80,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notificationLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('weekly_digest','admin_alert','instant_match') NOT NULL,
	`jobIds` text,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notificationLog_id` PRIMARY KEY(`id`)
);
