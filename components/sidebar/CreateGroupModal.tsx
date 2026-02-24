"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useConversation } from "@/components/providers/ConversationContext";
import { UserAvatar } from "@/components/users/UserAvatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { X, Search } from "lucide-react";
import { toast } from "sonner";

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateGroupModal({ open, onOpenChange }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Id<"users">[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const allUsers = useQuery(api.users.getAllUsers);
  const createGroup = useMutation(api.conversations.createGroup);
  const router = useRouter();
  const { setActiveConversationId } = useConversation();

  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    if (!search.trim()) return allUsers;
    return allUsers.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [allUsers, search]);

  const selectedUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter((u) => selectedIds.includes(u._id));
  }, [allUsers, selectedIds]);

  const toggleUser = (userId: Id<"users">) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreate = async () => {
    if (!groupName.trim() || selectedIds.length === 0) return;
    setIsCreating(true);
    try {
      const conversationId = await createGroup({
        groupName: groupName.trim(),
        memberIds: selectedIds,
      });
      setActiveConversationId(conversationId);
      router.push(`/conversation/${conversationId}`);
      onOpenChange(false);
      resetForm();
    } catch {
      toast.error("Failed to create group");
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setGroupName("");
    setSearch("");
    setSelectedIds([]);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) resetForm();
      }}
    >
      <SheetContent side="left" className="w-80 p-0 flex flex-col">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle>New Group</SheetTitle>
        </SheetHeader>

        <div className="px-4 py-3 space-y-3">
          <Input
            placeholder="Group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          {/* Selected users as chips */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedUsers.map((user) => (
                <span
                  key={user._id}
                  className="flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-900 px-2 py-1 text-xs"
                >
                  <UserAvatar name={user.name} imageUrl={user.imageUrl} size="sm" />
                  <span className="truncate max-w-[80px]">{user.name}</span>
                  <button
                    onClick={() => toggleUser(user._id)}
                    className="ml-0.5 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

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

        <ScrollArea className="flex-1">
          <div className="px-2 pb-2">
            {allUsers === undefined ? (
              <div className="space-y-2 px-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-2.5 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">
                No users found
              </p>
            ) : (
              filteredUsers.map((user) => {
                const isSelected = selectedIds.includes(user._id);
                return (
                  <button
                    key={user._id}
                    onClick={() => toggleUser(user._id)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent"
                  >
                    <div className="relative">
                      <UserAvatar
                        name={user.name}
                        imageUrl={user.imageUrl}
                        showOnlineIndicator
                        isOnline={user.isOnline}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.isOnline ? "Online" : "Offline"}
                      </p>
                    </div>
                    <div
                      className={`h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSelected
                          ? "bg-blue-600 border-blue-600"
                          : "border-muted-foreground/30"
                      }`}
                    >
                      {isSelected && (
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </ScrollArea>

        <div className="border-t px-4 py-3">
          <Button
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={!groupName.trim() || selectedIds.length === 0 || isCreating}
            onClick={() => void handleCreate()}
          >
            {isCreating ? "Creating..." : `Create Group (${selectedIds.length})`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
