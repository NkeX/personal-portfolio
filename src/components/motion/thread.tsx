import { threadShape } from "./thread-shape";
import styles from "./motion.module.css";

const rest = threadShape();

export function Thread({ className }: { className: string }) {
  return (
    <div className={`${styles.thread} ${className}`} data-thread aria-hidden="true">
      <svg viewBox="0 0 640 68" preserveAspectRatio="none">
        <path d={rest.main} />
        <path className={styles.fiber} d={rest.twin} />
        <g className={styles.knot} transform={rest.knot}>
          <path d="M-19 27C-12 15-6 10-1 1L12 25M-11 0 1-3 10 1M-1 0 2 32M-5-8 1 11" />
          <circle r="2" />
        </g>
      </svg>
    </div>
  );
}
