import { ACTIVITIES } from '@/constants/activities';
import type { ActivityType } from '@/lib/types';
import styles from './ActivityBreakdown.module.css';

type ActivityBreakdownProps = {
  rows: { activity: ActivityType; count: number }[];
};

/** Horizontal bars: days per activity, most frequent first. Counts are labelled directly. */
export default function ActivityBreakdown({ rows }: ActivityBreakdownProps) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className={styles.list} aria-label="Activity breakdown">
      {rows.map(({ activity, count }) => {
        const { icon, label } = ACTIVITIES[activity];
        return (
          <li key={activity} className={styles.row} title={`${label}: ${count}`}>
            <span className={styles.label}>
              <span aria-hidden="true">{icon}</span> {label}
            </span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.bar} style={{ width: `${(count / max) * 100}%` }} />
            </span>
            <span className={styles.count}>{count}</span>
          </li>
        );
      })}
    </ul>
  );
}
