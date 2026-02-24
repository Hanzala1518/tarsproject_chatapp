"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserAvatar } from "@/components/users/UserAvatar";
import { formatTimestamp, cn } from "@/lib/utils";
import { EMOJI_SET } from "@/lib/constants";
import { Trash2, Pin } from "lucide-react";
import { toast } from "sonner";
import { LinkPreviewCard } from "@/components/chat/LinkPreviewCard";

interface Reaction {
  emoji: string;
  count: number;
  userIds: string[];
  hasReacted: boolean;
}

interface MessageBubbleProps {
  message: {
    _id: Id<"messages">;
    conversationId: Id<"conversations">;
    senderId: Id<"users">;
    content: string;
    isDeleted: boolean;
    _creationTime: number;
    linkPreview?: {
      url: string;
      title?: string;
      description?: string;
      image?: string;
      domain?: string;
    };
    sender: {
      _id: Id<"users">;
      name: string;
      imageUrl?: string;
    } | null;
    reactions: Reaction[];
  };
  isOwn: boolean;
  conversationId: Id<"conversations">;
  isGroup?: boolean;
}

export function MessageBubble({
  message,
  isOwn,
  conversationId,
  isGroup = false,
}: MessageBubbleProps) {
  const { user: currentUser } = useCurrentUser();
  const toggleReaction = useMutation(api.reactions.toggleReaction);
  const deleteMessage = useMutation(api.messages.deleteMessage);
  const pinMessage = useMutation(api.conversations.pinMessage);

  const handleReaction = async (emoji: string) => {
    try {
      await toggleReaction({ messageId: message._id, emoji });
    } catch {
      toast.error("Failed to add reaction");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMessage({ messageId: message._id });
    } catch {
      toast.error("Failed to delete message");
    }
  };

  const handlePin = async () => {
    try {
      await pinMessage({ conversationId, messageId: message._id });
    } catch {
      toast.error("Failed to pin message");
    }
  };

  return (
    <div
      data-message-id={message._id}
      className={cn(
        "group flex gap-2 py-1 px-2 animate-fade-slide-in transition-colors duration-300",
        isOwn ? "justify-end" : "justify-start"
      )}
    >
      {/* Avatar for other user's messages */}
      {!isOwn && message.sender && (
        <UserAvatar
          name={message.sender.name}
          imageUrl={message.sender.imageUrl}
          size="sm"
          className="mt-1 flex-shrink-0"
        />
      )}

      <div
        className={cn(
          "flex flex-col max-w-[70%]",
          isOwn ? "items-end" : "items-start"
        )}
      >
        {/* Sender name (group chats, other users only) */}
        {!isOwn && isGroup && message.sender && (
          <p className="text-[11px] text-muted-foreground mb-0.5 ml-1">
            {message.sender.name}
          </p>
        )}

        {/* Message bubble */}
        <div className="relative">
          <div
            className={cn(
              "rounded-2xl px-3 py-2 text-sm",
              message.isDeleted
                ? "bg-muted italic text-muted-foreground"
                : isOwn
                  ? "bg-blue-600 text-white rounded-br-sm"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-sm"
            )}
          >
            <p className="break-words whitespace-pre-wrap">{message.content}</p>
            {/* Link preview */}
            {!message.isDeleted && message.linkPreview && (
              <LinkPreviewCard preview={message.linkPreview} />
            )}
            <p
              className={cn(
                "text-[10px] mt-1",
                message.isDeleted
                  ? "text-muted-foreground"
                  : isOwn
                    ? "text-white/70"
                    : "text-muted-foreground"
              )}
            >
              {formatTimestamp(message._creationTime)}
            </p>
          </div>

          {/* Action bar on hover (only for non-deleted messages) */}
          {!message.isDeleted && (
            <div
              className={cn(
                "absolute top-0 hidden group-hover:flex items-center gap-0.5 bg-background border rounded-lg shadow-sm px-1 py-0.5 z-10",
                isOwn ? "right-full mr-1" : "left-full ml-1"
              )}
            >
              {/* Emoji reactions */}
              {EMOJI_SET.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => void handleReaction(emoji)}
                  className="hover:bg-accent rounded p-1 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label={`React with ${emoji}`}
                >
                  {emoji}
                </button>
              ))}

              {/* Pin button */}
              <button
                onClick={() => void handlePin()}
                className="hover:bg-accent rounded p-1 text-muted-foreground transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Pin message"
              >
                <Pin className="h-3.5 w-3.5" />
              </button>

              {/* Delete button (own messages only) */}
              {isOwn && (
                <button
                  onClick={() => void handleDelete()}
                  className="hover:bg-destructive/10 rounded p-1 text-destructive transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="Delete message"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Reactions below bubble */}
        {message.reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.reactions.map((reaction) => (
              <button
                key={reaction.emoji}
                onClick={() => void handleReaction(reaction.emoji)}
                className={cn(
                  "flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors hover:bg-accent",
                  reaction.hasReacted
                    ? "border-blue-300 bg-blue-50 dark:bg-blue-950 dark:border-blue-700"
                    : "border-border"
                )}
              >
                <span>{reaction.emoji}</span>
                <span key={reaction.count} className="text-muted-foreground inline-block transition-transform">{reaction.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
