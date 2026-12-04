import Link from "next/link";
import { AnalyticsChart } from "@/components/admin/analytics-chart";
import { AnalyticsOptOut } from "@/components/admin/analytics-opt-out";
import { Heading, Panel } from "@/components/admin/dashboard";
import dashboard from "@/components/admin/dashboard.module.css";
import styles from "@/components/admin/analytics.module.css";
import { requireAdmin } from "@/lib/admin/auth";
import { adminPath } from "@/lib/admin/paths";
import { getAnalytics, periods, type AnalyticsRange, type Dimension } from "@/lib/analytics/repository";

const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 });
const names: Partial<Record<Dimension, Record<string, string>>> = {
  locale: { ru: "Русский", en: "Английский" },
  device: { mobile: "Телефоны", tablet: "Планшеты", desktop: "Компьютеры" },
  browser: { Chrome: "Google Chrome", Edge: "Microsoft Edge", Other: "Другие" },
  referrer: { "instagram.com": "Instagram", "facebook.com": "Facebook", "t.me": "Telegram" },
};
const countries = new Intl.DisplayNames("ru", { type: "region" });

function labelFor(key: Dimension, label: string | null) {
  if (!label) return "Прямые заходы";
  if (key === "country") return countries.of(label) ?? label;
  return names[key]?.[label] ?? label;
}

function comparison(current: number, previous: number) {
  if (previous === 0) return current > 0 ? "За прошлый период данных нет" : "Без изменений";
  const delta = Math.round(((current - previous) / previous) * 100);
  return delta ? `${delta > 0 ? "+" : ""}${delta}% к прошлому периоду` : "Без изменений";
}

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ range?: string | string[] }> }) {
  const client = await requireAdmin();
  const { range } = await searchParams;
  const selected: AnalyticsRange = range === "today" || range === "7d" || range === "90d" ? range : "30d";
  const report = await getAnalytics(client, selected);

  return <>
    <Heading title="Визиты" description="Статистика публичного сайта · Один визит с IP за 2 часа · UTC" />
    <nav className={styles.periods} aria-label="Период статистики">
      {Object.entries(periods).map(([key, label]) => (
        <Link key={key} href={`${adminPath("/visitors")}?range=${key}`} prefetch={false}
          className={key === selected ? dashboard.button : dashboard.secondary}
          aria-current={key === selected ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
    <Panel><AnalyticsOptOut /></Panel>
    {!report ? <Panel><p role="status">Не удалось загрузить статистику. Попробуйте позже.</p></Panel> : (() => {
      const current = report.overview;
      const previous = report.comparison;
      const ratio = (value: number, total: number) => total ? value / total : 0;
      const metrics = [
        ["Визиты", current.visitors, previous.visitors, ""],
        ["Просмотры", current.views, previous.views, ""],
        ["Страниц за визит", ratio(current.views, current.visitors), ratio(previous.views, previous.visitors), ""],
        ["С телефонов", current.measured_visits ? 100 * ratio(current.mobile_visits, current.measured_visits) : null,
          previous.measured_visits ? 100 * ratio(previous.mobile_visits, previous.measured_visits) : null, "%"],
      ] as const;

      return <>
        {current.measured_visits < current.visitors && <p>В итогах есть исторические визиты. Для них нет разбивки по началу визита.</p>}
        <dl className={styles.metrics}>
          {metrics.map(([label, total, before, suffix]) => <div key={label} className={dashboard.stat}>
            <dt>{label}</dt><dd><strong>{total === null ? "—" : `${number.format(total)}${suffix}`}</strong><small>{total === null || before === null ? "Нет данных для сравнения" : comparison(total, before)}</small></dd>
          </div>)}
        </dl>
        <Panel title="Визиты по дням">
          {current.views ? <AnalyticsChart days={report.daily} /> : <p>Данных пока нет</p>}
        </Panel>
        <div className={styles.breakdowns}>
          {report.sections.map(({ key, title, rows }) => <Panel key={key} title={`${title} · ${key === "path" || key === "locale" ? "просмотры" : "визиты"}`}>
            {rows.length ? <ul className={styles.breakdown}>
              {rows.map(({ label, total }) => <li key={label ?? "direct"}>
                <span>{labelFor(key, label)}</span><strong>{number.format(total)}</strong>
                <span className={styles.meter} aria-hidden="true"><span style={{ width: `${100 * total / rows[0].total}%` }} /></span>
              </li>)}
            </ul> : <p>{key === "country" ? "Нет данных: хостинг не передаёт страну" : "Данных пока нет"}</p>}
          </Panel>)}
        </div>
      </>;
    })()}
  </>;
}
