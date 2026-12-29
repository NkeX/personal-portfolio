import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

function keyedHash(secret: string, value: string) {
  return createHmac("sha256", secret).update(value).digest("hex").slice(0, 16);
}

/** Devices change the second half of an IPv6 address on their own, so only the network half identifies them. */
function networkOf(ip: string) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::").map((part) => part ? part.split(":") : []);
  const groups = tail ? [...head, ...Array<string>(8 - head.length - tail.length).fill("0"), ...tail] : head;
  return groups.slice(0, 4).join(":");
}

/** The same browser on the same network gets the same value for one day. Neither can be read back from it. */
export function identifyVisitor(secret: string, day: string, ip: string, agent: string) {
  return keyedHash(secret, `analytics-visitor:${day}:${networkOf(ip)}:${agent}`);
}

/** Stays the same from day to day, so it is stored for the owner's networks only. */
export function identifyNetwork(secret: string, ip: string) {
  return keyedHash(secret, `analytics-network:${networkOf(ip)}`);
}

function normalizedIp(value: string) {
  if (isIP(value) === 4) return value;
  if (isIP(value) !== 6) return null;
  const host = URL.parse(`http://[${value}]`)?.hostname.slice(1, -1);
  const mapped = host?.match(/^::ffff:([a-f0-9]+):([a-f0-9]+)$/);
  if (!mapped) return host ?? null;
  const high = Number.parseInt(mapped[1], 16);
  const low = Number.parseInt(mapped[2], 16);
  return [high >> 8, high & 255, low >> 8, low & 255].join(".");
}

export function browserDetails(agent: string) {
  if (!agent || /bot|crawler|spider|slurp|headless|preview|lighthouse|uptime|facebookexternalhit|curl\/|wget\/|python-requests/i.test(agent)) return null;

  const appleTablet = /ipad|Macintosh.*Mobile/i.test(agent);
  const device = appleTablet || /tablet|kindle|silk/i.test(agent) || (/android/i.test(agent) && !/mobile/i.test(agent))
    ? "tablet" : /mobile|iphone|ipod|android/i.test(agent) ? "mobile" : "desktop";
  const browser = /\bInstagram\b/i.test(agent) ? "Instagram"
    : /\bFBAN\/|\bFBAV\/|\bFB_IAB\//i.test(agent) ? "Facebook"
    : /\bTelegram(?:\/|\b)/i.test(agent) ? "Telegram"
    : /\bSamsungBrowser\//i.test(agent) ? "Samsung Internet"
    : /\bOPR\/|\bOpera(?:\/| Mini| Mobi)/i.test(agent) ? "Opera"
    : /\b(?:Edge|Edg|EdgiOS|EdgA)\//i.test(agent) ? "Edge"
    : /firefox\/|fxios\//i.test(agent) ? "Firefox"
    : /chrome\/|crios\//i.test(agent) ? "Chrome"
    : /safari\//i.test(agent) ? "Safari" : "Other";
  const os = appleTablet || /iphone|ipod/i.test(agent) ? "iOS"
    : /android/i.test(agent) ? "Android" : /windows/i.test(agent) ? "Windows"
    : /macintosh|mac os/i.test(agent) ? "macOS" : /linux/i.test(agent) ? "Linux" : "Other";
  return { device, browser, os };
}

type RequestHeaders = Pick<Headers, "get">;
type NetlifyRuntime = { context?: { geo?: { country?: { code?: string } } } | null };

/** Netlify finds the country itself and offers it to the running function. */
function netlifyCountry(headers: RequestHeaders) {
  const { Netlify } = globalThis as { Netlify?: NetlifyRuntime };
  return Netlify ? Netlify.context?.geo?.country?.code ?? headers.get("x-country") : null;
}

export function visitorLocation(headers: RequestHeaders, local: boolean) {
  const ipHeader = process.env.ANALYTICS_IP_HEADER || (process.env.VERCEL ? "x-vercel-forwarded-for" : null);
  const candidate = ipHeader ? headers.get(ipHeader)?.split(",")[0].trim() : local ? "127.0.0.1" : null;
  const ip = candidate ? normalizedIp(candidate) : null;

  const countryHeader = process.env.ANALYTICS_COUNTRY_HEADER || (process.env.VERCEL ? "x-vercel-ip-country" : null);
  const value = ((countryHeader && headers.get(countryHeader)) || netlifyCountry(headers))?.toUpperCase();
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
