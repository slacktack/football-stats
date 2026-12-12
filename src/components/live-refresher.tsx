"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { RefreshIcon } from "./icons";

export function LiveRefresher({
  active,
  interval = 30_000,
  onRefresh,
}: {
  active: boolean;
  interval?: number;
  onRefresh?: (signal: AbortSignal) => Promise<void>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const running = useRef<AbortController | null>(null);
  const refresh = useCallback(() => {
    if (running.current) return;
    if (!onRefresh) {
      startTransition(() => router.refresh());
      return;
    }
    const controller = new AbortController();
    running.current = controller;
    startTransition(async () => {
      try {
        await onRefresh(controller.signal);
        if (!controller.signal.aborted) setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (running.current === controller) running.current = null;
      }
    });
  }, [onRefresh, router]);
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(tick, interval);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      running.current?.abort();
      running.current = null;
    };
  }, [active, interval, refresh]);
  if (!active) return null;
  return (
    <div className="sync">
      <button
        onClick={refresh}
        disabled={pending}
        aria-label="Refresh scores"
        title={failed ? "Showing last known scores. Retry now" : "Refresh scores"}
      >
        <RefreshIcon size={14} className={pending ? "animate-spin" : ""} />
        <span role="status" data-failed={failed}>
          {failed ? "Scores delayed · Retry" : pending ? "Updating…" : "Auto refresh"}
        </span>
      </button>
    </div>
  );
}
