import { useState } from 'react';
import { Link } from 'react-router-dom';
import BoardSnapshot from '@/components/BoardSnapshot';
import Button from '@/components/Button';
import ConfirmButton from '@/components/ConfirmButton';
import LogForm from '@/components/LogForm';
import LoggedCard from '@/components/LoggedCard';
import { useLoader } from '@/hooks/useLoader';
import { useAuth } from '@/hooks/AuthContext';
import { deleteTodayLog, getTodayLog, listLogs, listMyBoards } from '@/lib/mockDb';
import { getStandings } from '@/lib/standings';
import { parseDate, toDateString } from '@/lib/dates';
import { currentStreak, isBoardEnded } from '@/lib/stats';
import styles from './Today.module.css';

export default function Today() {
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [justLogged, setJustLogged] = useState(false);
  const { data, reload } = useLoader(async () => {
    const today = toDateString();
    const [todayLog, logs, boards] = await Promise.all([getTodayLog(), listLogs(), listMyBoards()]);
    const active = boards.filter((b) => !isBoardEnded(b, today));
    const snapshots = await Promise.all(
      active.map(async (board) => ({ board, standings: await getStandings(board) }))
    );
    return { todayLog, streak: currentStreak(logs, today), snapshots };
  });

  const dateLabel = parseDate(toDateString()).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  if (!data) return null;
  const { todayLog, streak, snapshots } = data;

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

      <section className={styles.boards} aria-labelledby="today-boards">
        <h2 id="today-boards" className={styles.boardsTitle}>
          Your boards
        </h2>
        {snapshots.length === 0 ? (
          <p className={styles.noBoards}>
            No active boards. <Link to="/boards">Start or join one</Link> to compete.
          </p>
        ) : (
          <ul className={styles.boardList}>
            {snapshots.map(({ board, standings }) => (
              <li key={board.id}>
                <BoardSnapshot board={board} standings={standings} currentUserId={user?.id ?? ''} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
