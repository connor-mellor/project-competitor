import { Link } from 'react-router-dom';
import HexBadge from '@/components/HexBadge';
import { ordinal } from '@/lib/format';
import type { RankedMember } from '@/lib/stats';
import type { Board } from '@/lib/types';
import styles from './BoardSnapshot.module.css';

type BoardSnapshotProps = {
  board: Pick<Board, 'id' | 'name' | 'icon'>;
  standings: RankedMember[];
  currentUserId: string;
};

/** One board at a glance: my rank, how many logged today, and who still hasn't. */
export default function BoardSnapshot({ board, standings, currentUserId }: BoardSnapshotProps) {
  const me = standings.find((s) => s.user.id === currentUserId);
  const logged = standings.filter((s) => s.logged_today).length;
  const waiting = standings
    .filter((s) => !s.logged_today)
    .map((s) => (s.user.id === currentUserId ? 'You' : s.user.name));

  return (
    <Link to={`/boards/${board.id}`} className={styles.card}>
      <HexBadge icon={board.icon} />
      <span className={styles.info}>
        <span className={styles.name}>{board.name}</span>
        <span className={styles.meta}>
          {logged} of {standings.length} logged today
        </span>
        <span className={styles.waiting}>
          {waiting.length === 0 ? "Everyone's logged today" : `Still to log: ${waiting.join(', ')}`}
        </span>
      </span>
      {me && (
        <span className={`${styles.rank} ${me.rank === 1 ? styles.first : ''}`}>
          {ordinal(me.rank)}
        </span>
      )}
    </Link>
  );
}
