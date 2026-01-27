CREATE TABLE `activityLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`targetUserId` int,
	`targetListingId` int,
	`targetReviewId` int,
	`actionType` enum('user_role_changed','user_deleted','listing_approved','listing_rejected','listing_deleted','listing_featured','listing_unfeatured','review_approved','review_deleted','category_created','category_updated','category_deleted') NOT NULL,
	`details` text,
	`ipAddress` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activityLogs_id` PRIMARY KEY(`id`)
);
