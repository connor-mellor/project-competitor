import { Link, useNavigate, useParams } from 'react-router-dom';
import BoardSettings from '@/components/BoardSettings';
import CountdownBar from '@/components/CountdownBar';
import Header from '@/components/Header';
import InvitePanel from '@/components/InvitePanel';
import Scoreboard from '@/components/Scoreboard';
import { useAuth } from '@/hooks/AuthContext';
import { useLoader } from '@/hooks/useLoader';
import { getBoard } from '@/lib/mockDb';
import { getStandings } from '@/lib/standings';
import { daysBetween, toDateString } from '@/lib/dates';
import { gerbilQuietNudge } from '@/lib/gerbil';
import { daysLeftLabel } from '@/lib/format';
import { isBoardEnded } from '@/lib/stats';
import styles from './BoardDetail.module.css';

export default function BoardDetail() {
  const { boardId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, reload } = useLoader(async () => {
    const board = await getBoard(boardId);
    return { board, standings: await getStandings(board) };
  }, boardId);

  const today = toDateString();

  if (error) {
    return (
      <section className={styles.container}>
        <Link to="/boards" className={styles.back}>
          ← Boards
        </Link>
        <p className={styles.notFound}>{error}</p>
      </section>
    );
  }

  if (!data) return null;

  const { board, standings } = data;
  const ended = isBoardEnded(board, today);
  const loggedToday = standings.filter((s) => s.logged_today).length;
  const quiet = standings
    .filter((s) => s.user.id !== user?.id)
    .filter((s) => !s.latest_log || daysBetween(s.latest_log.date, today) >= 2)
    .map((s) => s.user.name);
  const nudge = ended ? null : gerbilQuietNudge(quiet);

  return (
    <section className={styles.container}>
      <Link to="/boards" className={styles.back}>
        ← Boards
      </Link>

      <Header
        kicker={
          <>
            <span aria-hidden="true">{board.icon}</span> {board.member_count}{' '}
            {board.member_count === 1 ? 'member' : 'members'} · {daysLeftLabel(board, today)}
          </>
        }
        title={board.name}
      />

      {board.ends_at && !ended && <CountdownBar endsAt={board.ends_at} />}
      {ended && <p className={styles.ended}>This board has ended. Final standings below.</p>}

      {!ended && (
        <p className={styles.todayLine}>
          <strong>{loggedToday}</strong> of {standings.length} logged today
        </p>
      )}

      <Scoreboard standings={standings} currentUserId={user?.id} today={today} />

      {nudge && <p className={styles.nudge}>{nudge}</p>}

      {!ended && <InvitePanel code={board.invite_code} />}

      {user && (
        <BoardSettings
          key={board.id}
          board={board}
          members={standings.map((s) => s.user)}
          currentUserId={user.id}
          onChanged={reload}
          onGone={() => navigate('/boards', { replace: true })}
        />
      )}
    </section>
  );
}
