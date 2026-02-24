"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function MessageSkeleton() {
  return (
    <div className="space-y-4 px-4 py-4">
      {Array.from({ length: 6 }).map((_, i) => {
        const isRight = i % 2 !== 0;
        return (
          <div
            key={i}
            className={cn("flex gap-2", isRight ? "justify-end" : "justify-start")}
          >
            {!isRight && <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />}
            <div className={cn("space-y-1.5", isRight ? "items-end" : "items-start")}>
              {!isRight && <Skeleton className="h-2.5 w-16" />}
              <Skeleton
                className={cn(
                  "h-10 rounded-2xl",
                  isRight ? "w-44 rounded-br-sm" : "w-52 rounded-bl-sm"
                )}
              />
              <Skeleton className="h-2 w-12" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
