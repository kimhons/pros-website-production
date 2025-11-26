CREATE TABLE `matchingWeights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`skillsWeight` decimal(3,2) NOT NULL DEFAULT '0.40',
	`experienceWeight` decimal(3,2) NOT NULL DEFAULT '0.35',
	`educationWeight` decimal(3,2) NOT NULL DEFAULT '0.25',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `matchingWeights_id` PRIMARY KEY(`id`),
	CONSTRAINT `matchingWeights_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`preferredDepartments` text,
	`preferredLocations` text,
	`preferredEmploymentTypes` text,
	`clickedJobIds` text,
	`skippedJobIds` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
