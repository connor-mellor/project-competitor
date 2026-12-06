// MyBoards.tsx
import styles from './MyBoards.module.css';

import Header from '@/components/Header';
import TotalSessions from '@/components/TotalSession';
import CountdownBar from '@/components/CountdownBar';
import Board from '@/components/Board';

import { useState } from 'react';

type Tab = 'all' | 'weekly';

export default function MyBoards() {
  const [tab, setTab] = useState<Tab>('all');

  return (
    <section className={styles.myBoardsContainer}>
      <Header
        titleSectionOne="MY"
        titleSectionTwo="BOARDS"
        subtitle="Who's actually putting in the work"
      />
      <div className={styles.totalSessionsContainer}>
        <TotalSessions />
        <p>days logged collectively this season</p>
      </div>
      <CountdownBar />
      <div className={styles.tabs} role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'all'}
          className={`${styles.tabButton} ${tab === 'all' ? styles.active : ''}`}
          onClick={() => setTab('all')}
        >
          All Time
        </button>
        <button
          role="tab"
          aria-selected={tab === 'weekly'}
          className={`${styles.tabButton} ${tab === 'weekly' ? styles.active : ''}`}
          onClick={() => setTab('weekly')}
        >
          This Week
        </button>
      </div>
      <Board />
    </section>
  );
}
