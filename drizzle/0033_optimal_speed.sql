CREATE TABLE `jobImportTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`source` varchar(100) NOT NULL,
	`config` text NOT NULL,
	`syncFrequency` int NOT NULL DEFAULT 24,
	`isPopular` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `jobImportTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobMappingRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`ruleType` varchar(50) NOT NULL,
	`pattern` text NOT NULL,
	`replacement` text NOT NULL,
	`priority` int NOT NULL DEFAULT 0,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobMappingRules_id` PRIMARY KEY(`id`)
);
