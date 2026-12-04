"use client";

import { useSyncExternalStore } from "react";
import { analyticsOptOutKey } from "@/lib/analytics/paths";
import styles from "./analytics.module.css";

const changeEvent = "nkex-analytics-preference";

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function preference() {
  try {
    return localStorage.getItem(analyticsOptOutKey) !== null;
  } catch {
    return null;
  }
}

export function AnalyticsOptOut() {
  const ignored = useSyncExternalStore(subscribe, preference, () => null);

  function toggle() {
    try {
      if (preference()) localStorage.removeItem(analyticsOptOutKey);
      else localStorage.setItem(analyticsOptOutKey, "1");
    } catch {
      return;
    }
    window.dispatchEvent(new Event(changeEvent));
  }

  return <div className={styles.preference}>
    <div><strong>Не учитывать этот браузер</strong>
      <p>Настройка действует только в этом браузере.</p>
    </div>
    <button type="button" className={styles.switch} aria-label="Не учитывать этот браузер"
      role="switch" aria-checked={ignored ?? false} disabled={ignored === null} onClick={toggle} />
  </div>;
}
