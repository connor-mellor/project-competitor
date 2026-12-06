import { ACTIVITIES } from '@/constants/activities';
import { relativeDay } from '@/lib/format';
import type { DateString, Log } from '@/lib/types';
import styles from './RecentLogs.module.css';

type RecentLogsProps = {
  logs: Log[];
  today: DateString;
};

export default function RecentLogs({ logs, today }: RecentLogsProps) {
  return (
    <ol className={styles.list} aria-label="Recent logs">
      {logs.map((log) => {
        const { icon, label } = ACTIVITIES[log.activity];
        return (
          <li key={log.id} className={styles.row}>
            <span className={styles.when}>{relativeDay(log.date, today)}</span>
            <span className={styles.what}>
              <span aria-hidden="true">{icon}</span> {label}
              {log.duration_min ? (
                <span className={styles.min}> · {log.duration_min} min</span>
              ) : null}
              {log.note && <span className={styles.note}>“{log.note}”</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
