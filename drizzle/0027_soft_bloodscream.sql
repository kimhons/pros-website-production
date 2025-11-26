CREATE TABLE `matchFeedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobId` int NOT NULL,
	`matchId` int NOT NULL,
	`rating` enum('thumbs_up','thumbs_down') NOT NULL,
	`feedbackReasons` text,
	`feedbackText` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `matchFeedback_id` PRIMARY KEY(`id`)
);
