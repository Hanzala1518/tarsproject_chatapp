"use client";

import { UserAvatar } from "@/components/users/UserAvatar";
import { cn } from "@/lib/utils";

interface UserCardProps {
  name: string;
  imageUrl?: string;
  isOnline?: boolean;
  onClick?: () => void;
}

export function UserCard({ name, imageUrl, isOnline, onClick }: UserCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent"
      )}
    >
      <UserAvatar
        name={name}
        imageUrl={imageUrl}
        showOnlineIndicator
        isOnline={isOnline}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{name}</p>
        <p className="text-xs text-muted-foreground">
          {isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </button>
  );
}
