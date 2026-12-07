import { useSearchParams } from 'react-router-dom';
import ActivityBreakdown from '@/components/ActivityBreakdown';
import Header from '@/components/Header';
import Heatmap from '@/components/Heatmap';
import Panel from '@/components/Panel';
import RecentLogs from '@/components/RecentLogs';
import StatTile from '@/components/StatTile';
import { useAuth } from '@/hooks/AuthContext';
import { useLoader } from '@/hooks/useLoader';
import { listLogs, listMyBoards } from '@/lib/mockDb';
import { getStandings } from '@/lib/standings';
import { toDateString } from '@/lib/dates';
import { ordinal } from '@/lib/format';
import { activityBreakdown, boardPeriodEnd, heatmapWeeks, summarize } from '@/lib/stats';
import styles from './Stats.module.css';

export default function Stats() {
  const today = toDateString();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const boardId = params.get('board');

  const { data } = useLoader(async () => {
    const boards = await listMyBoards();
    const board = boards.find((b) => b.id === boardId) ?? null;
    if (!board) {
      return { boards, board: null, logs: await listLogs(), rank: null, unknownBoard: !!boardId };
    }
    const [logs, standings] = await Promise.all([
      listLogs({
        boardId: board.id,
        userId: user?.id,
        from: board.starts_at,
        to: boardPeriodEnd(board, today),
      }),
      getStandings(board),
    ]);
    const me = standings.find((s) => s.user.id === user?.id);
    const rank = me ? { rank: me.rank, of: standings.length } : null;
    return { boards, board, logs, rank, unknownBoard: false };
  }, `${boardId}:${user?.id}`);

  const header = <Header kicker="The numbers don't lie" title="My stats" />;
  if (!data) return <section className={styles.container}>{header}</section>;

  const { boards, board, logs, rank, unknownBoard } = data;
  const summary = summarize(logs, today);

  function selectBoard(id: string) {
    setParams(id ? { board: id } : {}, { replace: true });
  }

  return (
    <section className={styles.container}>
      {header}

      {boards.length > 0 && (
        <div className={styles.filter}>
          <label htmlFor="stats-board" className={styles.filterLabel}>
            Showing
          </label>
          <select
            id="stats-board"
            className={styles.select}
            value={unknownBoard ? '' : (boardId ?? '')}
            onChange={(e) => selectBoard(e.target.value)}
          >
            <option value="">All my logs</option>
            {boards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.icon} {b.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {unknownBoard && (
        <p role="alert" className={styles.notice}>
          That board isn't one of yours. Showing all your logs.
        </p>
      )}

      <div className={styles.tiles}>
        {rank && (
          <StatTile label="Board rank" value={ordinal(rank.rank)} sub={`of ${rank.of}`} highlight />
        )}
        <StatTile label={board ? 'Days on board' : 'Total days'} value={summary.total_days} />
        <StatTile label="Current streak" value={summary.current_streak} highlight={!rank} />
        <StatTile label="Best streak" value={summary.best_streak} />
        <StatTile label="This week" value={summary.this_week} sub="of 7" />
        <StatTile label="This month" value={summary.this_month} />
      </div>

      {logs.length === 0 ? (
        <p className={styles.empty}>
          {board ? 'No logs on this board yet.' : 'No logs yet. Your stats fill in as you log.'}
        </p>
      ) : (
        <>
          <Panel title="Last 12 weeks">
            <Heatmap weeks={heatmapWeeks(logs, today)} />
          </Panel>
          <Panel title="Activities">
            <ActivityBreakdown rows={activityBreakdown(logs)} />
          </Panel>
          <Panel title="Recent">
            <RecentLogs logs={logs.slice(0, 10)} today={today} />
          </Panel>
        </>
      )}
    </section>
  );
}
