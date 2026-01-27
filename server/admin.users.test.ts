import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(userId = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    phone: null,
    avatar: null,
    preferredLanguage: "en",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

function createModeratorContext(userId = 2): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "moderator-user",
    email: "moderator@example.com",
    name: "Moderator User",
    loginMethod: "manus",
    role: "moderator",
    phone: null,
    avatar: null,
    preferredLanguage: "en",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

function createUserContext(userId = 3): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    phone: null,
    avatar: null,
    preferredLanguage: "en",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

describe("admin.updateUserRole", () => {
  it("prevents admin from demoting themselves", async () => {
    const { ctx } = createAdminContext(1);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.admin.updateUserRole({ userId: 1, role: "user" })
    ).rejects.toThrow("Cannot change your own role");
  });

  it("prevents admin from making themselves a moderator", async () => {
    const { ctx } = createAdminContext(1);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.admin.updateUserRole({ userId: 1, role: "moderator" })
    ).rejects.toThrow("Cannot change your own role");
  });
});

describe("admin.deleteUser", () => {
  it("prevents admin from deleting themselves", async () => {
    const { ctx } = createAdminContext(1);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.admin.deleteUser({ userId: 1 })
    ).rejects.toThrow("Cannot delete your own account");
  });
});

describe("role-based access control", () => {
  it("denies regular users access to admin endpoints", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.adminsAndModerators()).rejects.toThrow("Admin access required");
  });

  it("denies moderators access to user management endpoints", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    // Moderators should not be able to access admin-only endpoints
    await expect(caller.admin.adminsAndModerators()).rejects.toThrow("Admin access required");
  });

  it("allows admins to access user management endpoints", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // This should not throw - admins have access
    // The actual result depends on database state, but it shouldn't throw an access error
    const result = await caller.admin.adminsAndModerators();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("moderator access to moderation endpoints", () => {
  it("allows moderators to access pending listings", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    // Moderators should be able to view pending listings
    const result = await caller.listings.pending();
    expect(Array.isArray(result)).toBe(true);
  });

  it("denies regular users access to pending listings", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.listings.pending()).rejects.toThrow("Moderator access required");
  });
});
