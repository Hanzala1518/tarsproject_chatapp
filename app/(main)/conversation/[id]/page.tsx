"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useConversation } from "@/components/providers/ConversationContext";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { MessageSearch } from "@/components/chat/MessageSearch";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search } from "lucide-react";
import { formatTimestamp } from "@/lib/utils";

export default function ConversationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const conversationId = params.id as Id<"conversations">;
  const { setActiveConversationId } = useConversation();
  const { user: currentUser } = useCurrentUser();
  const [showSearch, setShowSearch] = useState(false);

  const conversation = useQuery(api.conversations.getConversationById, {
    conversationId,
  });
  const messages = useQuery(api.messages.listMessages, { conversationId });
  const markRead = useMutation(api.messages.markRead);

  // Set active conversation on mount
  useEffect(() => {
    setActiveConversationId(conversationId);
    return () => setActiveConversationId(null);
  }, [conversationId, setActiveConversationId]);

  // Mark as read when page mounts and when new messages arrive
  useEffect(() => {
    if (messages && messages.length > 0) {
      void markRead({ conversationId });
    }
  }, [conversationId, messages?.length, markRead, messages]);

  const handleBack = () => {
    setActiveConversationId(null);
    router.push("/");
  };

  if (!conversation) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Find the other participant for direct conversations
  const otherParticipant =
    conversation.type === "direct"
      ? conversation.participants.find((p) => p?._id !== currentUser?._id)
      : null;

  const headerName =
    conversation.type === "direct"
      ? otherParticipant?.name ?? "Unknown"
      : conversation.groupName ?? "Group";

  const headerImage =
    conversation.type === "direct" ? otherParticipant?.imageUrl : undefined;

  const isOnline =
    conversation.type === "direct"
      ? otherParticipant?.isOnline ?? false
      : false;

  return (
    <div className="flex flex-1 flex-col h-full">
      {/* Chat header */}
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b px-4 py-3 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-gray-950/95 dark:supports-[backdrop-filter]:bg-gray-950/60">
        {/* Back button (mobile only) */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={handleBack}
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <UserAvatar
          name={headerName}
          imageUrl={headerImage}
          showOnlineIndicator={conversation.type === "direct"}
          isOnline={isOnline}
        />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{headerName}</p>
          {conversation.type === "direct" ? (
            <p className="text-xs text-muted-foreground">
              {isOnline ? "Online" : `Last seen ${formatTimestamp(otherParticipant?.lastSeen ?? 0)}`}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {conversation.participants.length} members
            </p>
          )}
        </div>

        {/* Search button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowSearch(true)}
          aria-label="Search messages"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* Chat window */}
      <ChatWindow conversationId={conversationId} />

      {/* Message search sheet */}
      <MessageSearch
        conversationId={conversationId}
        open={showSearch}
        onOpenChange={setShowSearch}
      />
    </div>
  );
}
