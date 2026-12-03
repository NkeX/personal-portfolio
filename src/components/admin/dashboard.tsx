import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./dashboard.module.css";

export function Heading({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <header className={styles.heading}>
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    <div className={styles.actions}>{children}<Link href="/" className={styles.secondary}>Открыть сайт</Link></div>
  </header>;
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return <section className={styles.panel}>{title && <h2>{title}</h2>}{children}</section>;
}

export function Publication({ status }: { status: "draft" | "published" }) {
  return <span className={status === "published" ? styles.published : styles.draft}>
    {status === "published" ? "Опубликовано" : "Черновик"}
  </span>;
}

const dates = new Intl.DateTimeFormat("ru-RU", { dateStyle: "short", timeZone: "UTC" });
export function AdminDate({ value }: { value: string }) {
  return <time dateTime={value}>{dates.format(new Date(value))}</time>;
}
