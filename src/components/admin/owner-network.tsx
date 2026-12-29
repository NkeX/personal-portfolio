"use client";

import { useEffect } from "react";

/** The browser reports its network itself: only /api/hit sees the visitor's address, see the matcher in proxy.ts. */
export function OwnerNetwork({ header, ticket }: { header: string; ticket: string }) {
  useEffect(() => {
    void fetch("/api/hit/owner", { method: "POST", headers: { [header]: ticket } }).catch(() => {});
  }, [header, ticket]);
  return null;
}
