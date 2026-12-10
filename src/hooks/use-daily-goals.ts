import { useCallback, useMemo } from 'react';
import { Alert } from 'react-native';

import { auth } from '@/config/firebase';
import { GOAL_TEMPLATES } from '@/constants/goals';
import { useActivity } from '@/context/activity-context';
import { useAuth } from '@/context/auth-context';
import { setGoalCompleted } from '@/service/goal.service';
import type { Goal } from '@/types';

/** Today's goals with their saved completion state. */
export function useDailyGoals() {
  const { requireAuth } = useAuth();
  const { completions, today } = useActivity();

  const goals: Goal[] = useMemo(() => {
    const doneToday = new Set(
      completions.filter((item) => item.day === today).map((item) => item.goalId),
    );
    return GOAL_TEMPLATES.map((goal) => ({ ...goal, completed: doneToday.has(goal.id) }));
  }, [completions, today]);

  const completedCount = goals.filter((goal) => goal.completed).length;
  const progress = Math.round((completedCount / goals.length) * 100);

  const toggleGoal = useCallback(
    (goalId: string) => {
      const goal = goals.find((item) => item.id === goalId);
      if (!goal) return;
      const nextValue = !goal.completed;

      requireAuth(
        () => {
          // Read the uid when the action runs: the person may have just signed in.
          const uid = auth.currentUser?.uid;
          if (!uid) return;

          setGoalCompleted(uid, goal, today, nextValue).catch((error) => {
            console.warn('Could not update goal:', error);
            Alert.alert('Could not save', 'Your goal was not saved. Please try again.');
          });
        },
        { subtitle: 'Sign in or create a free account to save your daily goals.' },
      );
    },
    [goals, requireAuth, today],
  );

  return { goals, completedCount, totalCount: goals.length, progress, toggleGoal };
}
