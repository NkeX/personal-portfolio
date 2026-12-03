import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Heading, Panel } from "@/components/admin/dashboard";
import { WorksTable } from "@/components/admin/works-table";
import styles from "@/components/admin/dashboard.module.css";

export default async function Dashboard() {
  const client = await requireAdmin();
  const [all, live, drafts, skills, experience, recent] = await Promise.all([
    client.from("projects").select("id", { count: "exact", head: true }),
    client.from("projects").select("id", { count: "exact", head: true }).eq("status", "published"),
    client.from("projects").select("id", { count: "exact", head: true }).eq("status", "draft"),
    client.from("about_skills").select("id", { count: "exact", head: true }),
    client.from("work_experience").select("id", { count: "exact", head: true }),
    client.from("projects").select("id,title,category,status,created_at,updated_at,cover_image")
      .order("updated_at", { ascending: false }).limit(5),
  ]);
  if ([all, live, drafts, skills, experience].some((item) => item.error || item.count === null) || recent.error) {
    throw new Error("Unable to read dashboard");
  }
  const numbers = [
    ["Всего работ", all.count], ["Опубликовано", live.count], ["Черновики", drafts.count],
    ["Технологии", skills.count], ["Записи опыта", experience.count],
  ] as const;

  return <>
    <Heading title="Обзор" description="Управление содержимым портфолио">
      <Link href="/admin/works/new" className={styles.button}>Добавить работу</Link>
    </Heading>
    <dl className={styles.grid}>
      {numbers.map(([label, total]) => <div key={label} className={styles.stat}><dt><small>{label}</small></dt><dd><strong>{total}</strong></dd></div>)}
    </dl>
    <Panel title="Последние работы"><WorksTable projects={recent.data} compact /></Panel>
    <Panel title="Быстрые действия">
      <div className={styles.chips}>
        <Link href="/admin/works/new" className={styles.button}>Добавить работу</Link>
        <Link href="/admin/about" className={styles.button}>Редактировать описание</Link>
        <Link href="/admin/skills#skill-editor" className={styles.button}>Добавить технологию</Link>
        <Link href="/admin/experience#experience-editor" className={styles.button}>Добавить опыт</Link>
        <Link href="/" className={styles.secondary}>Открыть публичный сайт</Link>
      </div>
    </Panel>
  </>;
}
