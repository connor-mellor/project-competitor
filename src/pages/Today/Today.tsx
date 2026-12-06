import { useState } from 'react';
import Button from '@/components/Button';
import ConfirmButton from '@/components/ConfirmButton';
import LogForm from '@/components/LogForm';
import LoggedCard from '@/components/LoggedCard';
import { useLoader } from '@/hooks/useLoader';
import { deleteTodayLog, getTodayLog, listLogs } from '@/lib/mockDb';
import { parseDate, toDateString } from '@/lib/dates';
import { currentStreak } from '@/lib/stats';
import styles from './Today.module.css';

export default function Today() {
  const [formOpen, setFormOpen] = useState(false);
  const [justLogged, setJustLogged] = useState(false);
  const { data, reload } = useLoader(async () => {
    const [todayLog, logs] = await Promise.all([getTodayLog(), listLogs()]);
    return { todayLog, streak: currentStreak(logs, toDateString()) };
  });

  const dateLabel = parseDate(toDateString()).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  if (!data) return null;
  const { todayLog, streak } = data;

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <p className={styles.date}>{dateLabel}</p>
        <h1 className={styles.title}>{todayLog ? 'Done for today' : 'Did you train today?'}</h1>
        <p className={styles.streak}>
          {streak > 0 ? (
            <>
              <strong>{streak}</strong>-day streak{!todayLog && ' — keep it alive'}
            </>
          ) : (
            'Start a streak today'
          )}
        </p>
      </header>

      {formOpen ? (
        <LogForm
          initial={todayLog}
          onCancel={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            setJustLogged(true);
            reload();
          }}
        />
      ) : todayLog ? (
        <LoggedCard
          log={todayLog}
          stamp={justLogged}
          actions={
            <>
              <Button variant="ghost" onClick={() => setFormOpen(true)}>
                Edit
              </Button>
              <ConfirmButton
                confirmLabel="Confirm delete"
                onConfirm={async () => {
                  await deleteTodayLog();
                  setJustLogged(false);
                  reload();
                }}
              >
                Delete
              </ConfirmButton>
            </>
          }
        />
      ) : (
        <Button
          variant="primary"
          block
          className={styles.logButton}
          onClick={() => setFormOpen(true)}
        >
          Log today
        </Button>
      )}
    </section>
  );
}
