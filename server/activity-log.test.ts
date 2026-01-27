import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    phone: null,
    avatar: null,
    preferredLanguage: "en",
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

function createModeratorContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "moderator-user",
    email: "moderator@example.com",
    name: "Moderator User",
    loginMethod: "manus",
    role: "moderator",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    phone: null,
    avatar: null,
    preferredLanguage: "en",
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

function createUserContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 3,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    phone: null,
    avatar: null,
    preferredLanguage: "en",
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

describe("Activity Log Access Control", () => {
  it("allows admin to access activity logs", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Should not throw - admin has access
    const result = await caller.admin.activityLogs({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("allows admin to get activity logs count", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.activityLogsCount();
    expect(typeof result).toBe("number");
  });

  it("denies moderator access to activity logs", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.activityLogs({ limit: 10, offset: 0 })).rejects.toThrow("Admin access required");
  });

  it("denies regular user access to activity logs", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.activityLogs({ limit: 10, offset: 0 })).rejects.toThrow("Admin access required");
  });
});

describe("Moderator Dashboard Access Control", () => {
  it("allows admin to access pending reviews", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.pendingReviews({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("allows moderator to access pending reviews", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.pendingReviews({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("denies regular user access to pending reviews", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.pendingReviews({ limit: 10, offset: 0 })).rejects.toThrow("Moderator access required");
  });

  it("allows moderator to get pending reviews count", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.pendingReviewsCount();
    expect(typeof result).toBe("number");
  });
});

describe("User Role Management Access Control", () => {
  it("allows admin to list all users", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("denies moderator access to user management", async () => {
    const { ctx } = createModeratorContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.users({ limit: 10, offset: 0 })).rejects.toThrow("Admin access required");
  });

  it("denies regular user access to user management", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.users({ limit: 10, offset: 0 })).rejects.toThrow("Admin access required");
  });

  it("prevents admin from changing their own role", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Try to change own role (user id 1 is the admin)
    await expect(
      caller.admin.updateUserRole({ userId: 1, role: "user" })
    ).rejects.toThrow("Cannot change your own role");
  });
});
