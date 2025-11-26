CREATE TABLE `comparisonTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`employerId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`criteria` text NOT NULL,
	`isDefault` int NOT NULL DEFAULT 0,
	`usageCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comparisonTemplates_id` PRIMARY KEY(`id`)
);
