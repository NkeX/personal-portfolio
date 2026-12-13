import "server-only";
import { requireAdmin } from "@/lib/admin/auth";
import type { Database } from "@/lib/supabase/database.types";

export const periods = { today: "Сегодня", "7d": "7 дней", "30d": "30 дней", "90d": "90 дней" } as const;
export type AnalyticsRange = keyof typeof periods;
const lengths: Record<AnalyticsRange, number> = { today: 1, "7d": 7, "30d": 30, "90d": 90 };

export const dimensions = {
  path: "Популярные страницы", referrer: "Источники переходов", locale: "Языки",
  device: "Устройства", browser: "Браузеры", country: "Страны",
} as const;
export type Dimension = keyof typeof dimensions;
export type AnalyticsDay = Database["public"]["Functions"]["analytics_daily"]["Returns"][number];
type AdminClient = Awaited<ReturnType<typeof requireAdmin>>;

export function utcPeriod(range: AnalyticsRange, now = new Date()) {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const duration = lengths[range] * 86_400_000;
  const from = new Date(end - duration).toISOString();
  return {
    current: { p_from: from, p_to: new Date(end).toISOString() },
    previous: { p_from: new Date(end - 2 * duration).toISOString(), p_to: from },
  };
}

export async function getAnalytics(client: AdminClient, range: AnalyticsRange) {
  const { current, previous } = utcPeriod(range);
  const sections = Object.entries(dimensions) as [Dimension, string][];
  const [overview, comparison, daily, ...results] = await Promise.all([
    client.rpc("analytics_overview", current).single(),
    client.rpc("analytics_overview", previous).single(),
    client.rpc("analytics_daily", current),
    ...sections.map(([key]) => client.rpc("analytics_breakdown", {
      ...current, p_dimension: key, p_limit: key === "country" ? 250 : 10,
    })),
  ]);

  if (overview.error || comparison.error || daily.error || results.some((result) => result.error)) return null;

  return {
    overview: overview.data, comparison: comparison.data, daily: daily.data,
    sections: sections.map(([key, title], index) => ({ key, title, rows: results[index].data ?? [] })),
  };
}
