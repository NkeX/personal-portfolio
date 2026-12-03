import { type NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient, hasAdminCookie } from "@/lib/supabase/admin-client";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (hasAdminCookie(request.cookies.getAll())) {
    try {
      const client = createAdminSupabaseClient({
        getAll: () => request.cookies.getAll(),
        setAll(changes, cacheHeaders) {
          for (const { name, value } of changes) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of changes) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(cacheHeaders)) response.headers.set(name, value);
        },
      });

      await client.auth.getClaims();
    } catch {
      // The protected route verifies the session independently and denies access on failure.
    }
  }

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
