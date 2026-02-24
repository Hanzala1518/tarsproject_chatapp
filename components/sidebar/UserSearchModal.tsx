"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useConversation } from "@/components/providers/ConversationContext";
import { UserCard } from "@/components/users/UserCard";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Search, UserRoundX } from "lucide-react";
import { toast } from "sonner";

interface UserSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserSearchModal({ open, onOpenChange }: UserSearchModalProps) {
  const [search, setSearch] = useState("");
  const allUsers = useQuery(api.users.getAllUsers);
  const getOrCreateDirect = useMutation(api.conversations.getOrCreateDirect);
  const router = useRouter();
  const { setActiveConversationId } = useConversation();

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    if (!search.trim()) return allUsers;
    return allUsers.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [allUsers, search]);

  const handleUserClick = async (userId: Id<"users">) => {
    try {
      const conversationId = await getOrCreateDirect({ otherUserId: userId });
      setActiveConversationId(conversationId);
      router.push(`/conversation/${conversationId}`);
      onOpenChange(false);
      setSearch("");
    } catch (error) {
      toast.error("Failed to start conversation");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-80 p-0">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle>New Chat</SheetTitle>
        </SheetHeader>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>

        <ScrollArea className="flex-1 h-[calc(100vh-140px)]">
          <div className="px-2">
            {filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center px-4">
                <UserRoundX className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No users found</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <UserCard
                  key={user._id}
                  name={user.name}
                  imageUrl={user.imageUrl}
                  isOnline={user.isOnline}
                  onClick={() => handleUserClick(user._id)}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
