import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import type { WorkExperience } from "@/types/about";
import { AboutText } from "./about-text";
import styles from "./about.module.css";

function Month({ date, lang, opening }: { date: string; lang: Locale; opening?: boolean }) {
  const day = new Date(date);
  const month = new Intl.DateTimeFormat(lang, { month: "short", timeZone: "UTC" }).format(day);
  const text = `${month} ${day.getUTCFullYear()}`;
  return <time dateTime={date.slice(0, 7)}>{opening ? text.charAt(0).toLocaleUpperCase(lang) + text.slice(1) : text}</time>;
}

function Period({ item, lang, labels }: { item: WorkExperience; lang: Locale; labels: Dictionary }) {
  const { start_date: start, end_date: end, is_current: current } = item;
  const place = item.location?.trim() || (item.work_type && labels[item.work_type]);
  return (
    <div className={styles.period}>
      <p>
        {start && <Month date={start} lang={lang} opening />}
        {start && (current || end) && " — "}
        {current ? labels.present : end && <Month date={end} lang={lang} opening={!start} />}
      </p>
      {place && <p>{place}</p>}
    </div>
  );
}

const cyrillic = /\p{Script=Cyrillic}/u;

function ExperienceItem({ item, lang, labels }: { item: WorkExperience; lang: Locale; labels: Dictionary }) {
  const link = item.company_url ? URL.parse(item.company_url) : null;
  const companyUrl = link && ["http:", "https:"].includes(link.protocol) && !link.username && !link.password
    ? link.href
    : null;
  const company = item.company?.trim();
  // A company that has no translation yet stays in the small line instead of the heading.
  const leading = company && (lang === "ru" || !cyrillic.test(company));
  const [title, note] = leading ? [company, item.position] : [item.position, company];
  const achievements = item.achievements.filter((achievement) => achievement.trim());
  const technologies = item.technologies.filter((technology) => technology.trim());

  return (
    <li className={styles.row}>
      <Period item={item} lang={lang} labels={labels} />
      <article className={styles.job}>
        <h3>
          {companyUrl ? (
            <a href={companyUrl} target="_blank" rel="noopener noreferrer">
              {title}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M5 4h15v15" /></svg>
            </a>
          ) : title}
        </h3>
        {note && <p className={styles.position}>{note}</p>}
        <AboutText text={item.description} />
        {technologies.length > 0 && <p className={styles.tools}>{technologies.join(", ")}</p>}
        {achievements.length > 0 && (
          <details className={styles.achievements}>
            <summary>
              {labels.achievements}
              <svg viewBox="0 0 16 10" aria-hidden="true"><path d="m2 2 6 6 6-6" /></svg>
            </summary>
            <ul>
              {achievements.map((achievement, index) => <li key={index}>{achievement}</li>)}
            </ul>
          </details>
        )}
      </article>
    </li>
  );
}

export function ExperienceTimeline({ entries, lang, labels }: { entries: WorkExperience[]; lang: Locale; labels: Dictionary }) {
  return (
    <section className={styles.section} aria-labelledby="experience-title">
      <h2 id="experience-title">{labels.experience}</h2>
      {entries.length === 0 ? <p>{labels.noExperience}</p> : (
        <ol className={styles.timeline}>
          {entries.map((item) => <ExperienceItem key={item.id} item={item} lang={lang} labels={labels} />)}
        </ol>
      )}
    </section>
  );
}
