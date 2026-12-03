"use client";

import { useId, useState } from "react";
import { Field } from "./fields";
import styles from "./dashboard.module.css";

export function Achievements({ initial }: { initial: string[] }) {
  const prefix = useId();
  const [values, setValues] = useState(initial.map((value, index) => ({ id: `${prefix}-${index}`, value })));

  function move(index: number, offset: number) {
    setValues((current) => {
      const result = [...current];
      [result[index], result[index + offset]] = [result[index + offset], result[index]];
      return result;
    });
  }

  return <div className={styles.stack}>
    <h3>Ключевые достижения</h3>
    {values.map(({ id, value }, index) => <div key={id} className={styles.divided}>
      <Field label={`Достижение ${index + 1}`}><textarea name="achievement" maxLength={4000} value={value}
        onChange={(event) => setValues((current) => current.map((item) => item.id === id ? { id, value: event.target.value } : item))}
      /></Field>
      <div className={styles.actions}>
        <button data-edit type="button" className={styles.secondary} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Достижение ${index + 1} выше`}>↑</button>
        <button data-edit type="button" className={styles.secondary} disabled={index === values.length - 1} onClick={() => move(index, 1)} aria-label={`Достижение ${index + 1} ниже`}>↓</button>
        <button data-edit type="button" className={styles.secondary} onClick={() => setValues((current) => current.filter((item) => item.id !== id))}>Удалить пункт</button>
      </div>
    </div>)}
    <div><button data-edit type="button" className={styles.secondary}
      onClick={() => setValues((current) => [...current, { id: crypto.randomUUID(), value: "" }])}>Добавить достижение</button></div>
  </div>;
}
