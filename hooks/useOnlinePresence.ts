"use client";

import { useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ONLINE_HEARTBEAT_MS } from "@/lib/constants";

export function useOnlinePresence() {
  const upsertUser = useMutation(api.users.upsertUser);
  const updatePresence = useMutation(api.users.updatePresence);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Ensure user exists in Convex (creates on first sign-in, updates on subsequent)
    void upsertUser();

    // Mark online on mount
    void updatePresence({ isOnline: true });

    // Heartbeat interval
    intervalRef.current = setInterval(() => {
      void updatePresence({ isOnline: true });
    }, ONLINE_HEARTBEAT_MS);

    // Handle tab visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        void updatePresence({ isOnline: false });
      } else {
        void updatePresence({ isOnline: true });
      }
    };

    // Handle tab/window close
    const handleBeforeUnload = () => {
      void updatePresence({ isOnline: false });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void updatePresence({ isOnline: false });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
