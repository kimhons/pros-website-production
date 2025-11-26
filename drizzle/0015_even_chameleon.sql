CREATE TABLE `assessmentNoteMentions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`noteId` int NOT NULL,
	`mentionedUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `assessmentNoteMentions_id` PRIMARY KEY(`id`)
);
