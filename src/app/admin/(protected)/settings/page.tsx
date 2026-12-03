import { requireAdmin } from "@/lib/admin/auth";
import { siteName, socialProfiles } from "@/config/site";
import { AdminForm } from "@/components/admin/admin-form";
import { Heading, Panel } from "@/components/admin/dashboard";
import { Field } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { saveSettings } from "../content-actions";

export default async function AdminSettings() {
  const client = await requireAdmin();
  const { data: settings, error } = await client.from("site_settings").select().eq("id", 1).maybeSingle();
  if (error) throw new Error("Unable to read settings");

  return <>
    <Heading title="Настройки" description="Основные параметры сайта" />
    <AdminForm action={saveSettings}>
      <input type="hidden" name="version" value={settings?.updated_at ?? ""} readOnly />
      <Panel title="Сайт">
        <Field label="Название"><input name="site_name" defaultValue={settings?.site_name ?? siteName} required maxLength={32} /></Field>
        <Field label="Краткое описание"><textarea name="description" defaultValue={settings?.description ?? ""} maxLength={240} /></Field>
      </Panel>
      <Panel title="Социальные ссылки">
        {socialProfiles.map(({ platform, label }) => <div key={platform} className={styles.divided}>
          <Field label={`${label} URL`}><input name={`${platform}_url`} type="url" defaultValue={settings?.[`${platform}_url`] ?? ""} /></Field>
          <label><input name={`${platform}_visible`} type="checkbox" defaultChecked={settings?.[`${platform}_visible`]} /> Показывать {label}</label>
        </div>)}
        <button type="submit" className={styles.button}>Сохранить настройки</button>
      </Panel>
    </AdminForm>
  </>;
}
