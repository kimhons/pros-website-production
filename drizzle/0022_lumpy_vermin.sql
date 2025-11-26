CREATE TABLE `jobMatches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`userId` int NOT NULL,
	`matchScore` decimal(5,2) NOT NULL,
	`skillsScore` decimal(5,2),
	`experienceScore` decimal(5,2),
	`educationScore` decimal(5,2),
	`matchReasons` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobMatches_id` PRIMARY KEY(`id`)
);
