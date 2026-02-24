"use client";

import { ArrowDown } from "lucide-react";

interface NewMessagesBannerProps {
  onClick: () => void;
}

export function NewMessagesBanner({ onClick }: NewMessagesBannerProps) {
  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20">
      <button
        onClick={onClick}
        className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-lg hover:bg-blue-700 transition-colors"
      >
        <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        New messages
      </button>
    </div>
  );
}
