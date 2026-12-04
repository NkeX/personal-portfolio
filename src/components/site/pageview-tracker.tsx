"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { analyticsOptOutKey, analyticsPath } from "@/lib/analytics/paths";

export function PageviewTracker() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!analyticsPath(pathname) || !navigator.sendBeacon) return;
    if (lastSent.current !== pathname) lastSent.current = null;

    function send() {
      if (lastSent.current === pathname || navigator.doNotTrack === "1") return;
      try {
        if (localStorage.getItem(analyticsOptOutKey) !== null) return;
        const referrer = URL.parse(document.referrer)?.origin ?? "";
        const payload = JSON.stringify({ path: pathname, referrer });
        if (navigator.sendBeacon("/api/hit", new Blob([payload], { type: "application/json" }))) lastSent.current = pathname;
      } catch {
        // If browser storage is inaccessible, do not send analytics.
      }
    }

    function schedule() {
      if ("requestIdleCallback" in window) {
        const idle = window.requestIdleCallback(send, { timeout: 1000 });
        return () => window.cancelIdleCallback(idle);
      }
      const timeout = setTimeout(send, 0);
      return () => clearTimeout(timeout);
    }

    if (document.readyState === "complete") return schedule();

    let cancel: (() => void) | undefined;
    function loaded() { cancel = schedule(); }
    window.addEventListener("load", loaded, { once: true });
    return () => {
      window.removeEventListener("load", loaded);
      cancel?.();
    };
  }, [pathname]);

  return null;
}
