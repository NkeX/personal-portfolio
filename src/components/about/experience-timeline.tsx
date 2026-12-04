import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import type { WorkExperience } from "@/types/about";
import { AboutIcon } from "./about-icon";
import { AboutText } from "./about-text";
import styles from "./about.module.css";

function Month({ date, lang }: { date: string; lang: Locale }) {
  const month = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" });
  return <time dateTime={date}>{month.format(new Date(date))}</time>;
}

function ExperienceItem({ item, lang, labels }: { item: WorkExperience; lang: Locale; labels: Dictionary }) {
  const link = item.company_url ? URL.parse(item.company_url) : null;
  const companyUrl = link && ["http:", "https:"].includes(link.protocol) && !link.username && !link.password
    ? link.href
    : null;
  const workType = item.work_type ? labels[item.work_type] : null;
  const location = item.location?.trim();
  const achievements = item.achievements.filter((achievement) => achievement.trim());
  const technologies = item.technologies.filter((technology) => technology.trim());

  return (
    <li className={styles.entry}>
      <article>
        <h3 className={`${styles.iconHeading} ${styles.position}`}>
          <AboutIcon name="user" />
          <span>{item.position}{item.company?.trim() && <> <span className={styles.company}>· {item.company}</span></>}</span>
        </h3>
        {(location || workType) && (
          <p className={`${styles.iconHeading} ${styles.location}`}>
            <AboutIcon name="globe" />
            <span>{[location, workType].filter(Boolean).join(" · ")}</span>
          </p>
        )}
        {(item.start_date || item.end_date || item.is_current) && (
          <p className={`${styles.iconHeading} ${styles.period}`}>
            <AboutIcon name="calendar" />
            <span>
              {item.start_date && <Month date={item.start_date} lang={lang} />}
              {item.start_date && (item.is_current || item.end_date) && " — "}
              {item.is_current ? labels.present : item.end_date && <Month date={item.end_date} lang={lang} />}
            </span>
          </p>
        )}
        <AboutText text={item.description} />
        {achievements.length > 0 && (
          <section className={styles.achievements}>
            <h4 className={styles.iconHeading}><AboutIcon name="achievements" />{labels.achievements}</h4>
            <ul>
              {achievements.map((achievement, index) => <li key={index}>{achievement}</li>)}
            </ul>
          </section>
        )}
        {technologies.length > 0 && (
          <ul className={styles.chips} aria-label={labels.usedTools}>
            {technologies.map((technology, index) => <li className={styles.chip} key={index}>{technology}</li>)}
          </ul>
        )}
        {companyUrl && (
          <p><a className={styles.companyLink} href={companyUrl}>
            {item.company?.trim() ? `${labels.companyWebsite}: ${item.company}` : `${labels.experienceLink}: ${item.position}`}
          </a></p>
        )}
      </article>
    </li>
  );
}

export function ExperienceTimeline({ entries, lang, labels }: { entries: WorkExperience[]; lang: Locale; labels: Dictionary }) {
  return (
    <section className={styles.experience} aria-labelledby="experience-title">
      <h2 className={`${styles.iconHeading} ${styles.sectionTitle} ${styles.experienceTitle}`} id="experience-title">
        <span className={styles.axis}><AboutIcon name="briefcase" /></span>
        {labels.experience}
      </h2>
      {entries.length === 0 ? (
        <p className={styles.empty}>{labels.noExperience}</p>
      ) : (
        <ol className={styles.timeline}>
          {entries.map((item) => <ExperienceItem key={item.id} item={item} lang={lang} labels={labels} />)}
        </ol>
      )}
    </section>
  );
}
