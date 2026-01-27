import { eq, and, or, like, desc, asc, sql, inArray, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  categories, InsertCategory, Category,
  states, InsertState, State,
  cities, InsertCity, City,
  listings, InsertListing, Listing,
  favorites, InsertFavorite,
  reviews, InsertReview,
  contactMessages, InsertContactMessage,
  articles, InsertArticle,
  activityLogs, InsertActivityLog, ActivityLog
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER QUERIES ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "avatar", "preferredLanguage"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt)).limit(limit).offset(offset);
}

export async function updateUserPreferredLanguage(userId: number, language: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ preferredLanguage: language }).where(eq(users.id, userId));
}

export async function updateUserRole(userId: number, role: 'user' | 'moderator' | 'admin') {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(users).where(eq(users.id, userId));
}

export async function getAdminsAndModerators() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users)
    .where(or(eq(users.role, 'admin'), eq(users.role, 'moderator')))
    .orderBy(desc(users.role), desc(users.createdAt));
}

export async function searchUsers(query: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users)
    .where(or(
      like(users.name, `%${query}%`),
      like(users.email, `%${query}%`)
    ))
    .orderBy(desc(users.createdAt))
    .limit(limit);
}

export async function countUsersByRole() {
  const db = await getDb();
  if (!db) return { admins: 0, moderators: 0, users: 0 };
  const result = await db.select({
    role: users.role,
    count: sql<number>`count(*)`
  }).from(users).groupBy(users.role);
  
  const counts = { admins: 0, moderators: 0, users: 0 };
  result.forEach(r => {
    if (r.role === 'admin') counts.admins = r.count;
    else if (r.role === 'moderator') counts.moderators = r.count;
    else counts.users = r.count;
  });
  return counts;
}

// ==================== CATEGORY QUERIES ====================

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder));
}

export async function getParentCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories)
    .where(and(isNull(categories.parentId), eq(categories.isActive, true)))
    .orderBy(asc(categories.sortOrder));
}

export async function getSubcategories(parentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories)
    .where(and(eq(categories.parentId, parentId), eq(categories.isActive, true)))
    .orderBy(asc(categories.sortOrder));
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCategory(data: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(data);
  return result[0].insertId;
}

export async function updateCategory(id: number, data: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) return;
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(categories).set({ isActive: false }).where(eq(categories.id, id));
}

// ==================== STATE & CITY QUERIES ====================

export async function getAllStates() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(states).orderBy(asc(states.name));
}

export async function getStateById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(states).where(eq(states.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCitiesByState(stateId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cities).where(eq(cities.stateId, stateId)).orderBy(asc(cities.name));
}

export async function getCityById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(cities).where(eq(cities.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createState(data: InsertState) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(states).values(data);
  return result[0].insertId;
}

export async function createCity(data: InsertCity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(cities).values(data);
  return result[0].insertId;
}

// ==================== LISTING QUERIES ====================

export async function getActiveListings(options: {
  categoryId?: number;
  stateId?: number;
  cityId?: number;
  search?: string;
  listingType?: string;
  limit?: number;
  offset?: number;
  orderBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc';
}) {
  const db = await getDb();
  if (!db) return { listings: [], total: 0 };
  
  const { categoryId, stateId, cityId, search, listingType, limit = 20, offset = 0, orderBy = 'newest' } = options;
  
  const conditions = [eq(listings.status, 'active')];
  
  if (categoryId) conditions.push(eq(listings.categoryId, categoryId));
  if (stateId) conditions.push(eq(listings.stateId, stateId));
  if (cityId) conditions.push(eq(listings.cityId, cityId));
  if (listingType) conditions.push(eq(listings.listingType, listingType as any));
  if (search) {
    conditions.push(
      or(
        like(listings.title, `%${search}%`),
        like(listings.description, `%${search}%`)
      )!
    );
  }
  
  let orderClause;
  switch (orderBy) {
    case 'oldest': orderClause = asc(listings.createdAt); break;
    case 'price_asc': orderClause = asc(listings.price); break;
    case 'price_desc': orderClause = desc(listings.price); break;
    default: orderClause = desc(listings.createdAt);
  }
  
  const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
  
  const [listingsResult, countResult] = await Promise.all([
    db.select().from(listings).where(whereClause).orderBy(orderClause).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(listings).where(whereClause)
  ]);
  
  return { listings: listingsResult, total: countResult[0]?.count || 0 };
}

export async function getFeaturedListings(limit = 12) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listings)
    .where(and(
      eq(listings.status, 'active'),
      or(
        eq(listings.isFeatured, true),
        eq(listings.listingType, 'premium'),
        eq(listings.listingType, 'priority')
      )
    ))
    .orderBy(desc(listings.createdAt))
    .limit(limit);
}

