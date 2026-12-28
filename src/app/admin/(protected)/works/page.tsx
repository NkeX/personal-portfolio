import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Heading, Panel } from "@/components/admin/dashboard";
import { WorksTable } from "@/components/admin/works-table";
import styles from "@/components/admin/dashboard.module.css";

const sortOptions = {
  site: ["sort_order", false, "Как на сайте"],
  updated: ["updated_at", false, "Сначала изменённые"],
  newest: ["created_at", false, "Сначала новые"],
  oldest: ["created_at", true, "Сначала старые"],
  title: ["title", true, "По названию"],
} as const;

export default async function AdminWorks({ searchParams }: {
  searchParams: Promise<{ q?: string; category?: string; status?: string; sort?: string; page?: string; deleted?: string }>;
}) {
  const client = await requireAdmin();
  const params = await searchParams;
  const term = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const category = typeof params.category === "string" ? params.category.trim().slice(0, 80) : "";
  const status = params.status === "published" || params.status === "draft" ? params.status : "";
  const sort = Object.hasOwn(sortOptions, params.sort ?? "") ? params.sort as keyof typeof sortOptions : "site";
  const page = typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1;
  const [field, ascending] = sortOptions[sort];
  const size = 25;

  let query = client.from("projects").select("id,title,category,status,is_featured,created_at,updated_at,cover_image", { count: "exact" });
  if (sort === "site") query = query.order("status", { ascending: false }).order("is_featured", { ascending: false });
  query = query.order(field, { ascending }).order("id").range((page - 1) * size, page * size - 1);
  if (term) query = query.ilike("title", `%${term.replace(/[\\%_]/g, "\\$&")}%`);
  if (category) query = query.eq("category", category);
  if (status) query = query.eq("status", status);

  const [projects, categoryRows] = await Promise.all([
    query,
    client.from("projects").select("category").not("category", "is", null).order("category").limit(1000),
  ]);
  if (projects.error || categoryRows.error) throw new Error("Unable to read projects");
  const categories = [...new Set([category, ...categoryRows.data.map((item) => item.category)].filter((value): value is string => Boolean(value)))];
  const queryParams = { q: term, category, status, sort };
  const more = (projects.count ?? 0) > page * size;
  const paged = page > 1 || more;
  const movable = sort === "site" && !term && !category;

  return <>
    <Heading title="Работы" description="Управление проектами и публикациями">
      <Link href={adminPath("/works/new")} className={styles.button}>Добавить работу</Link>
    </Heading>
    {params.deleted && <p className={`${styles.published} mb-4`} role="status">
      {params.deleted === "media" ? "Работа удалена. Проверьте незакреплённые медиафайлы." : "Работа удалена."}
    </p>}
    <Panel title="Все работы">
      <form className={styles.bar} method="get" action={adminPath("/works")} role="search">
        <input aria-label="Поиск по названию" name="q" placeholder="Поиск по названию" defaultValue={term} maxLength={100} />
        <select aria-label="Категория" name="category" defaultValue={category}>
          <option value="">Все категории</option>{categories.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Статус" name="status" defaultValue={status}>
          <option value="">Все статусы</option><option value="published">Опубликовано</option><option value="draft">Черновик</option>
        </select>
        <select aria-label="Сортировка" name="sort" defaultValue={sort}>
          {Object.entries(sortOptions).map(([key, [, , title]]) => <option key={key} value={key}>{title}</option>)}
        </select>
        <button type="submit" className={styles.secondary}>Применить</button>
      </form>
      {projects.data.length === 0 && (term || category || status)
        ? <p className={styles.muted}>Ничего не найдено. <Link className={styles.textLink} href={adminPath("/works")}>Сбросить фильтры</Link></p>
        : <WorksTable projects={projects.data} neighbours={movable ? { before: page > 1, after: more } : undefined} />}
      {paged && <nav aria-label="Страницы работ" className={`${styles.chips} mt-4`}>
        {page > 1 && <Link className={styles.secondary} href={{ pathname: adminPath("/works"), query: { ...queryParams, page: page - 1 } }}>Назад</Link>}
        <span>Страница {page}</span>
        {more && <Link className={styles.secondary} href={{ pathname: adminPath("/works"), query: { ...queryParams, page: page + 1 } }}>Далее</Link>}
      </nav>}
    </Panel>
  </>;
}
