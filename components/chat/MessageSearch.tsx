"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatTimestamp } from "@/lib/utils";
import { Search, FileSearch, SearchX } from "lucide-react";

interface MessageSearchProps {
  conversationId: Id<"conversations">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectMessage?: (messageId: Id<"messages">) => void;
}

export function MessageSearch({
  conversationId,
  open,
  onOpenChange,
  onSelectMessage,
}: MessageSearchProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input by 400ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const results = useQuery(
    api.messages.searchMessages,
    debouncedSearch.trim()
      ? { conversationId, query: debouncedSearch.trim() }
      : "skip"
  );

  const handleSelectMessage = (messageId: Id<"messages">) => {
    onSelectMessage?.(messageId);
    onOpenChange(false);
    setSearch("");
  };

  // Highlight matching text
  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-80 sm:w-96 p-0 flex flex-col">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle>Search Messages</SheetTitle>
        </SheetHeader>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
              autoFocus
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="px-2 pb-2">
            {!debouncedSearch.trim() ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center px-4">
                <FileSearch className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Type to search messages
                </p>
              </div>
            ) : results === undefined ? (
              <div className="space-y-3 px-2 py-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-1.5 p-2">
                    <div className="h-2.5 w-20 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-full rounded bg-muted animate-pulse" />
                    <div className="h-2 w-16 rounded bg-muted animate-pulse" />
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center px-4">
                <SearchX className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No results for &quot;{debouncedSearch}&quot;
                </p>
              </div>
            ) : (
              results.map((message) => (
                <button
                  key={message._id}
                  onClick={() => handleSelectMessage(message._id)}
                  className="w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-accent"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="text-xs font-medium">
                      {message.sender?.name ?? "Unknown"}
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      {formatTimestamp(message._creationTime)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {highlightMatch(message.content, debouncedSearch)}
                  </p>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
