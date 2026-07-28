import { useEffect } from "react";
import { replayQueuedImpressions } from "../lib/offline-queue";

export function useImpressionQueue() {
  useEffect(() => {
    const replay = () => {
      void replayQueuedImpressions();
    };
    replay();
    const timer = setInterval(replay, 30_000);
    return () => clearInterval(timer);
  }, []);
}
