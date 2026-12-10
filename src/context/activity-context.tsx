import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/context/auth-context';
import { subscribeToGoalCompletions } from '@/service/goal.service';
import { subscribeToGameResults } from '@/service/score.service';
import { DEFAULT_PROFILE, subscribeToUserProfile } from '@/service/user.service';
import type { GameResult, GoalCompletion, UserProfile } from '@/types';
import { toDayKey } from '@/utils/date';

interface ActivityContextValue {
  /** Today's local day key (updates after midnight). */
  today: string;
  profile: UserProfile;
  results: GameResult[];
  completions: GoalCompletion[];
  isLoading: boolean;
  error: string | null;
}

interface Store {
  uid: string | null;
  profile: UserProfile | null;
  results: GameResult[] | null;
  completions: GoalCompletion[] | null;
  error: string | null;
}

const EMPTY_RESULTS: GameResult[] = [];
const EMPTY_COMPLETIONS: GoalCompletion[] = [];

const emptyStore = (uid: string | null): Store => ({
  uid,
  profile: null,
  results: null,
  completions: null,
  error: null,
});

const ActivityContext = createContext<ActivityContextValue | undefined>(undefined);

/**
 * Subscribes once to the signed-in user's profile, game results and goal
 * completions in Firestore and shares them with every screen.
 */
export function ActivityProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [store, setStore] = useState<Store>(() => emptyStore(null));
  const [today, setToday] = useState(() => toDayKey());

  useEffect(() => {
    if (!uid) return;

    const patch = (changes: Partial<Store>) =>
      setStore((previous) => ({
        ...(previous.uid === uid ? previous : emptyStore(uid)),
        ...changes,
      }));

    const onError = (error: Error) => {
      console.warn('Firestore subscription failed:', error);
      patch({ error: 'We could not load your saved data. Please check your connection.' });
    };

    const unsubscribers = [
      subscribeToUserProfile(uid, (profile) => patch({ profile, error: null }), onError),
      subscribeToGameResults(uid, (results) => patch({ results, error: null }), onError),
      subscribeToGoalCompletions(
        uid,
        (completions) => patch({ completions, error: null }),
        onError,
      ),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [uid]);

  // Roll "today" over at midnight, including when the app returns from background.
  useEffect(() => {
    const refresh = () => setToday(toDayKey());
    const interval = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  // Data that belongs to a previous user is never exposed to the current one.
  const current = store.uid === uid ? store : emptyStore(uid);

  const value: ActivityContextValue = {
    today,
    profile: current.profile ?? DEFAULT_PROFILE,
    results: current.results ?? EMPTY_RESULTS,
    completions: current.completions ?? EMPTY_COMPLETIONS,
    isLoading:
      uid !== null &&
      current.error === null &&
      (current.profile === null || current.results === null || current.completions === null),
    error: current.error,
  };

  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
}

export function useActivity(): ActivityContextValue {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within an ActivityProvider.');
  }
  return context;
}
