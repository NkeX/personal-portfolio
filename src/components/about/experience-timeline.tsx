import type { WorkExperience } from "@/types/about";
import { AboutIcon } from "./about-icon";
import { AboutText } from "./about-text";
import styles from "./about.module.css";

const workTypes = {
  remote: "Удалённая работа",
  office: "Офис",
  hybrid: "Гибрид",
  freelance: "Фриланс",
  independent: "Самостоятельный проект",
  other: "Другой формат",
} satisfies Record<NonNullable<WorkExperience["work_type"]>, string>;

const month = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric", timeZone: "UTC" });

function Month({ date }: { date: string }) {
  return <time dateTime={date}>{month.format(new Date(date))}</time>;
}

function ExperienceItem({ item }: { item: WorkExperience }) {
  const link = item.company_url ? URL.parse(item.company_url) : null;
  const companyUrl = link && ["http:", "https:"].includes(link.protocol) && !link.username && !link.password
    ? link.href
    : null;
  const workType = item.work_type ? workTypes[item.work_type] : null;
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
        <p className={`${styles.iconHeading} ${styles.period}`}>
          <AboutIcon name="calendar" />
          <span>
            <Month date={item.start_date} />
            {item.is_current ? " — Настоящее время" : item.end_date && <>{" — "}<Month date={item.end_date} /></>}
          </span>
        </p>
        <AboutText text={item.description} />
        {achievements.length > 0 && (
          <section className={styles.achievements}>
            <h4 className={styles.iconHeading}><AboutIcon name="achievements" />Ключевые достижения</h4>
            <ul>
              {achievements.map((achievement, index) => <li key={index}>{achievement}</li>)}
            </ul>
          </section>
        )}
        {technologies.length > 0 && (
          <ul className={styles.chips} aria-label="Использованные технологии">
            {technologies.map((technology, index) => <li className={styles.chip} key={index}>{technology}</li>)}
          </ul>
        )}
        {companyUrl && (
          <p><a className={styles.companyLink} href={companyUrl}>
            {item.company?.trim() ? `Сайт компании или проекта «${item.company}»` : `Ссылка для записи «${item.position}»`}
          </a></p>
        )}
      </article>
    </li>
  );
}

export function ExperienceTimeline({ entries }: { entries: WorkExperience[] }) {
  return (
    <section className={styles.experience} aria-labelledby="experience-title">
      <h2 className={`${styles.iconHeading} ${styles.sectionTitle} ${styles.experienceTitle}`} id="experience-title">
        <AboutIcon name="briefcase" />
        Опыт работы
      </h2>
      {entries.length === 0 ? (
        <p className={styles.empty}>Записи об опыте работы пока не опубликованы.</p>
      ) : (
        <ol className={styles.timeline}>
          {entries.map((item) => <ExperienceItem key={item.id} item={item} />)}
        </ol>
      )}
    </section>
  );
}
