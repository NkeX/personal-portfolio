import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { uuid } from "@/lib/admin/fields";
import { adminAssetUrl } from "@/lib/projects/assets";
import { toProject } from "@/lib/projects/repository";
import { ProjectContent } from "@/components/projects/project-content";
import { Heading } from "@/components/admin/dashboard";
import styles from "@/components/admin/dashboard.module.css";
import { fontVariables } from "@/app/fonts";

export default async function PreviewProject({ params }: { params: Promise<{ id: string }> }) {
  const client = await requireAdmin();
  const id = uuid.safeParse((await params).id);
  if (!id.success) notFound();
  const { data, error } = await client.from("projects").select().eq("id", id.data).maybeSingle();
  if (error) throw new Error("Unable to read project preview");
  if (!data) notFound();

  return <>
    <Heading title="Предпросмотр" description="Сохранённая версия работы">
      <Link href={adminPath(`/works/${data.id}/edit`)} className={styles.secondary}>К редактору</Link>
    </Heading>
    <div className={`${styles.sitePreview} ${fontVariables}`} data-public-site>
      <ProjectContent project={toProject(data, (path) => adminAssetUrl(adminPath(), path))} />
    </div>
  </>;
}
