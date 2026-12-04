import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { cookies } from "next/headers";
import { adminPath } from "@/lib/admin/paths";
import type { Database } from "./database.types";
import { getSupabaseConfig, supabaseFetch } from "./public-client";

const cookieName = "nkex-admin-session";

export function hasAdminCookie(values: { name: string }[]) {
  return values.some(({ name }) => name === cookieName || name.startsWith(`${cookieName}.`));
}

export function createAdminSupabaseClient(cookieMethods: CookieMethodsServer) {
  const { url, key } = getSupabaseConfig();

  return createServerClient<Database>(url, key, {
    cookies: { ...cookieMethods, encode: "tokens-only" },
    cookieOptions: {
      name: cookieName,
      path: adminPath(),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
    global: { fetch: supabaseFetch },
  });
}

export async function createRequestAdminClient(writable: boolean) {
  const store = await cookies();

  return createAdminSupabaseClient({
    getAll: () => store.getAll(),
    setAll(changes) {
      if (!writable) return;
      for (const { name, value, options } of changes) store.set(name, value, options);
    },
  });
}
