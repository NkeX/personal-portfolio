import "server-only";
import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";

export function identifyVisitor(secret: string, day: string, ip: string, agent: string) {
  const salt = createHmac("sha256", secret).update(day).digest();
  return createHash("sha256").update(salt).update(ip).update("\0").update(agent).digest("hex").slice(0, 16);
}

export function browserDetails(agent: string) {
  if (!agent || /bot|crawler|spider|slurp|headless|preview|lighthouse|uptime|facebookexternalhit|curl\/|wget\/|python-requests/i.test(agent)) return null;

  const appleTablet = /ipad|Macintosh.*Mobile/i.test(agent);
  const device = appleTablet || /tablet|kindle|silk/i.test(agent) || (/android/i.test(agent) && !/mobile/i.test(agent))
    ? "tablet" : /mobile|iphone|ipod|android/i.test(agent) ? "mobile" : "desktop";
  const browser = /edge?\/|edgios\/|edga\//i.test(agent) ? "Edge"
    : /firefox\/|fxios\//i.test(agent) ? "Firefox"
    : /chrome\/|crios\//i.test(agent) ? "Chrome"
    : /safari\//i.test(agent) ? "Safari" : "Other";
  const os = appleTablet || /iphone|ipod/i.test(agent) ? "iOS"
    : /android/i.test(agent) ? "Android" : /windows/i.test(agent) ? "Windows"
    : /macintosh|mac os/i.test(agent) ? "macOS" : /linux/i.test(agent) ? "Linux" : "Other";
  return { device, browser, os };
}

export function visitorLocation(request: Request, local: boolean) {
  const ipHeader = process.env.ANALYTICS_IP_HEADER || (process.env.VERCEL ? "x-vercel-forwarded-for" : null);
  const candidate = ipHeader ? request.headers.get(ipHeader)?.split(",")[0].trim() : local ? "127.0.0.1" : null;
  const ip = candidate && isIP(candidate) ? candidate : null;

  const countryHeader = process.env.ANALYTICS_COUNTRY_HEADER || (process.env.VERCEL ? "x-vercel-ip-country" : null);
  const value = countryHeader ? request.headers.get(countryHeader)?.toUpperCase() : null;
  const country = value && /^[A-Z]{2}$/.test(value) && value !== "XX" && value !== "ZZ" ? value : null;
  return { ip, country };
}

export function referrerHost(referrer: string, origin: URL) {
  const source = URL.parse(referrer);
  if (!source || !["http:", "https:"].includes(source.protocol)) return null;
  const host = source.hostname.replace(/\.$/, "");
  return host && host.replace(/^www\./, "") !== origin.hostname.replace(/^www\./, "")
    && host.length <= 253 && /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host)
    && !isIP(host) ? host : null;
}
