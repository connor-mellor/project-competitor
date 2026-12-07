import HexBadge from '@/components/HexBadge';
import { ACTIVITIES } from '@/constants/activities';
import { relativeDay } from '@/lib/format';
import type { RankedMember } from '@/lib/stats';
import type { DateString } from '@/lib/types';
import styles from './Scoreboard.module.css';

type ScoreboardProps = {
  standings: RankedMember[];
  currentUserId?: string;
  today: DateString;
};

/** Ranked member rows: rank | badge | name + latest activity | days. See docs/design.md. */
export default function Scoreboard({ standings, currentUserId, today }: ScoreboardProps) {
  return (
    <ol className={styles.board} aria-label="Standings">
      {standings.map((row) => {
        const isMe = row.user.id === currentUserId;
        const latest = row.latest_log;
        const activity = latest ? ACTIVITIES[latest.activity] : null;
        return (
          <li
            key={row.user.id}
            className={`${styles.row} ${isMe ? styles.me : ''}`}
            aria-current={isMe ? 'true' : undefined}
          >
            <span
              className={`${styles.rank} ${row.rank === 1 ? styles.first : ''}`}
              aria-label={`Rank ${row.rank}`}
            >
              {String(row.rank).padStart(2, '0')}
            </span>
            <HexBadge
              icon={row.user.icon}
              size="sm"
              active={row.logged_today}
              label={row.logged_today ? `${row.user.name} logged today` : undefined}
            />
            <span className={styles.info}>
              <span className={styles.name}>
                {row.user.name}
                {isMe && <span className={styles.you}>You</span>}
                {row.logged_today && (
                  <span className={styles.today} title="Logged today">
                    ✓ Today
                  </span>
                )}
              </span>
              {latest && activity ? (
                <span className={styles.latest}>
                  {activity.icon} {activity.label}
                  {latest.duration_min ? ` · ${latest.duration_min} min` : ''} ·{' '}
                  {relativeDay(latest.date, today)}
                  {latest.note && <span className={styles.note}>“{latest.note}”</span>}
                </span>
              ) : (
                <span className={styles.latest}>No logs yet</span>
              )}
            </span>
            <span className={styles.days}>
              <span className={styles.daysCount}>{row.days}</span>
              <span className={styles.daysUnit}>{row.days === 1 ? 'day' : 'days'}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