export async function getRecentListings(limit = 8) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listings)
    .where(eq(listings.status, 'active'))
    .orderBy(desc(listings.createdAt))
    .limit(limit);
}

export async function getListingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getListingsByUser(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(listings.userId, userId)];
  if (status) conditions.push(eq(listings.status, status as any));
  return db.select().from(listings)
    .where(conditions.length > 1 ? and(...conditions) : conditions[0])
    .orderBy(desc(listings.createdAt));
}

export async function createListing(data: InsertListing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(listings).values(data);
  return result[0].insertId;
}

export async function updateListing(id: number, data: Partial<InsertListing>) {
  const db = await getDb();
  if (!db) return;
  await db.update(listings).set(data).where(eq(listings.id, id));
}

export async function deleteListing(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(listings).where(eq(listings.id, id));
}

export async function incrementListingViews(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(listings).set({ viewCount: sql`${listings.viewCount} + 1` }).where(eq(listings.id, id));
}

export async function getPendingListings(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listings)
    .where(eq(listings.status, 'pending'))
    .orderBy(asc(listings.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getAllListingsAdmin(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listings)
    .orderBy(desc(listings.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getListingsCount() {
  const db = await getDb();
  if (!db) return { total: 0, active: 0, pending: 0 };
  
  const [total, active, pending] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(listings),
    db.select({ count: sql<number>`count(*)` }).from(listings).where(eq(listings.status, 'active')),
    db.select({ count: sql<number>`count(*)` }).from(listings).where(eq(listings.status, 'pending'))
  ]);
  
  return {
    total: total[0]?.count || 0,
    active: active[0]?.count || 0,
    pending: pending[0]?.count || 0
  };
}

// ==================== FAVORITES QUERIES ====================

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    favorite: favorites,
    listing: listings
  })
  .from(favorites)
  .innerJoin(listings, eq(favorites.listingId, listings.id))
  .where(eq(favorites.userId, userId))
  .orderBy(desc(favorites.createdAt));
  
  return result.map(r => ({ ...r.listing, favoriteId: r.favorite.id }));
}

export async function addFavorite(userId: number, listingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already favorited
  const existing = await db.select().from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)))
    .limit(1);
  
  if (existing.length > 0) return existing[0].id;
  
  const result = await db.insert(favorites).values({ userId, listingId });
  return result[0].insertId;
}

export async function removeFavorite(userId: number, listingId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)));
}

export async function isFavorited(userId: number, listingId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)))
    .limit(1);
  return result.length > 0;
}

export async function getUserFavoriteIds(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select({ listingId: favorites.listingId }).from(favorites).where(eq(favorites.userId, userId));
  return result.map(r => r.listingId);
}

// ==================== REVIEWS QUERIES ====================

export async function getListingReviews(listingId: number, approvedOnly = true) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [eq(reviews.listingId, listingId)];
  if (approvedOnly) conditions.push(eq(reviews.isApproved, true));
  
  return db.select({
    review: reviews,
    user: { id: users.id, name: users.name, avatar: users.avatar }
  })
  .from(reviews)
  .innerJoin(users, eq(reviews.userId, users.id))
  .where(conditions.length > 1 ? and(...conditions) : conditions[0])
  .orderBy(desc(reviews.createdAt));
}

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(reviews).values(data);
  return result[0].insertId;
}

export async function approveReview(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(reviews).set({ isApproved: true }).where(eq(reviews.id, id));
}

export async function deleteReview(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(reviews).where(eq(reviews.id, id));
}

export async function getListingAverageRating(listingId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select({ 
    avg: sql<number>`AVG(${reviews.rating})`,
    count: sql<number>`COUNT(*)`
  })
  .from(reviews)
  .where(and(eq(reviews.listingId, listingId), eq(reviews.isApproved, true)));
  
  return result[0]?.avg ? { average: Number(result[0].avg.toFixed(1)), count: result[0].count } : null;
}

// ==================== CONTACT MESSAGE QUERIES ====================

export async function createContactMessage(data: InsertContactMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contactMessages).values(data);
  return result[0].insertId;
}

export async function getListingMessages(listingId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contactMessages)
    .where(eq(contactMessages.listingId, listingId))
    .orderBy(desc(contactMessages.createdAt));
}

export async function getUserListingMessages(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select({
    message: contactMessages,
    listing: { id: listings.id, title: listings.title }
  })
  .from(contactMessages)
  .innerJoin(listings, eq(contactMessages.listingId, listings.id))
  .where(eq(listings.userId, userId))
  .orderBy(desc(contactMessages.createdAt));
}

export async function markMessageAsRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(contactMessages).set({ isRead: true }).where(eq(contactMessages.id, id));
}

