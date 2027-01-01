import { useEffect } from "react";
import { useSyncAttempts } from "./use-progress";

/** Sends saved answers on startup, on reconnect, and every 30 seconds. */
export function OutboxSync() {
  const syncAttempts = useSyncAttempts();

  useEffect(() => {
    const sync = () => void syncAttempts();
    sync();
    window.addEventListener("online", sync);
    // "online" only means the network is back. The timer covers the case
    // where the network was fine but our server was down.
    const timer = setInterval(sync, 30_000);
    return () => {
      window.removeEventListener("online", sync);
      clearInterval(timer);
    };
  }, [syncAttempts]);

  return null;
}