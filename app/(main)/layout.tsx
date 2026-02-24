"use client";

import { ConversationProvider, useConversation } from "@/components/providers/ConversationContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { useOnlinePresence } from "@/hooks/useOnlinePresence";

function MainLayoutInner({ children }: { children: React.ReactNode }) {
  useOnlinePresence();
  const { activeConversationId } = useConversation();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar: hidden on mobile when a conversation is active */}
      <div
        className={`w-full md:w-80 md:block flex-shrink-0 border-r ${
          activeConversationId ? "hidden md:block" : "block"
        }`}
      >
        <Sidebar />
      </div>

      {/* Chat area: hidden on mobile when no conversation is active */}
      <div
        className={`flex-1 flex flex-col ${
          activeConversationId ? "block" : "hidden md:flex"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConversationProvider>
      <MainLayoutInner>{children}</MainLayoutInner>
    </ConversationProvider>
  );
}
