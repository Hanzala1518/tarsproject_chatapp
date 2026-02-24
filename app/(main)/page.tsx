"use client";

import { useConversation } from "@/components/providers/ConversationContext";
import { MessageCircle } from "lucide-react";

export default function MainPage() {
  const { activeConversationId } = useConversation();

  // On mobile, if no conversation is active, the sidebar shows instead (handled by layout)
  // This page shows on desktop when no conversation is selected
  if (activeConversationId) return null;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center p-8">
      <div className="rounded-full bg-muted p-6">
        <MessageCircle className="h-12 w-12 text-muted-foreground" />
      </div>
      <div>
        <h2 className="text-xl font-semibold">Welcome to Tars Chat</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Select a conversation to start chatting
        </p>
      </div>
    </div>
  );
}
