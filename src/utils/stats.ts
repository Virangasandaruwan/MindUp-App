import type { AchievementId } from '@/constants/achievements';
import type { ActivityCategory, GameResult, GoalCompletion } from '@/types';

import { addDays, toDayKey } from './date';

export const PROGRESS_CATEGORIES = ['Thinking', 'Memory', 'Creativity', 'Relaxation'] as const;
export type ProgressCategory = (typeof PROGRESS_CATEGORIES)[number];

/** Number of sessions in the last 30 days that fills a category bar to 100%. */
export const CATEGORY_TARGET_SESSIONS = 10;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface ChartPoint {
  day: string;
  /** Bar height, 0-100. */
  value: number;
  count: number;
}

export interface CategoryStat {
  sessions: number;
  progress: number;
}

export interface Summary {
  activities: number;
  totalSeconds: number;
  daysActive: number;
  streak: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Memory Match: a perfect game flips 16 cards (8 pairs x 2). */
export function calculateMemoryScore(moves: number): number {
  return clamp(100 - Math.max(0, moves - 16) * 2, 10, 100);
}

/** Number Puzzle: fewer moves and less time means a higher score. */
export function calculatePuzzleScore(moves: number, seconds: number): number {
  return clamp(Math.round(100 - Math.max(0, moves - 20) - seconds / 6), 10, 100);
}

/** How many activities (games + goals) happened on each day. */
export function countActivitiesByDay(
  results: GameResult[],
  completions: GoalCompletion[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of [...results, ...completions]) {
    counts.set(item.day, (counts.get(item.day) ?? 0) + 1);
  }
  return counts;
}

/** Consecutive active days ending today (or yesterday if today is still empty). */
export function calculateStreak(activeDays: Set<string>, now: Date = new Date()): number {
  let cursor = now;
  if (!activeDays.has(toDayKey(cursor))) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (activeDays.has(toDayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function buildSummary(
  results: GameResult[],
  completions: GoalCompletion[],
  now: Date = new Date(),
): Summary {
  const counts = countActivitiesByDay(results, completions);
  const activeDays = new Set(counts.keys());
  return {
    activities: results.length + completions.length,
    totalSeconds: results.reduce((sum, item) => sum + item.durationSeconds, 0),
    daysActive: activeDays.size,
    streak: calculateStreak(activeDays, now),
  };
}

function toBars(points: { day: string; count: number }[]): ChartPoint[] {
  const max = Math.max(...points.map((point) => point.count), 0);
  return points.map((point) => ({
    day: point.day,
    count: point.count,
    // Empty days keep a small stub so the chart never looks broken.
    value: max === 0 ? 4 : Math.max(4, Math.round((point.count / max) * 100)),
  }));
}

/** Last 7 days, oldest first, ending today. */
export function buildWeekChart(
  results: GameResult[],
  completions: GoalCompletion[],
  now: Date = new Date(),
): ChartPoint[] {
  const counts = countActivitiesByDay(results, completions);
  const points = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = addDays(now, -offset);
    points.push({
      day: WEEKDAYS[date.getDay()],
      count: counts.get(toDayKey(date)) ?? 0,
    });
  }
  return toBars(points);
}

/** Last 4 weeks (W4 is the most recent 7 days). */
export function buildMonthChart(
  results: GameResult[],
  completions: GoalCompletion[],
  now: Date = new Date(),
): ChartPoint[] {
  const counts = countActivitiesByDay(results, completions);
  const points = [];
  for (let week = 0; week < 4; week++) {
    let count = 0;
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const offset = 27 - week * 7 - dayIndex;
      count += counts.get(toDayKey(addDays(now, -offset))) ?? 0;
    }
    points.push({ day: `W${week + 1}`, count });
  }
  return toBars(points);
}

/** Sessions and bar progress per category over the last 30 days. */
export function buildCategoryStats(
  results: GameResult[],
  completions: GoalCompletion[],
  now: Date = new Date(),
): Record<ProgressCategory, CategoryStat> {
  const cutoff = toDayKey(addDays(now, -29));
  const sessions: Record<string, number> = {};

  const add = (category: ActivityCategory, day: string) => {
    if (day < cutoff) return;
    sessions[category] = (sessions[category] ?? 0) + 1;
  };
  results.forEach((item) => add(item.category, item.day));
  completions.forEach((item) => add(item.category, item.day));

  const stats = {} as Record<ProgressCategory, CategoryStat>;
  for (const category of PROGRESS_CATEGORIES) {
    const count = sessions[category] ?? 0;
    stats[category] = {
      sessions: count,
      progress: Math.min(100, Math.round((count / CATEGORY_TARGET_SESSIONS) * 100)),
    };
  }
  return stats;
}

export function getUnlockedAchievements(
  results: GameResult[],
  completions: GoalCompletion[],
  streak: number,
): Set<AchievementId> {
  const unlocked = new Set<AchievementId>();

  if (results.length + completions.length > 0) unlocked.add('first-steps');
  if (results.some((item) => item.gameId === 'logic')) unlocked.add('logic-explorer');
  if (results.some((item) => item.gameId === 'memory')) unlocked.add('memory-master');
  if (
    results.some((item) => item.category === 'Creativity') ||
    completions.some((item) => item.category === 'Creativity')
  ) {
    unlocked.add('creative-mind');
  }
  if (completions.some((item) => item.category === 'Human Values')) {
    unlocked.add('kind-heart');
  }
  if (streak >= 3) unlocked.add('streak-starter');

  return unlocked;
}

/** Whole minutes played on the given day. */
export function minutesPlayedOn(results: GameResult[], day: string): number {
  const seconds = results
    .filter((item) => item.day === day)
    .reduce((sum, item) => sum + item.durationSeconds, 0);
  return Math.round(seconds / 60);
}
