CREATE TABLE `importAnalytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceId` int NOT NULL,
	`date` timestamp NOT NULL,
	`jobsImported` int NOT NULL DEFAULT 0,
	`jobsUpdated` int NOT NULL DEFAULT 0,
	`jobsSkipped` int NOT NULL DEFAULT 0,
	`duplicatesDetected` int NOT NULL DEFAULT 0,
	`syncSuccessCount` int NOT NULL DEFAULT 0,
	`syncFailureCount` int NOT NULL DEFAULT 0,
	`rulesAppliedCount` int NOT NULL DEFAULT 0,
	`avgSyncDurationMs` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `importAnalytics_id` PRIMARY KEY(`id`)
);
