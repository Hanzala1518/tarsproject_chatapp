"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UserButton } from "@clerk/nextjs";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConversationItem } from "@/components/sidebar/ConversationItem";
import { UserSearchModal } from "@/components/sidebar/UserSearchModal";
import { CreateGroupModal } from "@/components/sidebar/CreateGroupModal";
import { MessageSquarePlus, Users, MessageSquare } from "lucide-react";

export function Sidebar() {
  const conversations = useQuery(api.conversations.getUserConversations);
  const { user: currentUser } = useCurrentUser();
  const [search, setSearch] = useState("");
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const filteredConversations = conversations?.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h1 className="text-lg font-bold">Tars Chat</h1>
          {currentUser && (
            <p className="text-xs text-muted-foreground">{currentUser.name}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <UserButton />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 px-4 py-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => setShowUserSearch(true)}
          aria-label="Start new chat"
        >
          <MessageSquarePlus className="mr-1 h-4 w-4" />
          New Chat
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => setShowCreateGroup(true)}
          aria-label="Create new group"
        >
          <Users className="mr-1 h-4 w-4" />
          New Group
        </Button>
      </div>

      {/* Search */}
      <div className="px-4 py-2">
        <Input
          id="conversation-search"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8"
          aria-label="Search conversations"
        />
      </div>

      {/* Conversation list */}
      <ScrollArea className="flex-1">
        {filteredConversations === undefined ? (
          <div className="space-y-2 px-4 py-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg p-2"
              >
                <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-32 rounded bg-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center px-4">
            <MessageSquare className="h-12 w-12 text-gray-300" />
            <p className="text-sm text-muted-foreground">
              No conversations yet. Start one above!
            </p>
          </div>
        ) : (
          <div className="px-2 py-1">
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation._id}
                conversation={conversation}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* User search modal */}
      <UserSearchModal
        open={showUserSearch}
        onOpenChange={setShowUserSearch}
      />

      {/* Create group modal */}
      <CreateGroupModal
        open={showCreateGroup}
        onOpenChange={setShowCreateGroup}
      />
    </div>
  );
}
