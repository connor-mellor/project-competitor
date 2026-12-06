import { useState, useEffect, useCallback, useRef } from 'react';
import {
  addSession,
  getLatestSeason,
  getMembers,
  getSessions,
  removeTodaysSession,
} from '@/lib/mockDb';
import styles from './Board.module.css';
import Entry from '@/components/Entry';

interface BoardMember {
  id: number;
  rank: number;
  name: string;
  icon: string;
  days: number;
}

export default function Board() {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchBoard = useCallback(async () => {
    const season = await getLatestSeason();
    const memberRows = await getMembers();
    const sessionRows = await getSessions(season?.starts_at, season?.ends_at);

    const daysByMember = new Map<number, Set<string>>();
    for (const s of sessionRows) {
      const day = s.logged_at.slice(0, 10);
      if (!daysByMember.has(s.member_id)) {
        daysByMember.set(s.member_id, new Set());
      }
      daysByMember.get(s.member_id)!.add(day);
    }

    const ranked = memberRows
      .map((m) => ({
        id: m.id,
        name: m.name,
        icon: m.icon ?? '💪',
        days: daysByMember.get(m.id)?.size ?? 0,
      }))
      .sort((a, b) => b.days - a.days)
      .map((m, i) => ({ ...m, rank: i + 1 }));

    if (mountedRef.current) {
      setMembers(ranked);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  async function handleAdd(memberId: number) {
    await addSession(memberId);
    fetchBoard();
  }

  async function handleSubtract(memberId: number) {
    if (await removeTodaysSession(memberId)) fetchBoard();
  }

  if (loading) {
    return <div className={styles.board}>Loading…</div>;
  }

  return (
    <div className={styles.board}>
      {members
        .filter((m) => m.name.toLowerCase() !== 'admin') // temp remove admin from board display
        .map((member) => (
          <Entry key={member.id} member={member} onAdd={handleAdd} onSubtract={handleSubtract} />
        ))}
    </div>
  );
}
