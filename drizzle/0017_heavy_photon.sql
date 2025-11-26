ALTER TABLE `assessments` ADD `shareToken` varchar(64);--> statement-breakpoint
ALTER TABLE `assessments` ADD `isPubliclyShared` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `assessments` ADD `shareViewCount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `assessments` ADD `sharedAt` timestamp;--> statement-breakpoint
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_shareToken_unique` UNIQUE(`shareToken`);