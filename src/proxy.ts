import { type NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale, localePath, publicRoute, type Locale } from "@/i18n/config";
import { siteOrigin } from "@/i18n/metadata";
import { getDictionary } from "@/i18n/dictionary";
import { negotiateLocale } from "@/i18n/negotiate";
import { ownDeviceCookie, ownDeviceOptions } from "@/lib/analytics/own-device";
import { adminGateHeader, getAdminConfig, signAdminGate } from "@/lib/admin/config";
import { createAdminSupabaseClient, hasAdminCookie } from "@/lib/supabase/admin-client";

async function missing(locale: Locale) {
  const { notFound: title } = await getDictionary(locale);
  return new NextResponse(`<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="color-scheme:dark;background:#09090a;color:#fff;font:1rem system-ui;padding:2rem"><main><h1>${title}</h1></main></body></html>`, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Content-Language": locale,
      "Cache-Control": "private, no-store", Vary: "Accept-Language, Cookie",
    },
  });
}

function adminResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Content-Language", "ru");
  return response;
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(adminGateHeader);
  const admin = getAdminConfig();

  if (admin && (path === admin.base || path.startsWith(`${admin.base}/`))) {
    requestHeaders.set(adminGateHeader, signAdminGate(admin.secret));
    // The matching beforeFiles rule performs the rewrite inside the same request.
    let response = NextResponse.next({ request: { headers: requestHeaders } });
    if (hasAdminCookie(request.cookies.getAll())) {
      try {
        const client = createAdminSupabaseClient({
          getAll: () => request.cookies.getAll(),
          setAll(changes, cacheHeaders) {
            for (const { name, value } of changes) request.cookies.set(name, value);
            requestHeaders.set("cookie", request.cookies.toString());
            response = NextResponse.next({ request: { headers: requestHeaders } });
            for (const { name, value, options } of changes) response.cookies.set(name, value, options);
            for (const [name, value] of Object.entries(cacheHeaders)) response.headers.set(name, value);
          },
        });
        await client.auth.getClaims();
      } catch {
        // The route verifies owner authorization independently.
      }
    }
    if (hasAdminCookie(request.cookies.getAll()) && !request.cookies.has(ownDeviceCookie)) {
      response.cookies.set(ownDeviceCookie, "1", ownDeviceOptions(process.env.NODE_ENV === "production"));
    }
    return adminResponse(response);
  }

  const prefix = path.split("/")[1];
  const negotiated = negotiateLocale(request.cookies.get("nkex-locale")?.value, request.headers.get("accept-language"));
  if (prefix === "admin") return missing(negotiated);

  if (["api", "_next", "project-media"].includes(prefix) || /\.[a-z0-9]+$/i.test(path)) {
    return searchPolicy(request, NextResponse.next({ request: { headers: requestHeaders } }));
  }
  if (isLocale(prefix)) {
    const localPath = path.slice(prefix.length + 1) || "/";
    if (!publicRoute(localPath)) return missing(prefix);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set("Content-Language", prefix);
    return searchPolicy(request, response);
  }
  if (publicRoute(path)) {
    const destination = request.nextUrl.clone();
    destination.pathname = localePath(negotiated, path);
    return NextResponse.redirect(destination, {
      status: 307, headers: { Vary: "Accept-Language, Cookie", "Cache-Control": "private, no-store" },
    });
  }
  return missing(/^[a-z]{2}(?:-[a-z]{2})?$/i.test(prefix) ? defaultLocale : negotiated);
}

function searchPolicy(request: NextRequest, response: NextResponse) {
  const canonical = siteOrigin();
  const host = request.headers.get("host")?.toLowerCase();
  if (!canonical || host !== new URL(canonical).host || request.nextUrl.pathname.startsWith("/api/")) {
    response.headers.set("X-Robots-Tag", "noindex");
  }
  return response;
}

// On Netlify a request that went through the proxy carries the address of an edge server, not of the visitor.
// The statistics need the real one, so /api/hit is reached directly.
export const config = { matcher: ["/((?!api/hit(?:/|$)).*)"] };
