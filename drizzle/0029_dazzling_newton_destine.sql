CREATE TABLE `comparisonNotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`comparisonId` int NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comparisonNotes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sharedComparisons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`comparisonId` int NOT NULL,
	`shareToken` varchar(64) NOT NULL,
	`passwordHash` varchar(255),
	`expiresAt` timestamp,
	`viewCount` int NOT NULL DEFAULT 0,
	`maxViews` int,
	`isActive` int NOT NULL DEFAULT 1,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sharedComparisons_id` PRIMARY KEY(`id`),
	CONSTRAINT `sharedComparisons_shareToken_unique` UNIQUE(`shareToken`)
);
