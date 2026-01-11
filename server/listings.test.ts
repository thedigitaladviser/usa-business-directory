import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  getAllCategories: vi.fn().mockResolvedValue([
    { id: 1, nameEn: "Automotive", nameRu: "Автомобили", slug: "automotive", icon: "car" },
    { id: 2, nameEn: "Real Estate", nameRu: "Недвижимость", slug: "real-estate", icon: "home" },
  ]),
  getParentCategories: vi.fn().mockResolvedValue([
    { id: 1, nameEn: "Automotive", nameRu: "Автомобили", slug: "automotive" },
  ]),
  getAllStates: vi.fn().mockResolvedValue([
    { id: 1, name: "California", abbreviation: "CA" },
    { id: 2, name: "New York", abbreviation: "NY" },
  ]),
  getActiveListings: vi.fn().mockResolvedValue([]),
  getFeaturedListings: vi.fn().mockResolvedValue([]),
  getRecentListings: vi.fn().mockResolvedValue([]),
  getListingById: vi.fn().mockResolvedValue(null),
  getListingsByUser: vi.fn().mockResolvedValue([]),
  createListing: vi.fn().mockResolvedValue(1),
  updateListing: vi.fn().mockResolvedValue(undefined),
  deleteListing: vi.fn().mockResolvedValue(undefined),
  incrementListingViews: vi.fn().mockResolvedValue(undefined),
  getCategoryListingCounts: vi.fn().mockResolvedValue([]),
  getUserFavorites: vi.fn().mockResolvedValue([]),
  getUserFavoriteIds: vi.fn().mockResolvedValue([]),
  addFavorite: vi.fn().mockResolvedValue(1),
  removeFavorite: vi.fn().mockResolvedValue(undefined),
  isFavorited: vi.fn().mockResolvedValue(false),
  getDashboardStats: vi.fn().mockResolvedValue({
    totalListings: 0,
    activeListings: 0,
    pendingListings: 0,
    totalUsers: 1,
  }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("categories router", () => {
  it("returns list of categories", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const categories = await caller.categories.list();

    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBe(2);
    expect(categories[0]).toHaveProperty("nameEn");
    expect(categories[0]).toHaveProperty("nameRu");
  });

  it("returns parent categories", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const parents = await caller.categories.parents();

    expect(Array.isArray(parents)).toBe(true);
  });
});

describe("states router", () => {
  it("returns list of states", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const states = await caller.states.list();

    expect(Array.isArray(states)).toBe(true);
    expect(states.length).toBe(2);
    expect(states[0]).toHaveProperty("name");
    expect(states[0]).toHaveProperty("abbreviation");
  });
});

describe("listings router", () => {
  it("returns active listings", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const listings = await caller.listings.list({});

    expect(Array.isArray(listings)).toBe(true);
  });

  it("returns featured listings", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const featured = await caller.listings.featured();

    expect(Array.isArray(featured)).toBe(true);
  });

  it("returns recent listings", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const recent = await caller.listings.recent();

    expect(Array.isArray(recent)).toBe(true);
  });

  it("requires authentication to create listing", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.listings.create({
        title: "Test Listing",
        categoryId: 1,
      })
    ).rejects.toThrow();
  });

  it("allows authenticated users to create listings", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.listings.create({
      title: "Test Listing",
      categoryId: 1,
      description: "Test description",
    });

    expect(result).toHaveProperty("id");
  });
});

describe("favorites router", () => {
  it("requires authentication to list favorites", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.favorites.list()).rejects.toThrow();
  });

  it("returns favorites for authenticated users", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const favorites = await caller.favorites.list();

    expect(Array.isArray(favorites)).toBe(true);
  });

  it("returns favorite IDs for authenticated users", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const ids = await caller.favorites.ids();

    expect(Array.isArray(ids)).toBe(true);
  });
});

describe("auth router", () => {
  it("returns null for unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();

    expect(user).toBeNull();
  });

  it("returns user for authenticated users", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();

    expect(user).not.toBeNull();
    expect(user?.email).toBe("test@example.com");
  });

  it("clears cookie on logout", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
  });
});
