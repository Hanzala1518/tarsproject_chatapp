import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const toggleReaction = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) throw new Error("User not found");

    // Check if user already reacted with this emoji
    const existing = await ctx.db
      .query("reactions")
      .withIndex("by_message_user", (q) =>
        q.eq("messageId", args.messageId).eq("userId", currentUser._id)
      )
      .collect();

    const existingReaction = existing.find((r) => r.emoji === args.emoji);

    if (existingReaction) {
      // Remove the reaction (toggle off)
      await ctx.db.delete(existingReaction._id);
      return null;
    }

    // Add the reaction
    const reactionId = await ctx.db.insert("reactions", {
      messageId: args.messageId,
      userId: currentUser._id,
      emoji: args.emoji,
    });

    return reactionId;
  },
});

export const getReactions = query({
  args: {
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    const currentUser = identity
      ? await ctx.db
          .query("users")
          .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
          .unique()
      : null;

    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_message", (q) => q.eq("messageId", args.messageId))
      .collect();

    // Group reactions by emoji
    const grouped: Record<string, { emoji: string; count: number; userIds: string[]; hasReacted: boolean }> = {};

    for (const reaction of reactions) {
      if (!grouped[reaction.emoji]) {
        grouped[reaction.emoji] = {
          emoji: reaction.emoji,
          count: 0,
          userIds: [],
          hasReacted: false,
        };
      }
      grouped[reaction.emoji].count++;
      grouped[reaction.emoji].userIds.push(reaction.userId);
      if (currentUser && reaction.userId === currentUser._id) {
        grouped[reaction.emoji].hasReacted = true;
      }
    }

    return Object.values(grouped);
  },
});
