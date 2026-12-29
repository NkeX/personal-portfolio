"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import type { AnalyticsSlot, AnalyticsTotals } from "@/lib/analytics/repository";
import dashboard from "./dashboard.module.css";
import styles from "./analytics.module.css";

const metrics = { visitors: "Посетители", visits: "Визиты", views: "Просмотры" } as const;
type Metric = keyof typeof metrics;
const metricNames = Object.keys(metrics) as Metric[];

const number = new Intl.NumberFormat("ru");
const date = new Intl.DateTimeFormat("ru", { day: "numeric", month: "short", timeZone: "UTC" });
const shortWeekday = new Intl.DateTimeFormat("ru", { weekday: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("ru", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function change(current: number, previous: number) {
  if (previous === current) return "как раньше";
  if (previous === 0) return "раньше не было";
  const percent = Math.round((current - previous) / previous * 100);
  const was = `было ${number.format(previous)}`;
  return Math.abs(percent) < 1000 ? `${percent > 0 ? "+" : "−"}${Math.abs(percent)}% · ${was}` : was;
}

/** Round steps of whole visits, four at most. */
function axis(max: number) {
  const rough = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.ceil([1, 2, 5, 10].find((size) => size * power >= rough)! * power);
  const count = Math.max(1, Math.ceil(max / step));
  return { top: step * count, ticks: Array.from({ length: count + 1 }, (_, index) => index * step) };
}

export function AnalyticsChart({ totals, before, slots, hourly, details }: {
  totals: AnalyticsTotals;
  before: AnalyticsTotals;
  slots: AnalyticsSlot[];
  hourly: boolean;
  details: { label: string; value: string; note: string }[];
}) {
  const [metric, setMetric] = useState<Metric>("visits");
  const [active, setActive] = useState<number | null>(null);
  const { top, ticks } = axis(Math.max(...slots.map((slot) => slot[metric])));
  const every = Math.ceil(slots.length / 8);
  const everyDay = every === 1;
  const labelOf = (slot: string) => hourly ? slot.slice(11)
    : everyDay ? `${shortWeekday.format(new Date(`${slot}Z`))} ${Number(slot.slice(8, 10))}` : date.format(new Date(`${slot}Z`));
  const fullLabelOf = (slot: string) => hourly ? `${slot.slice(11, 13)}:00–${slot.slice(11, 13)}:59` : weekday.format(new Date(`${slot}Z`));
  const current = active === null ? null : slots[active];

  function move(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") setActive(null);
    if (!step) return;
    event.preventDefault();
    setActive((index) => index === null ? (step > 0 ? 0 : slots.length - 1) : Math.min(slots.length - 1, Math.max(0, index + step)));
  }

  return <>
    <div className={styles.metrics}>
      {metricNames.map((name) => <button key={name} type="button" className={`${dashboard.stat} ${styles.metric}`}
        aria-pressed={name === metric} onClick={() => setMetric(name)}>
        <span>{metrics[name]}</span><strong>{number.format(totals[name])}</strong><small>{change(totals[name], before[name])}</small>
      </button>)}
      {details.map(({ label, value, note }) => <div key={label} className={`${dashboard.stat} ${styles.metric}`}>
        <span>{label}</span><strong>{value}</strong><small>{note}</small>
      </div>)}
    </div>

    <section className={dashboard.panel}>
      <h2>{metrics[metric]} {hourly ? "по часам" : "по дням"}</h2>
      <div className={styles.chart} role="group" tabIndex={0} aria-label={`${metrics[metric]}: стрелки влево и вправо показывают значения`}
        onKeyDown={move} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)}>
        <div className={styles.grid} aria-hidden="true">
          {ticks.map((tick) => <span key={tick} style={{ bottom: `${tick / top * 100}%` }}>{number.format(tick)}</span>)}
        </div>
        <div className={styles.columns} aria-hidden="true">
          {slots.map((slot, index) => <div key={slot.slot} className={styles.slot} data-active={index === active || undefined} onPointerEnter={() => setActive(index)}>
            <span className={styles.column} style={{ height: `${slot[metric] / top * 100}%` }}>
              {everyDay && slot[metric] > 0 && <span>{number.format(slot[metric])}</span>}
            </span>
            {index % every === 0 && <span className={styles.label} data-extra={(!everyDay && index % (2 * every) !== 0) || undefined}>{labelOf(slot.slot)}</span>}
          </div>)}
        </div>
        {current && active !== null && <div className={styles.tooltip} role="status" style={{ "--at": (active + 0.5) / slots.length } as CSSProperties}>
          <p>{fullLabelOf(current.slot)}</p>
          <dl>
            {metricNames.map((name) => <div key={name}><dt>{metrics[name]}</dt><dd>{number.format(current[name])}</dd></div>)}
          </dl>
        </div>}
      </div>
      <div className={styles.screenReaderTable}><table>
        <caption>Посещения {hourly ? "по часам" : "по дням"}, время Таллина</caption>
        <thead><tr><th scope="col">{hourly ? "Час" : "День"}</th>{metricNames.map((name) => <th key={name} scope="col">{metrics[name]}</th>)}</tr></thead>
        <tbody>{slots.map((slot) => <tr key={slot.slot}><th scope="row">{fullLabelOf(slot.slot)}</th>{metricNames.map((name) => <td key={name}>{slot[name]}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
  </>;
}
