"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { MessageSkeleton } from "@/components/chat/MessageSkeleton";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { NewMessagesBanner } from "@/components/chat/NewMessagesBanner";
import { MessageInput } from "@/components/chat/MessageInput";
import { MessageCircle, Pin, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatWindowProps {
  conversationId: Id<"conversations">;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const messages = useQuery(api.messages.listMessages, { conversationId });
  const conversation = useQuery(api.conversations.getConversationById, {
    conversationId,
  });
  const pinMessage = useMutation(api.conversations.pinMessage);
  const { user: currentUser } = useCurrentUser();
  const { scrollRef, showBanner, scrollToBottom } = useAutoScroll([
    messages?.length,
  ]);
  const [pinnedExpanded, setPinnedExpanded] = useState(true);

  const scrollToMessage = useCallback((messageId: Id<"messages">) => {
    const el = document.querySelector(`[data-message-id="${messageId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("bg-yellow-100/50", "dark:bg-yellow-900/20");
      setTimeout(() => {
        el.classList.remove("bg-yellow-100/50", "dark:bg-yellow-900/20");
      }, 2000);
    }
  }, []);

  // Get pinned message content
  const pinnedMessage = conversation?.pinnedMessageId
    ? messages?.find((m) => m._id === conversation.pinnedMessageId)
    : null;

  const handleUnpin = async () => {
    if (!conversation?.pinnedMessageId) return;
    try {
      await pinMessage({
        conversationId,
        messageId: conversation.pinnedMessageId,
      });
    } catch {
      // silently fail
    }
  };

  const isGroup = conversation?.type === "group";

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Pinned message banner */}
      {pinnedMessage && pinnedExpanded && (
        <div className="border-b bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 px-4 py-2 flex items-center gap-2 cursor-pointer"
             onClick={() => scrollToMessage(pinnedMessage._id)}>
          <Pin className="h-3.5 w-3.5 text-amber-600 flex-shrink-0" />
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">Pinned:</span>
          <span className="text-xs text-gray-700 dark:text-gray-300 truncate flex-1">
            {pinnedMessage.sender?.name}: {pinnedMessage.content}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); setPinnedExpanded(false); }}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0 focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            aria-label="Hide pinned message"
          >
            <X className="h-3 w-3" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); void handleUnpin(); }}
            className="text-[10px] text-amber-600 hover:text-amber-800 flex-shrink-0 underline focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            aria-label="Unpin message"
          >
            Unpin
          </button>
        </div>
      )}

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages === undefined ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center h-full gap-3">
            <div className="rounded-full bg-muted p-4">
              <MessageCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              No messages yet. Say hello! 👋
            </p>
          </div>
        ) : (
          <div className="space-y-0.5 py-4">
            {messages.map((message) => {
              const isOwn = message.senderId === currentUser?._id;
              return (
                <MessageBubble
                  key={message._id}
                  message={message}
                  isOwn={isOwn}
                  conversationId={conversationId}
                  isGroup={isGroup}
                />
              );
            })}
          </div>
        )}

        {/* Typing indicator */}
        <TypingIndicator conversationId={conversationId} />
      </div>

      {/* New messages banner */}
      {showBanner && <NewMessagesBanner onClick={scrollToBottom} />}

      {/* Message input */}
      <MessageInput conversationId={conversationId} onMessageSent={scrollToBottom} />
    </div>
  );
}
