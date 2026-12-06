import type { ActivityType } from '@/lib/types';

export interface ActivityMeta {
  label: string;
  icon: string;
}

export const ACTIVITIES: Record<ActivityType, ActivityMeta> = {
  gym: { label: 'Gym', icon: '🏋️' },
  run: { label: 'Run', icon: '🏃' },
  walk: { label: 'Walk', icon: '🚶' },
  cycle: { label: 'Cycle', icon: '🚴' },
  swim: { label: 'Swim', icon: '🏊' },
  sport: { label: 'Sport', icon: '⚽' },
  class: { label: 'Class', icon: '🤸' },
  yoga: { label: 'Yoga', icon: '🧘' },
  other: { label: 'Other', icon: '💪' },
};
