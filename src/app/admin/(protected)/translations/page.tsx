import Link from "next/link";
import { z } from "zod";
import { AdminForm } from "@/components/admin/admin-form";
import { Heading, Panel } from "@/components/admin/dashboard";
import { Field } from "@/components/admin/fields";
import styles from "@/components/admin/dashboard.module.css";
import { requireAdmin } from "@/lib/admin/auth";
import { adminPath } from "@/lib/admin/paths";
import { needsTranslation, readTranslation, sourceFields, translationTables, type TranslationTable } from "@/lib/translations/model";
import { translationRecords } from "@/lib/translations/repository";
import { checkTranslationQuota, retryTranslation, saveManualTranslation, translateExisting } from "./actions";

const labels: Record<TranslationTable, string> = {
  projects: "Работы", about_profile: "Обо мне", about_skills: "Технологии", work_experience: "Опыт", site_settings: "Настройки сайта",
};

type Props = { searchParams: Promise<{ section?: string; page?: string }> };

export default async function TranslationPage({ searchParams }: Props) {
  const client = await requireAdmin();
  const query = await searchParams;
  const section = z.enum(translationTables).catch("projects").parse(query.section);
  const page = z.coerce.number().int().min(1).max(10_000).catch(1).parse(query.page);
  const perPage = 20;
  const { data, error } = await translationRecords(client, section, (page - 1) * perPage, perPage + 1);
  const path = adminPath("/translations");

  return <>
    <Heading title="Переводы" description="Английские тексты обновляются через DeepL Free после сохранения русского оригинала." />
    <Panel title="DeepL Free">
      <div className={styles.chips}>
        <AdminForm action={checkTranslationQuota} warn={false}><button className={styles.secondary}>Проверить подключение и квоту</button></AdminForm>
        <AdminForm action={translateExisting} warn={false}>
          <input type="hidden" name="table" value="all" />
          <button className={styles.button}>Перевести существующие записи</button>
        </AdminForm>
      </div>
    </Panel>
    <nav className={styles.chips} aria-label="Переводимые разделы">
      {translationTables.map((table) => <Link key={table} className={section === table ? styles.button : styles.secondary}
        href={{ pathname: path, query: { section: table } }} aria-current={section === table ? "page" : undefined}>{labels[table]}</Link>)}
    </nav>
    {error ? <Panel><p role="status">Не удалось загрузить переводы.</p></Panel> : !data?.length ? <Panel><p>Записей пока нет.</p></Panel> :
      data.slice(0, perPage).map((row) => {
        const fields = sourceFields(section, row);
        const translation = readTranslation(row.translations);
        const pending = fields.some((field) => needsTranslation(field, translation));
        const title = "title" in row ? row.title : "display_name" in row ? row.display_name
          : "name" in row ? row.name : "position" in row ? row.position : row.site_name;
        const identity = <>
          <input type="hidden" name="table" value={section} />
          <input type="hidden" name="id" value={row.id} />
          <input type="hidden" name="version" value={row.updated_at} />
        </>;

        return <Panel key={row.id} title={title}>
          <p>{!fields.length ? "Нет текста для перевода." : pending
            ? translation.error ? "Ожидает перевода. DeepL вернул ошибку." : "Ожидает автоматического перевода."
            : "Перевод актуален."}</p>
          {fields.length > 0 && <details>
            <summary>Просмотреть и исправить</summary>
            <AdminForm key={row.updated_at} action={saveManualTranslation} className={styles.form}>
              {identity}
              {fields.map(({ key, label, text }) => <div key={key}>
                <p className={styles.muted} lang="ru">{text}</p>
                <Field label={`${label}${translation.entries[key]?.manual ? " · вручную" : ""}`}>
                  <textarea lang="en" name={key} maxLength={48000} rows={text.length > 160 ? 5 : 2}
                    defaultValue={translation.entries[key]?.value ?? ""} />
                </Field>
              </div>)}
              <button className={styles.button}>Сохранить ручные правки</button>
            </AdminForm>
            <AdminForm action={retryTranslation} warn={false}>
              {identity}
              <button className={styles.secondary}>Перевести заново</button>
            </AdminForm>
          </details>}
        </Panel>;
      })}
    <div className={styles.chips}>
      {page > 1 && <Link className={styles.secondary} href={{ pathname: path, query: { section, page: page - 1 } }}>Назад</Link>}
      {(data?.length ?? 0) > perPage && <Link className={styles.secondary} href={{ pathname: path, query: { section, page: page + 1 } }}>Далее</Link>}
    </div>
  </>;
}
