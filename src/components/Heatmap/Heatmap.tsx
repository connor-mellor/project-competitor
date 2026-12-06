import { parseDate } from '@/lib/dates';
import type { HeatmapDay } from '@/lib/stats';
import styles from './Heatmap.module.css';

type HeatmapProps = {
  weeks: HeatmapDay[][];
};

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

function describe(day: HeatmapDay) {
  const label = parseDate(day.date).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return `${label}: ${day.logged ? 'logged' : 'no log'}`;
}

/** Binary calendar heatmap (logged / not) — one column per week, Monday at the top. */
export default function Heatmap({ weeks }: HeatmapProps) {
  const loggedCount = weeks.flat().filter((d) => d.logged).length;
  return (
    <figure className={styles.figure}>
      <div
        className={styles.grid}
        role="img"
        aria-label={`${loggedCount} days logged in the last ${weeks.length} weeks`}
      >
        <div className={styles.dayLabels} aria-hidden="true">
          {DAY_LABELS.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0].date} className={styles.week}>
            {week.map((day) => (
              <span
                key={day.date}
                className={`${styles.cell} ${day.logged ? styles.logged : ''} ${day.future ? styles.future : ''}`}
                title={day.future ? undefined : describe(day)}
                data-date={day.date}
              />
            ))}
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>
        <span className={`${styles.cell} ${styles.logged}`} aria-hidden="true" /> Logged
        <span className={styles.cell} aria-hidden="true" /> No log
      </figcaption>
    </figure>
  );
}
