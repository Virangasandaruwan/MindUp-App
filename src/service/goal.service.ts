import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type { ActivityCategory, GoalCompletion, GoalTemplate } from '@/types';

const MAX_COMPLETIONS = 500;

const completionsCollection = (uid: string) => collection(db, 'users', uid, 'goalCompletions');

/** One document per goal per day, so toggling twice can never double count. */
export const completionId = (day: string, goalId: string) => `${day}_${goalId}`;

/** Marks a goal done (or not done) for the given day. */
export async function setGoalCompleted(
  uid: string,
  goal: GoalTemplate,
  day: string,
  completed: boolean,
): Promise<void> {
  const ref = doc(completionsCollection(uid), completionId(day, goal.id));

  if (!completed) {
    await deleteDoc(ref);
    return;
  }

  await setDoc(ref, {
    goalId: goal.id,
    category: goal.category,
    day,
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  });
}

/** Live list of every goal the user has completed (newest first). */
export function subscribeToGoalCompletions(
  uid: string,
  onData: (completions: GoalCompletion[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(
    completionsCollection(uid),
    orderBy('createdAtMs', 'desc'),
    limit(MAX_COMPLETIONS),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            goalId: String(data.goalId ?? ''),
            category: data.category as ActivityCategory,
            day: String(data.day ?? ''),
            createdAtMs: Number(data.createdAtMs ?? 0),
          };
        }),
      );
    },
    onError,
  );
}
