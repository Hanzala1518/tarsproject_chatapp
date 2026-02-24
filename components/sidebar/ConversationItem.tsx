"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConversation } from "@/components/providers/ConversationContext";
import { UserAvatar } from "@/components/users/UserAvatar";
import { formatTimestamp, truncate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Id } from "@/convex/_generated/dataModel";

interface ConversationItemProps {
  conversation: {
    _id: Id<"conversations">;
    type: "direct" | "group";
    name: string;
    imageUrl?: string;
    lastMessagePreview: string | null;
    lastMessageAt: number | undefined;
    otherUser: {
      _id: Id<"users">;
      name: string;
      imageUrl?: string;
      isOnline: boolean;
    } | null;
    groupName?: string;
  };
}

export function ConversationItem({ conversation }: ConversationItemProps) {
  const router = useRouter();
  const { activeConversationId, setActiveConversationId } = useConversation();
  const unreadCount = useQuery(api.messages.getUnreadCount, {
    conversationId: conversation._id,
  });

  const isActive = activeConversationId === conversation._id;

  const handleClick = () => {
    setActiveConversationId(conversation._id);
    router.push(`/conversation/${conversation._id}`);
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-blue-500",
        isActive && "bg-accent"
      )}
    >
      <UserAvatar
        name={conversation.name}
        imageUrl={conversation.imageUrl}
        showOnlineIndicator={conversation.type === "direct"}
        isOnline={conversation.otherUser?.isOnline ?? false}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium truncate">{conversation.name}</p>
          {conversation.lastMessageAt && (
            <span className="text-[10px] text-muted-foreground ml-2 flex-shrink-0">
              {formatTimestamp(conversation.lastMessageAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className="text-xs text-muted-foreground truncate">
            {conversation.lastMessagePreview
              ? truncate(conversation.lastMessagePreview, 40)
              : "No messages yet"}
          </p>
          {unreadCount !== undefined && unreadCount > 0 && (
            <span className="ml-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white flex-shrink-0">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
