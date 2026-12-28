"use client";

import { useActionState, useEffect, useRef } from "react";
import { moveProject } from "@/app/admin/(protected)/works/actions";
import type { AdminResult } from "@/lib/admin/fields";
import styles from "./dashboard.module.css";

export function MoveButtons({ id, title, up, down }: { id: string; title: string; up: boolean; down: boolean }) {
  const [result, dispatch, pending] = useActionState<AdminResult, FormData>(moveProject, {});
  const pressed = useRef<HTMLButtonElement>(null);

  // Reordering the rows drops keyboard focus, so return it to the pressed arrow.
  useEffect(() => {
    if (document.activeElement === document.body) pressed.current?.focus({ preventScroll: true });
  }, [result]);

  return <form action={dispatch} className={styles.move} aria-busy={pending}
    onClick={(event) => { if (event.target instanceof HTMLButtonElement) pressed.current = event.target; }}>
    <input type="hidden" name="id" value={id} readOnly />
    <button className={styles.secondary} type="submit" name="direction" value="up" disabled={!up}
      title="Выше" aria-label={`Поднять работу «${title}»`}>↑</button>
    <button className={styles.secondary} type="submit" name="direction" value="down" disabled={!down}
      title="Ниже" aria-label={`Опустить работу «${title}»`}>↓</button>
    {result.error && <p role="alert" className={styles.dangerText}>{result.error}</p>}
  </form>;
}
