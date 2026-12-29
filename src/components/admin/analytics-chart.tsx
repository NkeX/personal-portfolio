import type { AnalyticsDay } from "@/lib/analytics/repository";
import styles from "./analytics.module.css";

const format = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });
const shortDate = (date: string) => format.format(new Date(date));

export function AnalyticsChart({ days }: { days: AnalyticsDay[] }) {
  const max = Math.max(1, ...days.map(({ visits }) => visits));
  const step = 596 / Math.max(1, days.length);
  const width = Math.min(42, step * 0.72);
  const ticks = [...new Set([0, Math.floor(max / 2), max])];
  const labels = [...new Set([0, Math.floor((days.length - 1) / 2), days.length - 1])];

  return <>
    <svg className={styles.chart} viewBox="0 0 640 190" aria-hidden="true">
      {ticks.map((tick) => {
        const y = 160 - tick / max * 138;
        return <g key={tick}><text x="30" y={y + 4} textAnchor="end">{tick}</text><path d={`M36 ${y}H632`} /></g>;
      })}
      {days.map(({ day, visits }, index) => {
        const height = visits / max * 138;
        return <rect key={day} x={36 + step * (index + 0.5) - width / 2} y={160 - height}
          width={width} height={height} rx="2"><title>{`${shortDate(day)}: ${visits}`}</title></rect>;
      })}
      {labels.map((index) => days[index] && (
        <text key={index} x={Math.max(52, Math.min(609, 36 + step * (index + 0.5)))} y="181" textAnchor="middle">
          {shortDate(days[index].day)}
        </text>
      ))}
    </svg>
    <table className={styles.screenReaderTable}>
      <caption>Посещения по дням, время Таллина</caption>
      <thead><tr><th scope="col">Дата</th><th scope="col">Посетители</th><th scope="col">Визиты</th><th scope="col">Просмотры</th></tr></thead>
      <tbody>{days.map(({ day, visitors, visits, views }) => <tr key={day}>
        <th scope="row"><time dateTime={day}>{shortDate(day)}</time></th><td>{visitors}</td><td>{visits}</td><td>{views}</td>
      </tr>)}</tbody>
    </table>
  </>;
}
