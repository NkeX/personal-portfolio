"use client";

import { useEffect } from "react";

/** The browser reports its network itself: on Netlify a panel page does not see the visitor's address, /api/hit does. */
export function OwnerNetwork({ header, ticket }: { header: string; ticket: string }) {
  useEffect(() => {
    void fetch("/api/hit/owner", { method: "POST", headers: { [header]: ticket } }).catch(() => {});
  }, [header, ticket]);
  return null;
}
