"use client";

import { useActionState, useState } from "react";
import { useInteractiveForm } from "@/components/admin/use-interactive-form";
import { signIn } from "../actions";
import styles from "../admin.module.css";

export function LoginForm() {
  const [message, action, pending] = useActionState(signIn, null);
  const [visible, setVisible] = useState(false);
  const ready = useInteractiveForm();

  return (
    <form action={action} className={styles.form} aria-busy={pending}>
      <label htmlFor="admin-password" className="sr-only">Пароль</label>
      <div className={styles.password}>
        <input
          id="admin-password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Пароль"
          required
          disabled={!ready || pending}
          maxLength={1024}
          aria-describedby={message ? "admin-login-error" : undefined}
        />
        <button type="button" className={styles.toggle}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          onClick={() => setVisible((previous) => !previous)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          >
            {visible ? <path d="m3 3 18 18M10.7 10.7a2 2 0 0 0 2.6 2.6M6.5 6.5A13 13 0 0 0 2 12s4 6 10 6a10 10 0 0 0 4.4-1M10 6.2A10 10 0 0 1 12 6c6 0 10 6 10 6a16 16 0 0 1-2.2 2.5" />
              : <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Zm12.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />}
          </svg>
        </button>
      </div>
      {message && <p id="admin-login-error" className={styles.error} role="alert">{message}</p>}
      <button type="submit" className={styles.submit} disabled={!ready || pending}>
        {pending ? "Входим…" : "Войти"}
      </button>
    </form>
  );
}
