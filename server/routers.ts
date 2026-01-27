import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { sendRoleChangeNotification } from "./emailNotifications";

// Admin procedure - requires admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

// Moderator procedure - requires admin or moderator role
const moderatorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin' && ctx.user.role !== 'moderator') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Moderator access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    updateLanguage: protectedProcedure
      .input(z.object({ language: z.enum(['en', 'ru']) }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserPreferredLanguage(ctx.user.id, input.language);
        return { success: true };
      }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return db.getAllCategories();
    }),
    parents: publicProcedure.query(async () => {
      return db.getParentCategories();
    }),
    subcategories: publicProcedure
      .input(z.object({ parentId: z.number() }))
      .query(async ({ input }) => {
        return db.getSubcategories(input.parentId);
      }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getCategoryBySlug(input.slug);
      }),
    withCounts: publicProcedure.query(async () => {
      const [categories, counts] = await Promise.all([
        db.getAllCategories(),
        db.getCategoryListingCounts()
      ]);
      const countMap = new Map(counts.map(c => [c.categoryId, c.count]));
      return categories.map(cat => ({
        ...cat,
        listingCount: countMap.get(cat.id) || 0
      }));
    }),
    create: adminProcedure
      .input(z.object({
        nameEn: z.string().min(1),
        nameRu: z.string().min(1),
        slug: z.string().min(1),
        icon: z.string().optional(),
        parentId: z.number().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createCategory(input);
        return { id };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nameEn: z.string().min(1).optional(),
        nameRu: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        icon: z.string().optional(),
        parentId: z.number().nullable().optional(),
        sortOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCategory(input.id);
        return { success: true };
      }),
  }),

  states: router({
    list: publicProcedure.query(async () => {
      return db.getAllStates();
    }),
    cities: publicProcedure
      .input(z.object({ stateId: z.number() }))
      .query(async ({ input }) => {
        return db.getCitiesByState(input.stateId);
      }),
  }),

  listings: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        stateId: z.number().optional(),
        cityId: z.number().optional(),
        search: z.string().optional(),
        listingType: z.enum(['standard', 'priority', 'premium']).optional(),
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
        orderBy: z.enum(['newest', 'oldest', 'price_asc', 'price_desc']).default('newest'),
      }))
      .query(async ({ input }) => {
        return db.getActiveListings(input);
      }),
    featured: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(12) }).optional())
      .query(async ({ input }) => {
        return db.getFeaturedListings(input?.limit || 12);
      }),
    recent: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(8) }).optional())
      .query(async ({ input }) => {
        return db.getRecentListings(input?.limit || 8);
      }),
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const listing = await db.getListingById(input.id);
        if (!listing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        // Increment view count
        await db.incrementListingViews(input.id);
        return listing;
      }),
    myListings: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return db.getListingsByUser(ctx.user.id, input?.status);
      }),
    create: protectedProcedure
      .input(z.object({
        categoryId: z.number(),
        stateId: z.number().optional(),
        cityId: z.number().optional(),
        title: z.string().min(1).max(200),
        description: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        website: z.string().url().optional(),
        address: z.string().optional(),
        zipCode: z.string().optional(),
        price: z.number().optional(),
        priceType: z.enum(['fixed', 'negotiable', 'free', 'contact']).default('negotiable'),
        images: z.array(z.string()).optional(),
        status: z.enum(['draft', 'pending']).default('pending'),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createListing({
          ...input,
          userId: ctx.user.id,
          images: input.images ? JSON.stringify(input.images) : null,
          price: input.price ? String(input.price) : null,
        });
        return { id };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        stateId: z.number().nullable().optional(),
        cityId: z.number().nullable().optional(),
        title: z.string().min(1).max(200).optional(),
        description: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        website: z.string().url().optional(),
        address: z.string().optional(),
        zipCode: z.string().optional(),
        price: z.number().nullable().optional(),
        priceType: z.enum(['fixed', 'negotiable', 'free', 'contact']).optional(),
        images: z.array(z.string()).optional(),
        status: z.enum(['draft', 'pending']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListingById(input.id);
        if (!listing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        if (listing.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        const { id, ...data } = input;
        await db.updateListing(id, {
          ...data,
          images: data.images ? JSON.stringify(data.images) : undefined,
          price: data.price !== undefined ? (data.price ? String(data.price) : null) : undefined,
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListingById(input.id);
        if (!listing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Listing not found' });
        }
        if (listing.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        await db.deleteListing(input.id);
        return { success: true };
      }),
    // Moderation operations (accessible by admins and moderators)
    pending: moderatorProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getPendingListings(input?.limit || 50, input?.offset || 0);
      }),
    approve: moderatorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListingById(input.id);
        await db.updateListing(input.id, { status: 'active' });
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'listing_approved',
          targetListingId: input.id,
          details: { listingTitle: listing?.title },
        });
        return { success: true };
      }),
    reject: moderatorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListingById(input.id);
        await db.updateListing(input.id, { status: 'rejected' });
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'listing_rejected',
          targetListingId: input.id,
          details: { listingTitle: listing?.title },
        });
        return { success: true };
      }),
    setFeatured: moderatorProcedure
      .input(z.object({ id: z.number(), featured: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListingById(input.id);
        await db.updateListing(input.id, { isFeatured: input.featured });
        await db.logActivity({
          userId: ctx.user.id,
          actionType: input.featured ? 'listing_featured' : 'listing_unfeatured',
          targetListingId: input.id,
          details: { listingTitle: listing?.title },
        });
        return { success: true };
      }),
  }),

  favorites: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserFavorites(ctx.user.id);
    }),
    ids: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserFavoriteIds(ctx.user.id);
    }),
    add: protectedProcedure
      .input(z.object({ listingId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.addFavorite(ctx.user.id, input.listingId);
        return { id };
      }),
    remove: protectedProcedure
      .input(z.object({ listingId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeFavorite(ctx.user.id, input.listingId);
        return { success: true };
      }),
    check: protectedProcedure
      .input(z.object({ listingId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.isFavorited(ctx.user.id, input.listingId);
      }),
  }),

  reviews: router({
    byListing: publicProcedure
      .input(z.object({ listingId: z.number() }))
      .query(async ({ input }) => {
        return db.getListingReviews(input.listingId);
      }),
    rating: publicProcedure
      .input(z.object({ listingId: z.number() }))
      .query(async ({ input }) => {
        return db.getListingAverageRating(input.listingId);
      }),
    create: protectedProcedure
      .input(z.object({
        listingId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createReview({
          ...input,
          userId: ctx.user.id,
        });
        return { id };
      }),
    approve: moderatorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.approveReview(input.id);
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'review_approved',
          targetReviewId: input.id,
        });
        return { success: true };
      }),
    delete: moderatorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'review_deleted',
          targetReviewId: input.id,
        });
        await db.deleteReview(input.id);
        return { success: true };
      }),
  }),

  contact: router({
    send: publicProcedure
      .input(z.object({
        listingId: z.number(),
        senderName: z.string().min(1),
        senderEmail: z.string().email(),
        senderPhone: z.string().optional(),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createContactMessage(input);
        return { id };
      }),
    myMessages: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserListingMessages(ctx.user.id);
    }),
    markRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markMessageAsRead(input.id);
        return { success: true };
      }),
  }),

  articles: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(10), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getPublishedArticles(input?.limit || 10, input?.offset || 0);
      }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getArticleBySlug(input.slug);
      }),
  }),

  admin: router({
    stats: adminProcedure.query(async () => {
      return db.getDashboardStats();
    }),
    users: adminProcedure
      .input(z.object({ limit: z.number().default(100), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getAllUsers(input?.limit || 100, input?.offset || 0);
      }),
    // User Role Management
    adminsAndModerators: adminProcedure.query(async () => {
      return db.getAdminsAndModerators();
    }),
    searchUsers: adminProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        return db.searchUsers(input.query);
      }),
    userRoleCounts: adminProcedure.query(async () => {
      return db.countUsersByRole();
    }),
    updateUserRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(['user', 'moderator', 'admin'])
      }))
      .mutation(async ({ ctx, input }) => {
        // Prevent self-demotion
        if (ctx.user.id === input.userId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Cannot change your own role' });
        }
        
        // Get the target user to check current role
        const targetUser = await db.getUserById(input.userId);
        if (!targetUser) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        }
        
        const oldRole = targetUser.role;
        if (oldRole === input.role) {
          return { success: true }; // No change needed
        }
        
        // Update the role
        await db.updateUserRole(input.userId, input.role);
        
        // Log the activity
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'user_role_changed',
          targetUserId: input.userId,
          details: {
            oldRole,
            newRole: input.role,
            targetUserName: targetUser.name,
            targetUserEmail: targetUser.email,
          },
        });
        
        // Send email notification
        if (targetUser.email) {
          sendRoleChangeNotification({
            userName: targetUser.name || 'User',
            userEmail: targetUser.email,
            oldRole,
            newRole: input.role,
            changedByName: ctx.user.name || 'Administrator',
          }, targetUser.preferredLanguage || 'en').catch(err => {
            console.error('[Role Change] Failed to send notification:', err);
          });
        }
        
        return { success: true };
      }),
    deleteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Prevent self-deletion
        if (ctx.user.id === input.userId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Cannot delete your own account' });
        }
        // Check if user exists
        const user = await db.getUserById(input.userId);
        if (!user) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        }
        // Log the activity before deletion
        await db.logActivity({
          userId: ctx.user.id,
          actionType: 'user_deleted',
          targetUserId: input.userId,
          details: {
            deletedUserName: user.name,
            deletedUserEmail: user.email,
            deletedUserRole: user.role,
          },
        });
        
        await db.deleteUser(input.userId);
        return { success: true };
      }),
    allListings: adminProcedure
      .input(z.object({ limit: z.number().default(100), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getAllListingsAdmin(input?.limit || 100, input?.offset || 0);
      }),
    pendingListings: adminProcedure.query(async () => {
      return db.getPendingListings(100, 0);
    }),
    approveListing: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateListing(input.id, { status: 'active' });
        return { success: true };
      }),
    rejectListing: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateListing(input.id, { status: 'rejected' });
        return { success: true };
      }),
    // Activity log endpoints
    activityLogs: adminProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getActivityLogs(input?.limit || 50, input?.offset || 0);
      }),
    activityLogsCount: adminProcedure.query(async () => {
      return db.getActivityLogsCount();
    }),
    // Pending reviews for moderator dashboard
    pendingReviews: moderatorProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ input }) => {
        return db.getPendingReviews(input?.limit || 50, input?.offset || 0);
      }),
    pendingReviewsCount: moderatorProcedure.query(async () => {
      return db.getPendingReviewsCount();
    }),
  }),
});

export type AppRouter = typeof appRouter;
