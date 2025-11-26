CREATE TABLE `emailClicks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobId` int NOT NULL,
	`emailType` varchar(50) NOT NULL,
	`trackingId` varchar(64) NOT NULL,
	`clickedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailClicks_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailClicks_trackingId_unique` UNIQUE(`trackingId`)
);
