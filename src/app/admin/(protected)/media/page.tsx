import { adminPath } from "@/lib/admin/paths";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { uuid } from "@/lib/admin/fields";
import { adminAssetUrl, isProjectAssetPath, projectAssetBucket, projectAssetTypes } from "@/lib/projects/assets";
import { referencedKeys } from "@/lib/admin/project-storage";
import { Heading, Panel } from "@/components/admin/dashboard";
import { AdminForm, DeleteForm } from "@/components/admin/admin-form";
import { Field } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { deleteMedia, uploadMedia } from "./actions";

export default async function Media({ searchParams }: {
  searchParams: Promise<{ project?: string; cursor?: string; q?: string; deleted?: string }>;
}) {
  const client = await requireAdmin();
  const params = await searchParams;
  const projectId = uuid.safeParse(params.project);
  const prefix = projectId.success ? `projects/${projectId.data}/` : "projects/";
  const cursor = typeof params.cursor === "string" ? params.cursor.slice(0, 2048) : undefined;
  const term = typeof params.q === "string" ? params.q.trim().slice(0, 100).toLowerCase() : "";
  const [listed, projects] = await Promise.all([
    client.storage.from(projectAssetBucket).listV2({ prefix, cursor, limit: 48, with_delimiter: false }),
    client.from("projects").select("id,title").order("title").limit(1000),
  ]);
  if (listed.error || projects.error) throw new Error("Unable to read media library");

  const objects = listed.data.objects.map((object) => ({ object, key: object.key ?? object.name }))
    .filter(({ key }) => isProjectAssetPath(key) && key.toLowerCase().includes(term));
  const ids = [...new Set(objects.map(({ key }) => key.split("/")[1]))];
  const result = ids.length ? await client.from("projects").select("id,title,cover_image,gallery").in("id", ids) : null;
  if (result?.error) throw new Error("Unable to read media references");
  const references = new Map((result?.data ?? []).map((project) => [
    project.id, { title: project.title, keys: new Set(referencedKeys(project)) },
  ]));

  return <>
    <Heading title="Медиафайлы" description="Изображения проектов">
      {projects.data.length > 0 && <Link href="#media-upload" className={styles.button}>Загрузить</Link>}
    </Heading>
    {params.deleted === "1" && <p className={`${styles.published} mb-4`} role="status">Файл удалён.</p>}
    <Panel title="Библиотека">
      <form className={styles.bar} method="get" action={adminPath("/media")} role="search">
        <input name="q" aria-label="Фильтр файлов на странице" placeholder="Фильтр файлов на странице" defaultValue={term} maxLength={100} />
        <select name="project" aria-label="Проект" defaultValue={projectId.data ?? ""}>
          <option value="">Все проекты</option>{projects.data.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
        <button type="submit" className={styles.secondary}>Применить</button>
      </form>
      {objects.length === 0 ? <p className={styles.muted}>Изображений на этой странице нет.</p> : <div className={styles.mediaGrid}>
        {objects.map(({ object, key }) => {
          const url = adminAssetUrl(adminPath(), key);
          const project = references.get(key.split("/")[1]);
          const inUse = project?.keys.has(key);
          const canDelete = !inUse;
          const name = key.split("/").at(-1);
          return <article className={styles.mediaCard} key={key}>
            {url && <a className={styles.mediaImage} href={url} target="_blank" rel="noopener" aria-label={`Увеличить изображение ${name}`}>
              <Image src={url} alt="" fill unoptimized />
            </a>}
            <h3>{name}</h3>
            <small>{object.metadata?.mimetype ?? key.split(".").at(-1)}{typeof object.metadata?.size === "number" && ` · ${Math.ceil(object.metadata.size / 1024)} КиБ`}</small>
            <p>{project?.title ?? "Проект удалён"}</p>
            <p className={inUse ? styles.published : styles.muted}>{inUse ? "Используется" : "Не закреплён"}</p>
            {canDelete && <div className={styles.actions}><DeleteForm action={deleteMedia} prompt="Удалить неиспользуемое изображение?">
              <input type="hidden" name="key" value={key} />
            </DeleteForm></div>}
          </article>;
        })}
      </div>}
      {(cursor || listed.data.nextCursor) && <nav className={`${styles.chips} mt-4`} aria-label="Страницы библиотеки">
        {cursor && <Link className={styles.secondary} href={{ pathname: adminPath("/media"), query: { project: projectId.data, q: term } }}>К началу</Link>}
        {listed.data.nextCursor && <Link className={styles.secondary} href={{ pathname: adminPath("/media"), query: { project: projectId.data, q: term, cursor: listed.data.nextCursor } }}>Далее</Link>}
      </nav>}
    </Panel>
    <div id="media-upload">
      <Panel title="Добавить изображение к работе">
        {projects.data.length === 0 ? <p>Сначала <Link href={adminPath("/works/new")} className={styles.textLink}>создайте работу</Link>.</p> :
          <AdminForm action={uploadMedia}>
            <Field label="Работа"><select name="id" required defaultValue={projectId.data ?? ""}><option value="">Выберите работу</option>
              {projects.data.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></Field>
            <Field label="Назначение"><select name="area" defaultValue="gallery">
              <option value="gallery">В галерею</option><option value="cover">Заменить обложку</option></select></Field>
            <Field label="Альтернативный текст для галереи"><input name="alt" maxLength={240} /></Field>
            <Field label="Изображение до 5 МиБ"><input name="image" type="file" required accept={[...projectAssetTypes].join(",")} /></Field>
            <button type="submit" className={styles.button}>Загрузить</button>
          </AdminForm>}
      </Panel>
    </div>
  </>;
}
