import { defaultLocale, isLocale, publicRoute } from "@/i18n/config";

export const analyticsOptOutKey = "nkex-ignore";

export function analyticsPath(value: string) {
  const incoming = value.split(/[?#]/, 1)[0];
  if (!incoming.startsWith("/") || incoming.length > 201) return null;
  const clean = incoming.replace(/\/$/, "") || "/";
  const prefix = clean.split("/")[1];
  const locale = isLocale(prefix) ? prefix : defaultLocale;
  const path = isLocale(prefix) ? clean.slice(prefix.length + 1) || "/" : clean;
  if (path.length > 200 || !publicRoute(path) || path.endsWith("/") && path !== "/") return null;
  return { path, locale };
}
