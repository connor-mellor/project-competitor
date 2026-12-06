import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import HexBadge from '@/components/HexBadge';
import JoinForm from '@/components/JoinForm';
import { buttonClassName } from '@/components/Button';
import { useAuth } from '@/hooks/AuthContext';
import { useLoader } from '@/hooks/useLoader';
import { listMyBoards } from '@/lib/mockDb';
import { getStandings } from '@/lib/standings';
import { toDateString } from '@/lib/dates';
import { daysLeftLabel, ordinal } from '@/lib/format';
import { isBoardEnded } from '@/lib/stats';
import styles from './Boards.module.css';

export default function Boards() {
  const { user } = useAuth();
  const { data: boards, error } = useLoader(async () => {
    const rows = await listMyBoards();
    return Promise.all(
      rows.map(async (board) => {
        const standings = await getStandings(board);
        const me = standings.find((s) => s.user.id === user?.id);
        return { board, myRank: me?.rank ?? null };
      })
    );
  }, user?.id);

  const today = toDateString();

  return (
    <section className={styles.container}>
      <Header titleSectionOne="MY" titleSectionTwo="BOARDS" subtitle="Who's putting in the work" />

      <div className={styles.actions}>
        <Link to="/boards/new" className={buttonClassName('primary')}>
          + New board
        </Link>
      </div>

      <JoinForm />

      {error && <p className={styles.error}>{error}</p>}

      {boards && boards.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No boards yet</p>
          <p className={styles.emptyText}>
            Start one and invite your crew, or join with an invite code.
          </p>
        </div>
      )}

      {boards && boards.length > 0 && (
        <ul className={styles.list}>
          {boards.map(({ board, myRank }) => (
            <li key={board.id}>
              <Link to={`/boards/${board.id}`} className={styles.row}>
                <HexBadge icon={board.icon} />
                <span className={styles.info}>
                  <span className={styles.name}>{board.name}</span>
                  <span className={styles.meta}>
                    {board.member_count} {board.member_count === 1 ? 'member' : 'members'} ·{' '}
                    {daysLeftLabel(board, today)}
                    {board.role === 'owner' && ' · Owner'}
                  </span>
                </span>
                {myRank !== null && (
                  <span
                    className={`${styles.rank} ${myRank === 1 && !isBoardEnded(board, today) ? styles.first : ''}`}
                    aria-label={`You are ranked ${ordinal(myRank)}`}
                  >
                    {ordinal(myRank)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
