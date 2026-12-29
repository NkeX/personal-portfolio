import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { adminPath } from "@/lib/admin/paths";
import { reportPeriod } from "@/lib/analytics/repository";
import { Heading, Panel } from "@/components/admin/dashboard";
import { WorksTable } from "@/components/admin/works-table";
import styles from "@/components/admin/dashboard.module.css";

export default async function Dashboard() {
  const client = await requireAdmin();
  const [all, live, drafts, skills, experience, recent, visitors] = await Promise.all([
    client.from("projects").select("id", { count: "exact", head: true }),
    client.from("projects").select("id", { count: "exact", head: true }).eq("status", "published"),
    client.from("projects").select("id", { count: "exact", head: true }).eq("status", "draft"),
    client.from("about_skills").select("id", { count: "exact", head: true }),
    client.from("work_experience").select("id", { count: "exact", head: true }),
    client.from("projects").select("id,title,category,status,is_featured,created_at,updated_at,cover_image")
      .order("updated_at", { ascending: false }).limit(5),
    client.rpc("analytics_overview", reportPeriod("7d").current).single(),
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
      <Link href={adminPath("/works/new")} className={styles.button}>Добавить работу</Link>
    </Heading>
    <dl className={styles.grid}>
      {numbers.map(([label, total]) => <div key={label} className={styles.stat}><dt><small>{label}</small></dt><dd><strong>{total}</strong></dd></div>)}
    </dl>
    <Panel title="Визиты за 7 дней">
      <p>{visitors.error ? "Статистика недоступна" : new Intl.NumberFormat("ru").format(visitors.data.visits)}</p>
      <Link href={`${adminPath("/visitors")}?range=7d`} className={styles.textLink}>Открыть статистику посещений</Link>
    </Panel>
    <Panel title="Последние работы"><WorksTable projects={recent.data} compact /></Panel>
    <Panel title="Быстрые действия">
      <div className={styles.chips}>
        <Link href={adminPath("/works/new")} className={styles.button}>Добавить работу</Link>
        <Link href={adminPath("/about")} className={styles.button}>Редактировать описание</Link>
        <Link href={adminPath("/skills#skill-editor")} className={styles.button}>Добавить технологию</Link>
        <Link href={adminPath("/experience#experience-editor")} className={styles.button}>Добавить опыт</Link>
        <Link href="/" className={styles.secondary}>Открыть публичный сайт</Link>
      </div>
    </Panel>
  </>;
}