// ==================== ARTICLE QUERIES ====================

export async function getPublishedArticles(limit = 10, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(articles)
    .where(eq(articles.status, 'published'))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createArticle(data: InsertArticle) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(articles).values(data);
  return result[0].insertId;
}

export async function updateArticle(id: number, data: Partial<InsertArticle>) {
  const db = await getDb();
  if (!db) return;
  await db.update(articles).set(data).where(eq(articles.id, id));
}

// ==================== STATS QUERIES ====================

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { users: 0, listings: 0, categories: 0, pendingListings: 0 };
  
  const [usersCount, listingsCount, categoriesCount, pendingCount] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(users),
    db.select({ count: sql<number>`count(*)` }).from(listings).where(eq(listings.status, 'active')),
    db.select({ count: sql<number>`count(*)` }).from(categories).where(eq(categories.isActive, true)),
    db.select({ count: sql<number>`count(*)` }).from(listings).where(eq(listings.status, 'pending'))
  ]);
  
  return {
    users: usersCount[0]?.count || 0,
    listings: listingsCount[0]?.count || 0,
    categories: categoriesCount[0]?.count || 0,
    pendingListings: pendingCount[0]?.count || 0
  };
}

export async function getCategoryListingCounts() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    categoryId: listings.categoryId,
    count: sql<number>`count(*)`
  })
  .from(listings)
  .where(eq(listings.status, 'active'))
  .groupBy(listings.categoryId);
  
  return result;
}


// ==================== ACTIVITY LOG QUERIES ====================

export type ActivityActionType = 
  | "user_role_changed"
  | "user_deleted"
  | "listing_approved"
  | "listing_rejected"
  | "listing_deleted"
  | "listing_featured"
  | "listing_unfeatured"
  | "review_approved"
  | "review_deleted"
  | "category_created"
  | "category_updated"
  | "category_deleted";

export interface LogActivityParams {
  userId: number;
  actionType: ActivityActionType;
  targetUserId?: number;
  targetListingId?: number;
  targetReviewId?: number;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function logActivity(params: LogActivityParams) {
  const db = await getDb();
  if (!db) {
    console.warn("[Activity Log] Database not available, skipping log");
    return;
  }
  
  try {
    await db.insert(activityLogs).values({
      userId: params.userId,
      actionType: params.actionType,
      targetUserId: params.targetUserId || null,
      targetListingId: params.targetListingId || null,
      targetReviewId: params.targetReviewId || null,
      details: params.details ? JSON.stringify(params.details) : null,
      ipAddress: params.ipAddress || null,
    });
  } catch (error) {
    console.error("[Activity Log] Failed to log activity:", error);
  }
}

export async function getActivityLogs(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    log: activityLogs,
    user: { id: users.id, name: users.name, email: users.email, role: users.role },
  })
  .from(activityLogs)
  .innerJoin(users, eq(activityLogs.userId, users.id))
  .orderBy(desc(activityLogs.createdAt))
  .limit(limit)
  .offset(offset);
  
  return result.map(r => ({
    ...r.log,
    user: r.user,
    details: r.log.details ? JSON.parse(r.log.details) : null,
  }));
}

export async function getActivityLogsCount() {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` }).from(activityLogs);
  return result[0]?.count || 0;
}

export async function getUserActivityLogs(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, userId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
  
  return result.map(log => ({
    ...log,
    details: log.details ? JSON.parse(log.details) : null,
  }));
}

export async function getRecentActivityByType(actionType: ActivityActionType, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    log: activityLogs,
    user: { id: users.id, name: users.name },
  })
  .from(activityLogs)
  .innerJoin(users, eq(activityLogs.userId, users.id))
  .where(eq(activityLogs.actionType, actionType))
  .orderBy(desc(activityLogs.createdAt))
  .limit(limit);
  
  return result.map(r => ({
    ...r.log,
    user: r.user,
    details: r.log.details ? JSON.parse(r.log.details) : null,
  }));
}

// ==================== PENDING REVIEWS QUERIES ====================

export async function getPendingReviews(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    review: reviews,
    user: { id: users.id, name: users.name, email: users.email },
    listing: { id: listings.id, title: listings.title }
  })
  .from(reviews)
  .innerJoin(users, eq(reviews.userId, users.id))
  .innerJoin(listings, eq(reviews.listingId, listings.id))
  .where(eq(reviews.isApproved, false))
  .orderBy(desc(reviews.createdAt))
  .limit(limit)
  .offset(offset);
  
  return result.map(r => ({
    ...r.review,
    user: r.user,
    listing: r.listing,
  }));
}

export async function getPendingReviewsCount() {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` }).from(reviews).where(eq(reviews.isApproved, false));
  return result[0]?.count || 0;
}
