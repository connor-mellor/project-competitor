import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { listMyBoards } from '@/lib/mockDb';
import type { BoardSummary } from '@/lib/types';
import styles from './MyBoards.module.css';

// Interim list — the full boards page is roadmap task M1-1.
export default function MyBoards() {
  const [boards, setBoards] = useState<BoardSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listMyBoards().then((rows) => {
      if (!cancelled) setBoards(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className={styles.myBoardsContainer}>
      <Header titleSectionOne="MY" titleSectionTwo="BOARDS" subtitle="Who's putting in the work" />
      <ul className={styles.list}>
        {boards?.map((b) => (
          <li key={b.id} className={styles.row}>
            <span>
              {b.icon} {b.name}
            </span>
            <span className={styles.meta}>{b.member_count} members</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
