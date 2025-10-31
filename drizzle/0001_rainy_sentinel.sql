CREATE TABLE `archetypeProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`archetypeCounts` json NOT NULL,
	`dominantArchetype` varchar(64),
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `archetypeProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `archetypeProfiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`conversationId` varchar(64) NOT NULL,
	`title` text NOT NULL,
	`seedId` varchar(16),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`),
	CONSTRAINT `conversations_conversationId_unique` UNIQUE(`conversationId`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`messageId` varchar(64) NOT NULL,
	`conversationId` varchar(64) NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`archetypeDetected` varchar(64),
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`),
	CONSTRAINT `messages_messageId_unique` UNIQUE(`messageId`)
);
--> statement-breakpoint
CREATE TABLE `narrativeSyntheses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`synthesisId` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`conversationRangeStart` int NOT NULL,
	`conversationRangeEnd` int NOT NULL,
	`themes` json NOT NULL,
	`dominantArchetypes` json NOT NULL,
	`synthesisText` text NOT NULL,
	`userStory` text NOT NULL,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `narrativeSyntheses_id` PRIMARY KEY(`id`),
	CONSTRAINT `narrativeSyntheses_synthesisId_unique` UNIQUE(`synthesisId`)
);
