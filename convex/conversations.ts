import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getOrCreateDirect = mutation({
  args: {
    otherUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) throw new Error("User not found");

    // Check if a direct conversation already exists between these two users
    const currentUserMembers = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user", (q) => q.eq("userId", currentUser._id))
      .collect();

    for (const member of currentUserMembers) {
      const conversation = await ctx.db.get(member.conversationId);
      if (!conversation || conversation.type !== "direct") continue;

      const otherMember = await ctx.db
        .query("conversationMembers")
        .withIndex("by_user_conversation", (q) =>
          q.eq("userId", args.otherUserId).eq("conversationId", member.conversationId)
        )
        .unique();

      if (otherMember) {
        return member.conversationId;
      }
    }

    // Create new direct conversation
    const conversationId = await ctx.db.insert("conversations", {
      type: "direct",
      participantIds: [currentUser._id, args.otherUserId],
    });

    // Insert both members
    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: currentUser._id,
    });
    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: args.otherUserId,
    });

    return conversationId;
  },
});

export const getUserConversations = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) return [];

    // Get all conversation memberships for current user
    const memberships = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user", (q) => q.eq("userId", currentUser._id))
      .collect();

    const conversations = [];

    for (const membership of memberships) {
      const conversation = await ctx.db.get(membership.conversationId);
      if (!conversation) continue;

      // Get last message preview
      let lastMessagePreview: string | null = null;
      let lastMessageAt = conversation.lastMessageAt ?? conversation._creationTime;
      if (conversation.lastMessageId) {
        const lastMessage = await ctx.db.get(conversation.lastMessageId);
        if (lastMessage) {
          lastMessagePreview = lastMessage.isDeleted
            ? "Message deleted"
            : lastMessage.content;
        }
      }

      // For direct: get the other participant
      // For group: use groupName
      let name = "Unknown";
      let imageUrl: string | undefined;
      let otherUser = null;

      if (conversation.type === "direct") {
        const otherUserId = conversation.participantIds.find(
          (id) => id !== currentUser._id
        );
        if (otherUserId) {
          otherUser = await ctx.db.get(otherUserId);
          if (otherUser) {
            name = otherUser.name;
            imageUrl = otherUser.imageUrl;
          }
        }
      } else {
        name = conversation.groupName ?? "Unnamed Group";
      }

      conversations.push({
        _id: conversation._id,
        type: conversation.type,
        name,
        imageUrl,
        lastMessagePreview,
        lastMessageAt,
        otherUser: otherUser
          ? {
              _id: otherUser._id,
              name: otherUser.name,
              imageUrl: otherUser.imageUrl,
              isOnline: otherUser.isOnline,
            }
          : null,
        groupName: conversation.groupName,
      });
    }

    // Sort by lastMessageAt descending
    conversations.sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));

    return conversations;
  },
});

export const getConversationById = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return null;

    // Get all participants with full user data
    const participants = await Promise.all(
      conversation.participantIds.map(async (userId) => {
        const user = await ctx.db.get(userId);
        return user
          ? {
              _id: user._id,
              name: user.name,
              email: user.email,
              imageUrl: user.imageUrl,
              isOnline: user.isOnline,
              lastSeen: user.lastSeen,
            }
          : null;
      })
    );

    return {
      ...conversation,
      participants: participants.filter(Boolean),
    };
  },
});

export const pinMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) throw new Error("User not found");

    // Verify user is a member
    const member = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user_conversation", (q) =>
        q.eq("userId", currentUser._id).eq("conversationId", args.conversationId)
      )
      .unique();
    if (!member) throw new Error("Not a member of this conversation");

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) throw new Error("Conversation not found");

    // Toggle pin
    if (conversation.pinnedMessageId === args.messageId) {
      await ctx.db.patch(args.conversationId, { pinnedMessageId: undefined });
    } else {
      await ctx.db.patch(args.conversationId, {
        pinnedMessageId: args.messageId,
      });
    }
  },
});

export const createGroup = mutation({
  args: {
    memberIds: v.array(v.id("users")),
    groupName: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) throw new Error("User not found");

    const allParticipants = [currentUser._id, ...args.memberIds];

    const conversationId = await ctx.db.insert("conversations", {
      type: "group",
      participantIds: allParticipants,
      groupName: args.groupName,
      groupCreatorId: currentUser._id,
    });

    // Insert conversation members for all participants
    for (const userId of allParticipants) {
      await ctx.db.insert("conversationMembers", {
        conversationId,
        userId,
      });
    }

    return conversationId;
  },
});
