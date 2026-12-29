import { localDay } from "@/lib/analytics/days";
import { type AnalyticsReport as Report, type AnalyticsVisit, type Dimension } from "@/lib/analytics/repository";
import { projectName } from "@/lib/projects/name";
import { AnalyticsChart } from "./analytics-chart";
import { Panel } from "./dashboard";
import styles from "./analytics.module.css";

const names: Partial<Record<Dimension, Record<string, string>>> = {
  locale: { ru: "Русский", en: "Английский" },
  device: { mobile: "Телефон", tablet: "Планшет", desktop: "Компьютер" },
  browser: { Other: "Другой браузер" },
  os: { Other: "Другая система" },
  referrer: { "instagram.com": "Instagram", "facebook.com": "Facebook", "t.me": "Telegram" },
};
const pages: Record<string, string> = { "/": "Главная", "/works": "Работы", "/about": "Обо мне" };
const countries = new Intl.DisplayNames("ru", { type: "region" });
const shown = 8;
const number = new Intl.NumberFormat("ru", { maximumFractionDigits: 1 });
const time = new Intl.DateTimeFormat("ru", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Tallinn" });
const day = new Intl.DateTimeFormat("ru", { day: "numeric", month: "short", timeZone: "Europe/Tallinn" });

function duration(seconds: number) {
  const total = Math.round(seconds);
  if (total < 60) return `${total}\u00a0с`;
  const minutes = Math.floor(total / 60);
  return minutes < 60 ? `${minutes}\u00a0мин ${total % 60}\u00a0с` : `${Math.floor(minutes / 60)}\u00a0ч ${minutes % 60}\u00a0мин`;
}

/** Social apps open links through hosts of their own, such as l.instagram.com. */
function sourceName(host: string | null) {
  if (!host) return "Прямой заход";
  const known = Object.entries(names.referrer!).find(([domain]) => host === domain || host.endsWith(`.${domain}`));
  return known?.[1] ?? host.replace(/^www\./, "");
}

function labelFor(key: Dimension, label: string | null, titles: Record<string, string>) {
  if (key === "referrer") return sourceName(label);
  if (label === null) return "Неизвестно";
  if (key === "path" || key === "entry") return pages[label] ?? projectName(titles[label.slice("/works/".length)] ?? label);
  if (key === "country") return countries.of(label) ?? label;
  return names[key]?.[label] ?? label;
}

function Visit({ visit, titles, today }: { visit: AnalyticsVisit; titles: Record<string, string>; today: string }) {
  const start = new Date(visit.started_at);
  return <li className={styles.visit}>
    <time dateTime={visit.started_at}><strong>{time.format(start)}</strong>{localDay(start.getTime()) === today ? "сегодня" : day.format(start)}</time>
    <div>
      <ol className={styles.route}>{visit.paths.map((path, index) => <li key={index}>{labelFor("path", path, titles)}</li>)}</ol>
      <p>{[
        visit.country && labelFor("country", visit.country, titles), sourceName(visit.referrer_host),
        labelFor("device", visit.device, titles), labelFor("os", visit.os, titles), labelFor("browser", visit.browser, titles),
      ].filter(Boolean).join(" · ")}</p>
    </div>
    <span>{visit.paths.length > 1 ? duration(visit.seconds) : "1 страница"}</span>
  </li>;
}

export function AnalyticsReport({ report }: { report: Report }) {
  const { totals, before, titles } = report;
  const share = (part: number, whole: number) => whole ? Math.round(part / whole * 100) : 0;
  const perVisit = (value: typeof totals) => value.visits ? value.views / value.visits : 0;
  const today = report.today;
  const list = (visits: AnalyticsVisit[]) => <ol>{visits.map((visit) => <Visit key={visit.id} visit={visit} titles={titles} today={today} />)}</ol>;
  const details = [
    { label: "Страниц за визит", value: totals.visits ? number.format(perVisit(totals)) : "—", note: before.visits ? `было ${number.format(perVisit(before))}` : "раньше не было" },
    { label: "Время на сайте", value: totals.average_seconds === null ? "—" : duration(totals.average_seconds), note: before.average_seconds === null ? "раньше не было" : `было ${duration(before.average_seconds)}` },
    { label: "Ушли сразу", value: totals.visits ? `${share(totals.single_page_visits, totals.visits)}%` : "—", note: before.visits ? `было ${share(before.single_page_visits, before.visits)}%` : "раньше не было" },
  ];

  return <>
    <AnalyticsChart totals={totals} before={before} slots={report.timeline} hourly={report.hourly} details={details} />
    <Panel title="Последние визиты">
      {report.visits.length ? list(report.visits.slice(0, shown)) : <p className={styles.empty}>За этот период визитов не было.</p>}
      {report.visits.length > shown && <details className={styles.more}>
        <summary>Показать ещё {report.visits.length - shown}</summary>
        {list(report.visits.slice(shown))}
      </details>}
    </Panel>
    <div className={styles.breakdowns}>
      {report.sections.map(({ key, title, rows }) => {
        const known = rows.reduce((sum, row) => sum + row.total, 0);
        const whole = key === "path" ? totals.views : key === "country" ? known : totals.visits;
        return <Panel key={key} title={title}>
          <p className={styles.unit}>{key === "path" ? "просмотры" : "визиты"}</p>
          {rows.length ? <ul className={styles.breakdown}>
            {rows.map(({ label, total }) => <li key={label ?? "none"}>
              <span>{labelFor(key, label, titles)}</span><span><strong>{number.format(total)}</strong> {share(total, whole)}%</span>
              <span className={styles.meter} aria-hidden="true"><span style={{ width: `${share(total, whole)}%` }} /></span>
            </li>)}
          </ul> : <p className={styles.empty}>Данных пока нет</p>}
          {key === "country" && known > 0 && known < totals.visits && <p className={styles.unit}>Страна известна для {number.format(known)} из {number.format(totals.visits)}</p>}
        </Panel>;
      })}
    </div>
  </>;
}

