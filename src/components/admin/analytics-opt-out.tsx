import { countOwnDevice } from "@/app/admin/(protected)/visitors/actions";
import styles from "./analytics.module.css";

export function AnalyticsOptOut({ ignored }: { ignored: boolean }) {
  return <form action={countOwnDevice.bind(null, ignored)} className={styles.preference}>
    <div><strong>Не учитывать мои заходы</strong>
      <p>Не считается вся сеть, из которой вы входите в панель с компьютера, и любой браузер после входа в панель. Выключите, чтобы проверить счётчик: заходы из этого браузера начнут считаться.</p>
    </div>
    <button className={styles.switch} aria-label="Не учитывать мои заходы" role="switch" aria-checked={ignored} />
  </form>;
}
