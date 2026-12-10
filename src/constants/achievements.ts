export type AchievementId =
  | 'first-steps'
  | 'logic-explorer'
  | 'memory-master'
  | 'creative-mind'
  | 'kind-heart'
  | 'streak-starter';

export interface AchievementMeta {
  id: AchievementId;
  icon: string;
  title: string;
  description: string;
}

/** Display info only. Unlock rules live in utils/stats.ts. */
export const ACHIEVEMENTS: AchievementMeta[] = [
  { id: 'first-steps', icon: '🌱', title: 'First Steps', description: 'Completed your first activity' },
  { id: 'logic-explorer', icon: '🧩', title: 'Logic Explorer', description: 'Finished a logic puzzle' },
  { id: 'memory-master', icon: '🧠', title: 'Memory Master', description: 'Finished a memory game' },
  { id: 'creative-mind', icon: '🎨', title: 'Creative Mind', description: 'Completed a creative goal' },
  { id: 'kind-heart', icon: '💜', title: 'Kind Heart', description: 'Completed a kindness goal' },
  { id: 'streak-starter', icon: '🔥', title: 'Streak Starter', description: 'Stayed active 3 days in a row' },
];
