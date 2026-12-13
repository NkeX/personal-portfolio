import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { workTypes } from "@/lib/admin/content-options";
import { uuid } from "@/lib/admin/fields";
import { AdminForm, DeleteForm } from "@/components/admin/admin-form";
import { Achievements } from "@/components/admin/achievements";
import { AdminDate, Heading, Panel, Publication } from "@/components/admin/dashboard";
import { Field, RevisionFields, StatusField } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { deleteExperience, saveExperience } from "../content-actions";

export default async function AdminExperience({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; deleted?: string }> }) {
  const client = await requireAdmin();
  const query = await searchParams;
  const edit = uuid.safeParse(query.edit);
  const list = await client.from("work_experience").select().order("sort_order", { ascending: true, nullsFirst: false })
    .order("start_date", { ascending: false }).limit(300);
  if (list.error) throw new Error("Unable to read experience");
  const current = edit.success ? list.data.find((item) => item.id === edit.data) : undefined;

  return <>
    <Heading title="Опыт работы" description="Управление профессиональной хронологией">
      <Link href={adminPath("/experience#experience-editor")} className={styles.button}>Добавить опыт</Link>
    </Heading>
    {query.deleted === "1" && <p className={`${styles.published} mb-4`} role="status">Запись удалена.</p>}
    <Panel title="Записи опыта">
      {list.data.length === 0 ? <p className={styles.muted}>Записей пока нет.</p> : <div className={styles.table}>
        <table><thead><tr><th>Должность</th><th>Начало</th><th>Статус</th><th>Порядок</th><th>Действия</th></tr></thead>
        <tbody>{list.data.map((item) => <tr key={item.id}>
          <td>{item.position}{item.company && <small className="block font-normal">{item.company}</small>}</td>
          <td><AdminDate value={item.start_date} /></td>
          <td><Publication status={item.status} /></td>
          <td>{item.sort_order ?? "По дате"}</td>
          <td><Link href={adminPath(`/experience?edit=${item.id}#experience-editor`)}>Редактировать</Link></td>
        </tr>)}</tbody></table>
      </div>}
    </Panel>
    <div id="experience-editor">
      {query.saved && current && <p role="status" className={styles.published}>Запись добавлена.</p>}
      {edit.success && !current && <p className={styles.muted}>Запись больше недоступна.</p>}
      <AdminForm action={saveExperience} key={current?.id ?? "new"}>
        <RevisionFields id={current?.id} version={current?.updated_at} />
        <div className={styles.two}>
          <Panel title={current ? "Запись опыта" : "Новая запись опыта"}>
            <Field label="Должность"><input name="position" defaultValue={current?.position} required maxLength={160} /></Field>
            <Field label="Компания или проект"><input name="company" defaultValue={current?.company ?? ""} maxLength={160} /></Field>
            <Field label="Местоположение"><input name="location" defaultValue={current?.location ?? ""} maxLength={160} /></Field>
            <Field label="Формат работы"><select name="work_type" defaultValue={current?.work_type ?? ""}>
              <option value="">Не указан</option>{Object.entries(workTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></Field>
            <Field label="Дата начала"><input type="date" name="start_date" required defaultValue={current?.start_date} /></Field>
            <Field label="Дата окончания"><input type="date" name="end_date" defaultValue={current?.end_date ?? ""} /></Field>
            <label><input name="is_current" type="checkbox" defaultChecked={current?.is_current} /> Настоящее время</label>
            <Field label="Описание"><textarea name="description" defaultValue={current?.description ?? ""} maxLength={24000} /></Field>
            <Achievements initial={current?.achievements ?? []} />
          </Panel>
          <Panel title="Публикация">
            <StatusField value={current?.status} />
            <Field label="Порядок (пусто — по дате)"><input name="sort_order" type="number" min={0} max={1000000} defaultValue={current?.sort_order ?? ""} /></Field>
            <Field label="Использованные технологии, по одной на строку"><textarea name="technologies" defaultValue={current?.technologies.join("\n")} maxLength={4000} /></Field>
            <Field label="Внешняя ссылка"><input type="url" name="company_url" defaultValue={current?.company_url ?? ""} /></Field>
            <button type="submit" className={styles.button}>Сохранить</button>
          </Panel>
        </div>
      </AdminForm>
      {current && <div className={styles.actions}><DeleteForm action={deleteExperience} prompt="Удалить запись о профессиональном опыте?">
        <RevisionFields id={current.id} version={current.updated_at} />
      </DeleteForm></div>}
    </div>
  </>;
}
