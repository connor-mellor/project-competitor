import type { ReactNode } from 'react';
import { ACTIVITIES } from '@/constants/activities';
import type { Log } from '@/lib/types';
import styles from './LoggedCard.module.css';

type LoggedCardProps = {
  log: Log;
  /** Plays the stamp animation (just logged). */
  stamp?: boolean;
  actions?: ReactNode;
};

/** Today's log, shown as a "LOGGED" stamp card. */
export default function LoggedCard({ log, stamp = false, actions }: LoggedCardProps) {
  const { icon, label } = ACTIVITIES[log.activity];
  return (
    <article className={styles.card} aria-label="Today's log">
      <span className={`${styles.stamp} ${stamp ? styles.animate : ''}`} aria-hidden="true">
        Logged
      </span>
      <p className={styles.activity}>
        <span aria-hidden="true">{icon}</span> {label}
        {log.duration_min && <span className={styles.duration}>{log.duration_min} min</span>}
      </p>
      {log.note && <p className={styles.note}>“{log.note}”</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}
