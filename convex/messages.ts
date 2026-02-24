import { v } from "convex/values";
import { query, mutation, internalMutation, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) throw new Error("User not found");

    // Insert the message
    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: currentUser._id,
      content: args.content,
      isDeleted: false,
    });

    // Update conversation with last message info
    await ctx.db.patch(args.conversationId, {
      lastMessageId: messageId,
      lastMessageAt: Date.now(),
    });

    // Extract URLs and schedule link preview fetch for the first URL
    const urlRegex = /https?:\/\/[^\s]+/g;
    const urls = args.content.match(urlRegex);
    if (urls && urls.length > 0) {
      await ctx.scheduler.runAfter(0, internal.messages.fetchLinkPreview, {
        messageId,
        url: urls[0],
      });
    }

    return messageId;
  },
});

export const listMessages = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    // Get current user for reaction highlight
    const identity = await ctx.auth.getUserIdentity();
    const currentUser = identity
      ? await ctx.db
          .query("users")
          .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
          .unique()
      : null;

    // Join each message with sender info + reactions
    const messagesWithData = await Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);

        // Get reactions for this message
        const reactions = await ctx.db
          .query("reactions")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();

        // Group reactions by emoji
        const groupedReactions: Record<
          string,
          { emoji: string; count: number; userIds: string[]; hasReacted: boolean }
        > = {};
        for (const reaction of reactions) {
          if (!groupedReactions[reaction.emoji]) {
            groupedReactions[reaction.emoji] = {
              emoji: reaction.emoji,
              count: 0,
              userIds: [],
              hasReacted: false,
            };
          }
          groupedReactions[reaction.emoji].count++;
          groupedReactions[reaction.emoji].userIds.push(reaction.userId);
          if (currentUser && reaction.userId === currentUser._id) {
            groupedReactions[reaction.emoji].hasReacted = true;
          }
        }

        return {
          ...message,
          content: message.isDeleted ? "This message was deleted" : message.content,
          sender: sender
            ? {
                _id: sender._id,
                name: sender.name,
                imageUrl: sender.imageUrl,
              }
            : null,
          reactions: Object.values(groupedReactions),
        };
      })
    );

    return messagesWithData;
  },
});

export const deleteMessage = mutation({
  args: {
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

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Verify the current user is the sender
    if (message.senderId !== currentUser._id) {
      throw new Error("You can only delete your own messages");
    }

    await ctx.db.patch(args.messageId, {
      isDeleted: true,
      deletedAt: Date.now(),
    });
  },
});

export const markRead = mutation({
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

    // Get the latest message in the conversation
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("desc")
      .first();

    // Find the membership row for this user + conversation
    const member = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user_conversation", (q) =>
        q.eq("userId", currentUser._id).eq("conversationId", args.conversationId)
      )
      .unique();

    if (!member) return;

    await ctx.db.patch(member._id, {
      lastReadAt: Date.now(),
      lastReadMessageId: messages?._id,
    });
  },
});

export const getUnreadCount = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!currentUser) return 0;

    const member = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user_conversation", (q) =>
        q.eq("userId", currentUser._id).eq("conversationId", args.conversationId)
      )
      .unique();

    if (!member) return 0;

    const lastReadAt = member.lastReadAt ?? 0;

    // Count messages after lastReadAt
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    return messages.filter((m) => m._creationTime > lastReadAt && m.senderId !== currentUser._id).length;
  },
});

export const searchMessages = query({
  args: {
    conversationId: v.id("conversations"),
    query: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    const searchLower = args.query.toLowerCase();

    const matched = messages.filter(
      (m) => !m.isDeleted && m.content.toLowerCase().includes(searchLower)
    );

    // Join with sender info
    const results = await Promise.all(
      matched.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          sender: sender
            ? {
                _id: sender._id,
                name: sender.name,
                imageUrl: sender.imageUrl,
              }
            : null,
        };
      })
    );

    return results;
  },
});

// Internal mutation to save link preview data onto a message
export const saveLinkPreview = internalMutation({
  args: {
    messageId: v.id("messages"),
    preview: v.object({
      url: v.string(),
      title: v.optional(v.string()),
      description: v.optional(v.string()),
      image: v.optional(v.string()),
      domain: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.messageId, {
      linkPreview: args.preview,
    });
  },
});

// Internal action to fetch Open Graph metadata from a URL
export const fetchLinkPreview = internalAction({
  args: {
    messageId: v.id("messages"),
    url: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(args.url, {
        signal: controller.signal,
        headers: {
          "User-Agent": "bot",
        },
      });
      clearTimeout(timeout);

      if (!response.ok) return;

      const html = await response.text();

      // Extract OG meta tags with regex
      const titleMatch = html.match(
        /<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["'][^>]*>/i
      ) ?? html.match(
        /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:title["'][^>]*>/i
      );

      const descMatch = html.match(
        /<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["'][^>]*>/i
      ) ?? html.match(
        /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:description["'][^>]*>/i
      );

      const imageMatch = html.match(
        /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']*)["'][^>]*>/i
      ) ?? html.match(
        /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:image["'][^>]*>/i
      );

      // Fallback: try <title> tag if no og:title
      const fallbackTitle = html.match(/<title[^>]*>([^<]*)<\/title>/i);

      const title = titleMatch?.[1] || fallbackTitle?.[1] || undefined;
      const description = descMatch?.[1] || undefined;
      const image = imageMatch?.[1] || undefined;

      // Extract domain from URL
      let domain: string | undefined;
      try {
        domain = new URL(args.url).hostname.replace("www.", "");
      } catch {
        domain = undefined;
      }

      // Only save if we got something useful
      if (title || description) {
        await ctx.runMutation(internal.messages.saveLinkPreview, {
          messageId: args.messageId,
          preview: {
            url: args.url,
            title,
            description,
            image,
            domain,
          },
        });
      }
    } catch {
      // Silently fail — link preview is best-effort
    }
  },
});

// Internal query for getting a single message by ID (used for pinned messages)
export const getMessageById = query({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) return null;
    const sender = await ctx.db.get(message.senderId);
    return {
      ...message,
      content: message.isDeleted ? "This message was deleted" : message.content,
      sender: sender
        ? { _id: sender._id, name: sender.name, imageUrl: sender.imageUrl }
        : null,
    };
  },
});
