import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

const TYPING_STALE_MS = 3000;

export const upsertTyping = mutation({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) return;

    // Check for existing typing indicator
    const existing = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversation_user", (q) =>
        q
          .eq("conversationId", args.conversationId)
          .eq("userId", currentUser._id)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("typingIndicators", {
        conversationId: args.conversationId,
        userId: currentUser._id,
        updatedAt: Date.now(),
      });
    }

    // Schedule cleanup after TYPING_STALE_MS
    await ctx.scheduler.runAfter(TYPING_STALE_MS, internal.typing.clearStaleTyping, {
      conversationId: args.conversationId,
      userId: currentUser._id,
    });
  },
});

export const clearStaleTyping = internalMutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const indicator = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversation_user", (q) =>
        q
          .eq("conversationId", args.conversationId)
          .eq("userId", args.userId)
      )
      .unique();

    if (!indicator) return;

    // Only delete if updatedAt is older than TYPING_STALE_MS
    if (Date.now() - indicator.updatedAt >= TYPING_STALE_MS) {
      await ctx.db.delete(indicator._id);
    }
  },
});

export const getTypingUsers = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    const indicators = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    const now = Date.now();
    const activeIndicators = indicators.filter(
      (ind) =>
        now - ind.updatedAt < TYPING_STALE_MS &&
        ind.userId !== currentUser?._id
    );

    // Join with user names
    const typingUsers = await Promise.all(
      activeIndicators.map(async (ind) => {
        const user = await ctx.db.get(ind.userId);
        return user ? { _id: user._id, name: user.name } : null;
      })
    );

    return typingUsers.filter(Boolean);
  },
});
