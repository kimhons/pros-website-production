CREATE TABLE `sharedTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`originalTemplateId` int NOT NULL,
	`publishedBy` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`industry` varchar(100),
	`criteria` text NOT NULL,
	`importCount` int NOT NULL DEFAULT 0,
	`averageRating` decimal(3,2) DEFAULT '0.00',
	`ratingCount` int NOT NULL DEFAULT 0,
	`isActive` int NOT NULL DEFAULT 1,
	`isFeatured` int NOT NULL DEFAULT 0,
	`publishedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sharedTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `templateImports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sharedTemplateId` int NOT NULL,
	`importedBy` int NOT NULL,
	`localTemplateId` int NOT NULL,
	`importedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `templateImports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `templateRatings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sharedTemplateId` int NOT NULL,
	`userId` int NOT NULL,
	`rating` int NOT NULL,
	`review` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `templateRatings_id` PRIMARY KEY(`id`)
);
