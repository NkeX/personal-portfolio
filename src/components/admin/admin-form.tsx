"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import type { AdminResult } from "@/lib/admin/fields";
import styles from "./dashboard.module.css";
import { useInteractiveForm } from "./use-interactive-form";

type AdminAction = (previous: AdminResult, form: FormData) => Promise<AdminResult>;

export function AdminForm({ action, children, className, warn = true, prepare }: {
  action: AdminAction; children: ReactNode; className?: string; warn?: boolean; prepare?: (data: FormData) => void;
}) {
  const [result, dispatch, pending] = useActionState(action, {});
  const ready = useInteractiveForm();
  const dirty = useRef(false);
  const submitting = useRef(false);

  useEffect(() => {
    submitting.current = false;
    if (result.notice) dirty.current = false;
  }, [result]);

  useEffect(() => {
    if (!warn) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      if (dirty.current && !submitting.current) event.preventDefault();
    }
    function onNavigate(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!anchor || !dirty.current || submitting.current || (anchor instanceof HTMLAnchorElement && anchor.target === "_blank")
        || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (!window.confirm("Изменения не сохранены. Покинуть форму?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onNavigate, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onNavigate, true);
    };
  }, [warn]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || pending) return;
    submitting.current = true;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const values = new FormData(event.currentTarget, submitter);
    prepare?.(values);
    startTransition(() => dispatch(values));
  }

  return (
    <form action={dispatch} onSubmit={submit} onChange={() => { dirty.current = true; }}
      onInput={() => { dirty.current = true; }} onDropCapture={() => { dirty.current = true; }}
      onClickCapture={(event) => { if (event.target instanceof Element && event.target.closest("[data-edit]")) dirty.current = true; }}
      className={className} aria-busy={pending}>
      <fieldset disabled={!ready || pending}>{children}</fieldset>
      {pending && <p role="status" className={styles.feedback}>Сохраняем…</p>}
      {!pending && result.error && <p role="alert" className={`${styles.feedback} ${styles.dangerText}`}>{result.error}</p>}
      {!pending && result.notice && <p role="status" className={`${styles.feedback} ${styles.published}`}>{result.notice}</p>}
    </form>
  );
}

export function DeleteForm({ action, children, label = "Удалить", prompt }: {
  action: AdminAction; children: ReactNode; label?: string; prompt: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return <>
    <button className={styles.danger} type="button" onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog ref={dialog} className={styles.dialog} aria-label="Подтверждение удаления">
      <p>{prompt}</p>
      <AdminForm action={async (state, data) => {
        const result = await action(state, data);
        if (!result.error) dialog.current?.close();
        return result;
      }} warn={false}>
        {children}
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => dialog.current?.close()}>Отмена</button>
          <button type="submit" className={styles.danger}>Подтвердить удаление</button>
        </div>
      </AdminForm>
    </dialog>
  </>;
}
