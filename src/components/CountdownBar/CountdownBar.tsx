import { useEffect, useState } from 'react';
import { parseDate } from '@/lib/dates';
import type { DateString } from '@/lib/types';
import styles from './CountdownBar.module.css';

interface CountdownBarProps {
  /** Inclusive last day of the board; the countdown runs to the end of that day. */
  endsAt: DateString;
  label?: string;
}

function calculateCountdown(endsAt: DateString, now: Date) {
  const end = parseDate(endsAt);
  end.setDate(end.getDate() + 1); // inclusive: ends at midnight after the last day
  const diff = end.getTime() - now.getTime();

  const dateDisplay = parseDate(endsAt)
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase();

  if (diff <= 0) {
    return { dateDisplay, daysLeft: '0', daysLabel: 'Days Left', countdownTime: 'Ended' };
  }

  const totalSecs = Math.floor(diff / 1000);
  const days = Math.floor(totalSecs / 86400);
  const h = Math.floor((totalSecs % 86400) / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;

  return {
    dateDisplay,
    daysLeft: String(days),
    daysLabel: days === 1 ? 'Day Left' : 'Days Left',
    countdownTime: [h, m, s].map((n) => String(n).padStart(2, '0')).join(':'),
  };
}

export default function CountdownBar({ endsAt, label = 'Board ends' }: CountdownBarProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const countdown = calculateCountdown(endsAt, now);

  return (
    <div className={styles.countdownBar}>
      <div>
        <div className={styles.countdownLabel}>{label}</div>
        <div className={styles.countdownDate}>{countdown.dateDisplay}</div>
      </div>
      <div className={styles.countdownDays}>
        <div className={styles.daysNumber}>{countdown.daysLeft}</div>
        <div className={styles.daysLabel}>{countdown.daysLabel}</div>
        <div className={styles.countdownTime}>{countdown.countdownTime}</div>
      </div>
    </div>
  );
}
