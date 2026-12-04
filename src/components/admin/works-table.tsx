import Image from "next/image";
import Link from "next/link";
import { setProjectStatus, deleteProject } from "@/app/admin/(protected)/works/actions";
import { adminPath } from "@/lib/admin/paths";
import { adminAssetUrl } from "@/lib/projects/assets";
import type { Database } from "@/lib/supabase/database.types";
import { AdminForm, DeleteForm } from "./admin-form";
import { AdminDate, Publication } from "./dashboard";
import { RevisionFields } from "./fields";
import styles from "./dashboard.module.css";

type TableProject = Pick<Database["public"]["Tables"]["projects"]["Row"],
  "id" | "title" | "category" | "status" | "created_at" | "updated_at" | "cover_image">;

export function WorksTable({ projects, compact = false }: { projects: TableProject[]; compact?: boolean }) {
  if (!projects.length) return <p className={styles.muted}>Работ пока нет.</p>;

  return <div className={styles.table}><table>
    <thead><tr><th>Название</th><th>Категория</th><th>Статус</th>{!compact && <th>Создано</th>}<th>Изменено</th><th>Действия</th></tr></thead>
    <tbody>{projects.map((project) => {
      const cover = adminAssetUrl(adminPath(), project.cover_image);
      return <tr key={project.id}>
        <td><span className={styles.thumb}>{cover && <Image src={cover} alt="" fill unoptimized />}</span>{project.title}</td>
        <td>{project.category ?? "Без категории"}</td>
        <td><Publication status={project.status} /></td>
        {!compact && <td><AdminDate value={project.created_at} /></td>}
        <td><AdminDate value={project.updated_at} /></td>
        <td>
          <div className={styles.chips}>
            <Link href={adminPath(`/works/${project.id}/edit`)}>Редактировать</Link>
            {!compact && <>
              <AdminForm action={setProjectStatus} warn={false}>
                <RevisionFields id={project.id} version={project.updated_at} />
                <input type="hidden" name="status" value={project.status === "draft" ? "published" : "draft"} />
                <button className={styles.secondary} type="submit">{project.status === "published" ? "Снять с публикации" : "Опубликовать"}</button>
              </AdminForm>
              <DeleteForm action={deleteProject} prompt={`Удалить работу «${project.title}» и её изображения?`}>
                <RevisionFields id={project.id} version={project.updated_at} />
              </DeleteForm>
            </>}
          </div>
        </td>
      </tr>;
    })}</tbody>
  </table></div>;
}
