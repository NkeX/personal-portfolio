import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { uuid } from "@/lib/admin/fields";
import { Heading } from "@/components/admin/dashboard";
import { ProjectEditor } from "@/components/admin/project-editor";
import { AdminForm, DeleteForm } from "@/components/admin/admin-form";
import { RevisionFields } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { deleteProject, setProjectStatus } from "../../actions";

export default async function EditProject({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }>;
}) {
  const client = await requireAdmin();
  const id = uuid.safeParse((await params).id);
  if (!id.success) notFound();
  const { data: project, error } = await client.from("projects").select().eq("id", id.data).maybeSingle();
  if (error) throw new Error("Unable to read project");
  if (!project) notFound();
  const { saved } = await searchParams;

  return <>
    <Heading title="Редактор работы" description={project.title}><Link href={adminPath("/works")} className={styles.secondary}>К списку работ</Link></Heading>
    {saved === "1" && <p className={`${styles.published} mb-4`} role="status">Работа сохранена.</p>}
    {saved === "media" && <p className={`${styles.draft} mb-4`} role="status">Работа сохранена. Проверьте незакреплённые медиафайлы.</p>}
    {saved === "draft" && <p className={`${styles.published} mb-4`} role="status">Работа снята с публикации.</p>}
    <ProjectEditor key={project.updated_at} base={adminPath()} project={project} />
    <div className={`${styles.actions} mt-4`}>
      {project.status === "published" && <AdminForm action={setProjectStatus} warn={false}>
        <RevisionFields id={project.id} version={project.updated_at} />
        <input type="hidden" name="status" value="draft" />
        <input type="hidden" name="view" value="editor" />
        <button type="submit" className={styles.secondary}>Снять с публикации</button>
      </AdminForm>}
      <DeleteForm action={deleteProject} prompt="Удалить работу и её изображения?">
        <RevisionFields id={project.id} version={project.updated_at} />
      </DeleteForm>
    </div>
  </>;
}
