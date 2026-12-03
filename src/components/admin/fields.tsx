import { cloneElement, useId, type ReactElement } from "react";
import styles from "./dashboard.module.css";

export function Field({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const id = useId();
  return <div className={styles.field}>
    <label htmlFor={id}>{label}</label>{cloneElement(children, { id })}
  </div>;
}

export function StatusField({ value = "draft" }: { value?: "draft" | "published" }) {
  return <Field label="Статус">
    <select name="status" defaultValue={value}>
      <option value="draft">Черновик</option>
      <option value="published">Опубликовано</option>
    </select>
  </Field>;
}

export function RevisionFields({ id, version }: { id?: string; version?: string }) {
  return <><input type="hidden" name="id" value={id ?? ""} readOnly /><input type="hidden" name="version" value={version ?? ""} readOnly /></>;
}
