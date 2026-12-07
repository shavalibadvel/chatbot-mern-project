import { useEffect, useState } from "react";
import { subscribeToStatus } from "../firebase/chatService.js";
import { formatPresence } from "./format.js";

export default function usePresence(userId) {
  const [status, setStatus] = useState(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    setStatus(null);
    if (!userId) return undefined;
    const unsubscribe = subscribeToStatus(userId, setStatus);
    // Re-render each minute so "5 min ago" stays current.
    const timer = setInterval(() => setTick((t) => t + 1), 60000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [userId]);

  return { online: Boolean(status?.online), label: formatPresence(status) };
}
