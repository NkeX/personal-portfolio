"use client";

import { useEffect, useRef } from "react";
import { analyticsPath } from "@/lib/analytics/paths";

let documentEntry = true;

/** Checking services pose as an iPhone in Chromium, which has userAgentData. Browsers on a real iPhone do not. */
function isAutomated() {
  return navigator.webdriver || (/iPhone|iPad/.test(navigator.userAgent) && "userAgentData" in navigator);
}

export function PageviewTracker({ path }: { path: string }) {
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!analyticsPath(path)) return;

    function send(referrer: string) {
      if (navigator.doNotTrack === "1" || isAutomated()) return;
      const payload = JSON.stringify({ eventId: crypto.randomUUID(), path, referrer });
      const body = new Blob([payload], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/hit", body)) {
        void fetch("/api/hit", { method: "POST", body, keepalive: true }).catch(() => {});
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
