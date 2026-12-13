"use client";

import { useEffect, useRef } from "react";
import { analyticsOptOutKey, analyticsPath } from "@/lib/analytics/paths";

let documentEntry = true;

export function PageviewTracker({ path }: { path: string }) {
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!analyticsPath(path)) return;

    function send(referrer: string) {
      if (navigator.doNotTrack === "1") return;
      try {
        if (localStorage.getItem(analyticsOptOutKey) !== null) return;
        const payload = JSON.stringify({ eventId: crypto.randomUUID(), path, referrer });
        const body = new Blob([payload], { type: "application/json" });
        if (!navigator.sendBeacon?.("/api/hit", body)) {
          void fetch("/api/hit", { method: "POST", body, keepalive: true }).catch(() => {});
        }
      } catch {
        // Skip analytics when privacy preferences cannot be read.
      }
    }

    function enter() {
      if (lastPath.current === path) return;
      lastPath.current = path;
      const referrer = documentEntry ? URL.parse(document.referrer)?.origin ?? "" : "";
      documentEntry = false;
      send(referrer);
    }

    function restore(event: PageTransitionEvent) {
      if (event.persisted) send("");
    }

    document.addEventListener("prerenderingchange", enter, { once: true });
    window.addEventListener("pageshow", restore);
    if (!("prerendering" in document && document.prerendering)) enter();
    return () => {
      document.removeEventListener("prerenderingchange", enter);
      window.removeEventListener("pageshow", restore);
    };
  }, [path]);

  return null;
}
