import Image from "next/image";
import Link from "next/link";
import { setProjectStatus, deleteProject } from "@/app/admin/(protected)/works/actions";
import { adminPath } from "@/lib/admin/paths";
import { adminAssetUrl } from "@/lib/projects/assets";
import type { Database } from "@/lib/supabase/database.types";
import { AdminForm, DeleteForm } from "./admin-form";
import { AdminDate, Publication } from "./dashboard";
import { RevisionFields } from "./fields";
import { MoveButtons } from "./move-buttons";
import styles from "./dashboard.module.css";

type TableProject = Pick<Database["public"]["Tables"]["projects"]["Row"],
  "id" | "title" | "category" | "status" | "is_featured" | "created_at" | "updated_at" | "cover_image">;

function sameGroup(first: TableProject, second: TableProject) {
  return first.status === second.status && first.is_featured === second.is_featured;
}

export function WorksTable({ projects, compact = false, neighbours }: {
  projects: TableProject[]; compact?: boolean; neighbours?: { before: boolean; after: boolean };
}) {
  if (!projects.length) return <p className={styles.muted}>Работ пока нет.</p>;

  return <div className={styles.table}><table>
    <thead><tr><th>Название</th>{neighbours && <th>Порядок</th>}<th>Категория</th><th>Статус</th>{!compact && <th>Создано</th>}<th>Изменено</th><th>Действия</th></tr></thead>
    <tbody>{projects.map((project, index) => {
      const cover = adminAssetUrl(adminPath(), project.cover_image);
      const previous = projects[index - 1];
      const next = projects[index + 1];
      return <tr key={project.id}>
        <td><span className={styles.thumb}>{cover && <Image src={cover} alt="" fill unoptimized />}</span>{project.title}</td>
        {neighbours && <td>{project.status === "published" && <MoveButtons id={project.id} title={project.title}
          up={previous ? sameGroup(previous, project) : neighbours.before}
          down={next ? sameGroup(project, next) : neighbours.after} />}</td>}
        <td>{project.category ?? "Без категории"}</td>
        <td><Publication status={project.status} />{!compact && project.is_featured && <><br /><small>Избранная</small></>}</td>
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
