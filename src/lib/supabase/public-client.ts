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

function limited(init?: RequestInit): RequestInit {
  const deadline = AbortSignal.timeout(8000);
  const signal = init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline;
  return { ...init, signal, redirect: "error" };
}

export const supabaseFetch: typeof fetch = (input, init) => fetch(input, { ...limited(init), cache: "no-store" });

// Leaves caching to the page, so published content can be prerendered and revalidated.
const pageFetch: typeof fetch = (input, init) => fetch(input, limited(init));

export function createPublicSupabaseClient({ prerender = false } = {}) {
  const { url, key } = getSupabaseConfig();

  return createClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: prerender ? pageFetch : supabaseFetch },
  });
}
