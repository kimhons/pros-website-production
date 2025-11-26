CREATE TABLE `jobImportLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceId` int NOT NULL,
	`status` varchar(50) NOT NULL,
	`jobsFound` int NOT NULL DEFAULT 0,
	`jobsImported` int NOT NULL DEFAULT 0,
	`jobsUpdated` int NOT NULL DEFAULT 0,
	`jobsSkipped` int NOT NULL DEFAULT 0,
	`errorMessage` text,
	`syncStartedAt` timestamp NOT NULL,
	`syncCompletedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `jobImportLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobImportSources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`source` varchar(100) NOT NULL,
	`apiKey` text,
	`apiSecret` text,
	`config` text,
	`syncFrequency` int NOT NULL DEFAULT 24,
	`isActive` int NOT NULL DEFAULT 1,
	`lastSyncAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobImportSources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `jobs` ADD `importSourceId` int;