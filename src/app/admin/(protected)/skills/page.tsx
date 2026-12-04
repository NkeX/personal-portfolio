import { adminPath } from "@/lib/admin/paths";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { skillCategories } from "@/lib/admin/content-options";
import { uuid } from "@/lib/admin/fields";
import { aboutIconKeys, SkillIcon } from "@/components/about/about-icon";
import { AdminForm, DeleteForm } from "@/components/admin/admin-form";
import { Heading, Panel } from "@/components/admin/dashboard";
import { Field, RevisionFields } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { deleteSkill, saveSkill } from "../content-actions";

export default async function AdminSkills({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; deleted?: string }> }) {
  const client = await requireAdmin();
  const query = await searchParams;
  const edit = uuid.safeParse(query.edit);
  const list = await client.from("about_skills").select().order("sort_order").order("name").limit(300);
  if (list.error) throw new Error("Unable to read skills");
  const current = edit.success ? list.data.find((item) => item.id === edit.data) : undefined;

  return <>
    <Heading title="Технологии" description="Языки, фреймворки и рабочие инструменты">
      <Link href={adminPath("/skills#skill-editor")} className={styles.button}>Добавить технологию</Link>
    </Heading>
    {query.deleted === "1" && <p className={`${styles.published} mb-4`} role="status">Технология удалена.</p>}
    <div className={styles.two}>
      <Panel title="Список технологий">
        {list.data.length === 0 ? <p className={styles.muted}>Технологий пока нет.</p> : <div className={styles.table}>
          <table><thead><tr><th>Название</th><th>Категория</th><th>Видимость</th><th>Порядок</th><th>Действия</th></tr></thead>
          <tbody>{list.data.map((item) => <tr key={item.id}>
            <td><span className="inline-block w-4 align-middle"><SkillIcon name={item.icon_key} /></span> {item.name}</td>
            <td>{skillCategories[item.category]}</td>
            <td className={item.is_visible ? styles.published : styles.muted}>{item.is_visible ? "Видимая" : "Скрытая"}</td>
            <td>{item.sort_order}</td>
            <td><Link href={adminPath(`/skills?edit=${item.id}#skill-editor`)}>Редактировать</Link></td>
          </tr>)}</tbody></table>
        </div>}
      </Panel>
      <div id="skill-editor">
        <Panel title={current ? "Редактор технологии" : "Новая технология"}>
          {query.saved && current && <p role="status" className={styles.published}>Технология добавлена.</p>}
          {edit.success && !current && <p className={styles.muted}>Технология больше недоступна.</p>}
          <AdminForm action={saveSkill} key={current?.id ?? "new"}>
            <RevisionFields id={current?.id} version={current?.updated_at} />
            <Field label="Название"><input name="name" defaultValue={current?.name} required maxLength={100} /></Field>
            <Field label="Категория"><select name="category" defaultValue={current?.category ?? "primary_language"}>
              {Object.entries(skillCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></Field>
            <Field label="Иконка"><select name="icon_key" defaultValue={current?.icon_key && aboutIconKeys.some((key) => key === current.icon_key) ? current.icon_key : ""}>
              <option value="">Общий значок</option>
              {aboutIconKeys.map((key) => <option key={key} value={key}>{key}</option>)}
            </select></Field>
            <Field label="Описание"><textarea name="description" defaultValue={current?.description ?? ""} maxLength={4000} /></Field>
            <Field label="Порядок"><input name="sort_order" type="number" min={0} required max={1000000} defaultValue={current?.sort_order ?? 0} /></Field>
            <label><input name="is_visible" type="checkbox" defaultChecked={current?.is_visible} /> Показывать на сайте</label>
            <button type="submit" className={styles.button}>Сохранить</button>
          </AdminForm>
          {current && <div className={`${styles.actions} mt-3`}><DeleteForm action={deleteSkill} prompt="Удалить эту технологию?">
            <RevisionFields id={current.id} version={current.updated_at} />
          </DeleteForm></div>}
        </Panel>
      </div>
    </div>
  </>;
}
