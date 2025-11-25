CREATE TABLE `assessmentResponses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`questionNumber` int NOT NULL,
	`dimension` varchar(100) NOT NULL,
	`questionText` text NOT NULL,
	`selectedOption` varchar(1) NOT NULL,
	`optionText` text NOT NULL,
	`score` decimal(3,2) NOT NULL,
	`timeSpentSeconds` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `assessmentResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`userId` int NOT NULL,
	`jobId` int NOT NULL,
	`status` enum('in_progress','completed') NOT NULL DEFAULT 'in_progress',
	`clinicalPrecision` decimal(3,2),
	`safetyCulture` decimal(3,2),
	`teamwork` decimal(3,2),
	`stressManagement` decimal(3,2),
	`ethicalDecisionMaking` decimal(3,2),
	`continuousLearning` decimal(3,2),
	`leadership` decimal(3,2),
	`technicalProblemSolving` decimal(3,2),
	`culturalSensitivity` decimal(3,2),
	`organizationalCommitment` decimal(3,2),
	`overallScore` decimal(3,2),
	`compatibilityScore` decimal(5,2),
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`timeSpentMinutes` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assessments_id` PRIMARY KEY(`id`)
);
