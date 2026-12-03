import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminForm } from "@/components/admin/admin-form";
import { Heading, Panel } from "@/components/admin/dashboard";
import { Field, StatusField } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { saveProfile } from "../content-actions";

export default async function AdminAbout() {
  const client = await requireAdmin();
  const { data: profile, error } = await client.from("about_profile").select().eq("id", 1).maybeSingle();
  if (error) throw new Error("Unable to read profile");

  return <>
    <Heading title="Обо мне" description="Постоянная информация профиля">
      <Link prefetch={false} target="_blank" rel="noopener" className={styles.secondary} href="/about">Предпросмотр публичной страницы</Link>
    </Heading>
    <Panel title="Основная информация">
      <AdminForm action={saveProfile}>
        <input type="hidden" name="version" value={profile?.updated_at ?? ""} readOnly />
        <Field label="Имя или псевдоним"><input name="display_name" defaultValue={profile?.display_name} required maxLength={100} /></Field>
        <Field label="Специализация"><input name="professional_title" defaultValue={profile?.professional_title ?? ""} maxLength={160} /></Field>
        <Field label="Подзаголовок"><input name="subtitle" defaultValue={profile?.subtitle ?? ""} maxLength={240} /></Field>
        <Field label="Описание"><textarea name="description" rows={8} defaultValue={profile?.description ?? ""} maxLength={24000} /></Field>
        <Field label="Направления деятельности, по одному на строку"><textarea name="focus_areas" defaultValue={profile?.focus_areas.join("\n")} maxLength={4000} /></Field>
        <StatusField value={profile?.status} />
        <button className={styles.button} type="submit">Сохранить изменения</button>
      </AdminForm>
    </Panel>
  </>;
}
