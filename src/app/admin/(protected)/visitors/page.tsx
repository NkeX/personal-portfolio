import { cookies } from "next/headers";
import Link from "next/link";
import { AnalyticsOptOut } from "@/components/admin/analytics-opt-out";
import { AnalyticsReport } from "@/components/admin/analytics-report";
import { Heading, Panel } from "@/components/admin/dashboard";
import dashboard from "@/components/admin/dashboard.module.css";
import styles from "@/components/admin/analytics.module.css";
import { requireAdmin } from "@/lib/admin/auth";
import { adminPath } from "@/lib/admin/paths";
import { ownDeviceCookie } from "@/lib/analytics/own-device";
import { getAnalytics, periods, type AnalyticsRange } from "@/lib/analytics/repository";

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ range?: string | string[] }> }) {
  const client = await requireAdmin();
  const [{ range }, store] = await Promise.all([searchParams, cookies()]);
  const selected: AnalyticsRange = range === "today" || range === "7d" || range === "90d" ? range : "30d";
  const report = await getAnalytics(client, selected);

  return <>
    <Heading title="Визиты" description={`Время Таллина. «Было» — ${selected === "today" ? "весь вчерашний день" : `предыдущие ${periods[selected]}`}.`} />
    <div className={styles.toolbar}>
      <nav className={styles.periods} aria-label="Период статистики">
        {Object.entries(periods).map(([key, label]) => (
          <Link key={key} href={`${adminPath("/visitors")}?range=${key}`} prefetch={false}
            className={key === selected ? dashboard.button : dashboard.secondary}
            aria-current={key === selected ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      {report && <p className={styles.online} data-active={report.online > 0 || undefined}>Сейчас на сайте: <strong>{report.online}</strong></p>}
    </div>
    {report ? <AnalyticsReport report={report} />
      : <Panel><p role="status">Не удалось загрузить статистику. Попробуйте позже.</p></Panel>}
    <Panel title="Как считается">
      <AnalyticsOptOut ignored={store.get(ownDeviceCookie)?.value !== "0"} />
      <p className={styles.method}>Посетитель — это браузер в одной сети за один день, на следующий день он считается заново. Визит заканчивается после 30 минут без просмотров. Время на сайте считается от первой до последней открытой страницы, поэтому у визитов с одной страницей его нет. «Ушли сразу» — доля визитов, в которых открыли только одну страницу. Боты и посетители, запретившие отслеживание, не учитываются. До 29 декабря 2026 года посетителей различали только по IP, поэтому старые числа менее точны.</p>
    </Panel>
  </>;
}
