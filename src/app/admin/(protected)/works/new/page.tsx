import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { Heading } from "@/components/admin/dashboard";
import { ProjectEditor } from "@/components/admin/project-editor";
import styles from "@/components/admin/dashboard.module.css";

export default async function NewProject() {
  await requireAdmin();
  return <>
    <Heading title="Редактор работы" description="Работы / Новая работа">
      <Link href={adminPath("/works")} className={styles.secondary}>К списку работ</Link>
    </Heading>
    <ProjectEditor base={adminPath()} />
  </>;
}
