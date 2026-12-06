import { getBoardMembers, listLogs } from './mockDb';
import { toDateString } from './dates';
import { boardPeriodEnd, rankMembers, type RankedMember } from './stats';
import type { Board } from './types';

/** Loads a board's members and logs and ranks them (rules in docs/data-model.md). */
export async function getStandings(
  board: Pick<Board, 'id' | 'starts_at' | 'ends_at'>
): Promise<RankedMember[]> {
  const today = toDateString();
  const [members, logs] = await Promise.all([
    getBoardMembers(board.id),
    listLogs({ boardId: board.id, from: board.starts_at, to: boardPeriodEnd(board, today) }),
  ]);
  return rankMembers(
    board,
    members.map((m) => m.user),
    logs,
    today
  );
}
