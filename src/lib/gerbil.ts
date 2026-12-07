/** The gerbil's voice: short, dry, deadpan. See docs/design.md ("The gerbil has a voice"). */

export type GerbilMood = 'fresh' | 'logged' | 'onFire' | 'atRisk' | 'slacking';

export interface GerbilContext {
  loggedToday: boolean;
  /** Current streak in days (counts yesterday if today isn't logged yet). */
  streak: number;
  /** Days since the last log, or null if never logged. */
  daysSinceLast: number | null;
}

/** On-fire threshold: a streak this long (including today) earns the hype lines. */
export const ON_FIRE_STREAK = 5;

export function gerbilMood({ loggedToday, streak, daysSinceLast }: GerbilContext): GerbilMood {
  if (loggedToday) return streak >= ON_FIRE_STREAK ? 'onFire' : 'logged';
  if (daysSinceLast === null) return 'fresh';
  if (streak > 0) return 'atRisk';
  return 'slacking';
}

// {n} = streak, {d} = days since last log.
export const GERBIL_LINES: Record<GerbilMood, readonly string[]> = {
  fresh: [
    'Day one. The gerbil believes in you.',
    'Every streak starts with a single squat.',
    'Log one workout. That’s the whole ask.',
  ],
  logged: [
    'Logged. The gerbil approves.',
    'That’s today sorted. Hydrate.',
    'Seeds earned. Rest those legs.',
  ],
  onFire: [
    '{n} days straight. The gerbil is quietly impressed.',
    'The wheel spins. You spin it.',
    'Unstoppable. Mildly concerning. Keep going.',
  ],
  atRisk: [
    '{n}-day streak on the line. No pressure.',
    'The gerbil did its reps. Your move.',
    'Yesterday you showed up. Today is watching.',
  ],
  slacking: [
    '{d} days off. The gerbil has noted your absence.',
    'The barbell misses you. So does the gerbil.',
    'No judgement. Some judgement. Go train.',
  ],
};

/** Small stable string hash (FNV-1a) so the same seed picks the same line. */
function hash(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Picks a line for the mood. The same `seed` (e.g. date + user id) gives the same line all day;
 * `offset` steps to the next line (tapping the gerbil).
 */
export function gerbilLine(ctx: GerbilContext, seed: string, offset = 0): string {
  const lines = GERBIL_LINES[gerbilMood(ctx)];
  const line = lines[(hash(seed) + offset) % lines.length];
  return line.replace('{n}', String(ctx.streak)).replace('{d}', String(ctx.daysSinceLast ?? 0));
}

/** One-liners for quiet places. Fixed, so empty states stay predictable. */
export const GERBIL_EMPTY = {
  boards: 'The gerbil trains alone. Start a board or join one.',
  stats: 'Nothing to count yet. The gerbil is waiting.',
} as const;

/** Nudge on a board when members have gone quiet (≥ 2 days since their last log). */
export function gerbilQuietNudge(names: string[]): string | null {
  if (names.length === 0) return null;
  if (names.length === 1) return `${names[0]}, the gerbil has noted your absence.`;
  const list = `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `${list}: the gerbil has noted your absence.`;
}
