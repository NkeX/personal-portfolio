import { countOwnDevice } from "@/app/admin/(protected)/visitors/actions";
import styles from "./analytics.module.css";

export function AnalyticsOptOut({ ignored }: { ignored: boolean }) {
  return <form action={countOwnDevice.bind(null, ignored)} className={styles.preference}>
    <div><strong>Не учитывать этот браузер</strong>
      <p>Включается после входа в панель. На телефоне войдите один раз в каждом браузере, которым открываете сайт.</p>
    </div>
    <button className={styles.switch} aria-label="Не учитывать этот браузер" role="switch" aria-checked={ignored} />
  </form>;
}
