import "server-only";
import { requireAdmin } from "@/lib/admin/auth";
import type { Database } from "@/lib/supabase/database.types";
import { dayStart, localDay, shiftDay } from "./days";

export const periods = { today: "Сегодня", "7d": "7 дней", "30d": "30 дней", "90d": "90 дней" } as const;
export type AnalyticsRange = keyof typeof periods;
const lengths: Record<AnalyticsRange, number> = { today: 1, "7d": 7, "30d": 30, "90d": 90 };

export const dimensions = {
  path: "Страницы", entry: "С чего начинают", referrer: "Откуда приходят", country: "Страны",
  device: "Устройства", os: "Системы", browser: "Браузеры", locale: "Языки",
} as const;
export type Dimension = keyof typeof dimensions;
type Reports = Database["public"]["Functions"];
export type AnalyticsTotals = Reports["analytics_overview"]["Returns"][number];
export type AnalyticsSlot = Reports["analytics_timeline"]["Returns"][number];
export type AnalyticsVisit = Reports["analytics_visits"]["Returns"][number];
export type AnalyticsReport = NonNullable<Awaited<ReturnType<typeof getAnalytics>>>;
type AdminClient = Awaited<ReturnType<typeof requireAdmin>>;

export function reportPeriod(range: AnalyticsRange, now = Date.now()) {
  const end = shiftDay(localDay(now), 1);
  const at = (days: number) => dayStart(shiftDay(end, -days)).toISOString();
  const length = lengths[range];
  return {
    current: { p_from: at(length), p_to: at(0) },
    previous: { p_from: at(2 * length), p_to: at(length) },
  };
}

export async function getAnalytics(client: AdminClient, range: AnalyticsRange) {
  const now = Date.now();
  const { current, previous } = reportPeriod(range, now);
  const hourly = range === "today";
  const keys = Object.keys(dimensions) as Dimension[];
  const [totals, before, timeline, visits, projects, online, ...sections] = await Promise.all([
    client.rpc("analytics_overview", current).single(),
    client.rpc("analytics_overview", previous).single(),
    client.rpc("analytics_timeline", { ...current, p_hourly: hourly }),
    client.rpc("analytics_visits", { ...current, p_limit: 20 }),
    client.from("projects").select("slug,title"),
    client.from("page_views").select("visitor_hash").gte("occurred_at", new Date(now - 5 * 60_000).toISOString()),
    ...keys.map((key) => client.rpc("analytics_breakdown", { ...current, p_dimension: key, p_limit: 10 })),
  ]);

  if (totals.error || before.error || timeline.error || visits.error || projects.error || online.error
    || sections.some((section) => section.error)) return null;

  return {
    totals: totals.data, before: before.data,
    timeline: timeline.data, hourly,
    visits: visits.data, today: localDay(now),
    titles: Object.fromEntries(projects.data.map(({ slug, title }) => [slug, title])),
    online: new Set(online.data.map((view) => view.visitor_hash)).size,
    sections: keys.map((key, index) => ({ key, title: dimensions[key], rows: sections[index].data ?? [] })),
  };
}
