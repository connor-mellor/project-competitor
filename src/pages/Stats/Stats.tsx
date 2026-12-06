import ActivityBreakdown from '@/components/ActivityBreakdown';
import Header from '@/components/Header';
import Heatmap from '@/components/Heatmap';
import Panel from '@/components/Panel';
import RecentLogs from '@/components/RecentLogs';
import StatTile from '@/components/StatTile';
import { useLoader } from '@/hooks/useLoader';
import { listLogs } from '@/lib/mockDb';
import { toDateString } from '@/lib/dates';
import { activityBreakdown, heatmapWeeks, summarize } from '@/lib/stats';
import styles from './Stats.module.css';

export default function Stats() {
  const today = toDateString();
  const { data: logs } = useLoader(() => listLogs());

  if (!logs) return null;

  const summary = summarize(logs, today);

  return (
    <section className={styles.container}>
      <Header titleSectionOne="MY" titleSectionTwo="STATS" subtitle="The numbers don't lie" />

      <div className={styles.tiles}>
        <StatTile label="Total days" value={summary.total_days} />
        <StatTile label="Current streak" value={summary.current_streak} highlight />
        <StatTile label="Best streak" value={summary.best_streak} />
        <StatTile label="This week" value={summary.this_week} sub="of 7" />
        <StatTile label="This month" value={summary.this_month} />
      </div>

      {logs.length === 0 ? (
        <p className={styles.empty}>No logs yet. Your stats fill in as you log.</p>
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
