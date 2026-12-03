import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export function getSupabaseConfig() {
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

  return { url: endpoint.origin, key };
}

export const supabaseFetch: typeof fetch = (input, init) => {
  const deadline = AbortSignal.timeout(8000);
  const signal = init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline;
  return fetch(input, { ...init, signal, cache: "no-store", redirect: "error" });
};

export function createPublicSupabaseClient() {
  const { url, key } = getSupabaseConfig();

  return createClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: supabaseFetch },
  });
}
