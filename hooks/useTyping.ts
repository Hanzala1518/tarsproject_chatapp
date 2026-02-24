"use client";

import { useCallback, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { TYPING_DEBOUNCE_MS } from "@/lib/constants";

export function useTyping(conversationId: Id<"conversations">) {
  const upsertTyping = useMutation(api.typing.upsertTyping);
  const lastCalledRef = useRef<number>(0);

  const onTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastCalledRef.current < TYPING_DEBOUNCE_MS) return;
    lastCalledRef.current = now;
    void upsertTyping({ conversationId });
  }, [conversationId, upsertTyping]);

  return { onTyping };
}
