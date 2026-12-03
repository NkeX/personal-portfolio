import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error("Missing or invalid public Supabase configuration");
  }

  const endpoint = URL.parse(url);
  const local = endpoint && ["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname);
  if (!endpoint || (endpoint.protocol !== "https:" && !(local && endpoint.protocol === "http:"))
    || endpoint.username || endpoint.password || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) {
    throw new Error("Invalid Supabase endpoint");
  }

  return createClient<Database>(endpoint.origin, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => {
        const deadline = AbortSignal.timeout(8000);
        const signal = init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline;
        return fetch(input, { ...init, signal, cache: "no-store", redirect: "error" });
      },
    },
  });
}
