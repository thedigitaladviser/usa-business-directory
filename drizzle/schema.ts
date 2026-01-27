import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  avatar: text("avatar"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "moderator", "admin"]).default("user").notNull(),
  preferredLanguage: varchar("preferredLanguage", { length: 5 }).default("en"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories for business listings
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  nameEn: varchar("nameEn", { length: 100 }).notNull(),
  nameRu: varchar("nameRu", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  icon: varchar("icon", { length: 50 }),
  parentId: int("parentId"),
  sortOrder: int("sortOrder").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * US States for location filtering
 */
export const states = mysqlTable("states", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  abbreviation: varchar("abbreviation", { length: 2 }).notNull().unique(),
  sortOrder: int("sortOrder").default(0),
});

export type State = typeof states.$inferSelect;
export type InsertState = typeof states.$inferInsert;

/**
 * Cities within states
 */
export const cities = mysqlTable("cities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  stateId: int("stateId").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
});

export type City = typeof cities.$inferSelect;
export type InsertCity = typeof cities.$inferInsert;

/**
 * Business listings
 */
export const listings = mysqlTable("listings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId").notNull(),
  stateId: int("stateId"),
  cityId: int("cityId"),
  
  // Basic info
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  
  // Contact info
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 500 }),
  
  // Address
  address: text("address"),
  zipCode: varchar("zipCode", { length: 10 }),
  
  // Pricing
  price: decimal("price", { precision: 12, scale: 2 }),
  priceType: mysqlEnum("priceType", ["fixed", "negotiable", "free", "contact"]).default("negotiable"),
  
  // Images (JSON array of URLs)
  images: text("images"),
  
  // Status and type
  status: mysqlEnum("status", ["draft", "pending", "active", "rejected", "expired"]).default("pending").notNull(),
  listingType: mysqlEnum("listingType", ["standard", "priority", "premium"]).default("standard").notNull(),
  
  // Promotion
  isFeatured: boolean("isFeatured").default(false),
  featuredUntil: timestamp("featuredUntil"),
  
  // Stats
  viewCount: int("viewCount").default(0),
  
  // Timestamps
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Listing = typeof listings.$inferSelect;
export type InsertListing = typeof listings.$inferInsert;

/**
 * User favorites/saved listings
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  listingId: int("listingId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Reviews for listings
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  listingId: int("listingId").notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  isApproved: boolean("isApproved").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Contact messages for listings
 */
export const contactMessages = mysqlTable("contactMessages", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  senderName: varchar("senderName", { length: 100 }).notNull(),
  senderEmail: varchar("senderEmail", { length: 320 }).notNull(),
  senderPhone: varchar("senderPhone", { length: 20 }),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;

/**
 * Articles/Blog posts
 */
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  titleEn: varchar("titleEn", { length: 200 }).notNull(),
  titleRu: varchar("titleRu", { length: 200 }),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  contentEn: text("contentEn"),
  contentRu: text("contentRu"),
  excerpt: text("excerpt"),
  coverImage: text("coverImage"),
  categoryId: int("categoryId"),
  status: mysqlEnum("status", ["draft", "published"]).default("draft").notNull(),
  viewCount: int("viewCount").default(0),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;


/**
 * Activity logs for tracking admin/moderator actions
 */
export const activityLogs = mysqlTable("activityLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // The admin/moderator who performed the action
  targetUserId: int("targetUserId"), // For user-related actions (role changes)
  targetListingId: int("targetListingId"), // For listing-related actions
  targetReviewId: int("targetReviewId"), // For review-related actions
  
  actionType: mysqlEnum("actionType", [
    // User actions
    "user_role_changed",
    "user_deleted",
    // Listing actions
    "listing_approved",
    "listing_rejected",
    "listing_deleted",
    "listing_featured",
    "listing_unfeatured",
    // Review actions
    "review_approved",
    "review_deleted",
    // Category actions
    "category_created",
    "category_updated",
    "category_deleted",
  ]).notNull(),
  
  // Additional details stored as JSON
  details: text("details"), // JSON string with additional context
  
  // IP address for security auditing
  ipAddress: varchar("ipAddress", { length: 45 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;
