import type { NextRequest } from "next/server";
import { z } from "zod";
import { localDay, shiftDay } from "@/lib/analytics/days";
import { analyticsSecret, recordPageView } from "@/lib/analytics/ingestion";
import { ownDeviceCookie } from "@/lib/analytics/own-device";
import { analyticsPath } from "@/lib/analytics/paths";
import { browserDetails, identifyNetwork, identifyVisitor, referrerHost, visitorLocation } from "@/lib/analytics/visitor";

export const runtime = "nodejs";

const payloadSchema = z.object({ eventId: z.uuidv4(), path: z.string().max(512), referrer: z.string().max(1024).default("") }).strict();
const maxBytes = 1024;
const minute = 60_000;
const maxBuckets = 10_000;
const buckets = new Map<string, { started: number; count: number }>();
let lastCleanup = 0;

function allowHit(hash: string, now: number) {
  if (now - lastCleanup >= minute) {
    for (const [key, bucket] of buckets) if (now - bucket.started >= minute) buckets.delete(key);
    lastCleanup = now;
  }
  const bucket = buckets.get(hash);
  if (bucket && now - bucket.started < minute) return bucket.count < 60 && ++bucket.count <= 60;
  if (!bucket && buckets.size >= maxBuckets) return false;
  buckets.set(hash, { started: now, count: 1 });
  return true;
}

async function parseBody(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (length + chunk.value.length > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      bytes.set(chunk.value, length);
      length += chunk.value.length;
    }
  } finally {
    reader.releaseLock();
  }
  const parsed = payloadSchema.safeParse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length))));
  return parsed.success ? parsed.data : null;
}

export async function POST(request: NextRequest) {
  const reply = new Response(null, { status: 204, headers: { "X-Robots-Tag": "noindex" } });
  try {
    const secret = analyticsSecret();
    const ownDevice = request.cookies.get(ownDeviceCookie)?.value;
    const originHeader = request.headers.get("origin");
    const origin = originHeader && URL.parse(originHeader);
    const fetchSite = request.headers.get("sec-fetch-site");
    if (!secret || ownDevice === "1" || !origin || origin.origin !== originHeader
      || !["https:", "http:"].includes(origin.protocol) || origin.host !== request.headers.get("host")?.toLowerCase()
      || (fetchSite && fetchSite !== "same-origin") || process.env.VERCEL_ENV === "preview"
      || request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") return reply;

    const local = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    const allowedOrigins = (process.env.ANALYTICS_ORIGINS || process.env.NEXT_PUBLIC_SITE_URL || "")
      .split(",").map((value) => URL.parse(value.trim())?.origin);
    if (local ? process.env.ANALYTICS_ALLOW_LOCAL !== "1" : !allowedOrigins.includes(origin.origin)) return reply;

    const agent = request.headers.get("user-agent") ?? "";
    const browser = browserDetails(agent);
    const { ip, country } = visitorLocation(request.headers, local);
    if (!browser || !ip) return reply;

    const payload = await parseBody(request);
    const route = payload && analyticsPath(payload.path);
    if (!payload || !route) return reply;

    const now = Date.now();
    const today = localDay(now);
    const hash = identifyVisitor(secret, today, ip, agent);
    const previousHash = identifyVisitor(secret, shiftDay(today, -1), ip, agent);
    if (!allowHit(hash, now)) return reply;

    await recordPageView([
      payload.eventId, route.path, route.locale, referrerHost(payload.referrer, origin), country,
      browser.device, browser.browser, browser.os, hash, previousHash,
      ownDevice === "0" ? null : identifyNetwork(secret, ip),
    ]);
  } catch {
    // Invalid requests and unavailable telemetry must not affect the public site.
  }
  return reply;
}
