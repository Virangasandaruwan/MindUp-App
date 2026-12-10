import { useMemo } from 'react';

import { useActivity } from '@/context/activity-context';
import {
  buildCategoryStats,
  buildMonthChart,
  buildSummary,
  buildWeekChart,
  getUnlockedAchievements,
  minutesPlayedOn,
} from '@/utils/stats';

/** Everything the Home, Progress and Profile screens show, derived from Firestore data. */
export function useProgressStats() {
  const { results, completions, today } = useActivity();

  return useMemo(() => {
    // Derived from `today` so the stats refresh at midnight.
    const now = new Date(`${today}T12:00:00`);
    const summary = buildSummary(results, completions, now);

    return {
      summary,
      weekChart: buildWeekChart(results, completions, now),
      monthChart: buildMonthChart(results, completions, now),
      categoryStats: buildCategoryStats(results, completions, now),
      unlockedAchievements: getUnlockedAchievements(results, completions, summary.streak),
      todayMinutes: minutesPlayedOn(results, today),
      gamesPlayed: results.length,
    };
  }, [results, completions, today]);
}
