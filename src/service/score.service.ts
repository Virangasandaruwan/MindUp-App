import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type { ActivityCategory, GameId, GameResult, GameResultInput } from '@/types';
import { toDayKey } from '@/utils/date';

const MAX_RESULTS = 500;

const resultsCollection = (uid: string) => collection(db, 'users', uid, 'gameResults');

/** Stores a finished game for the user. */
export async function saveGameResult(uid: string, input: GameResultInput): Promise<void> {
  const now = new Date();
  await addDoc(resultsCollection(uid), {
    ...input,
    day: toDayKey(now),
    createdAtMs: now.getTime(),
    createdAt: serverTimestamp(),
  });
}

/** Live list of the user's most recent game results (newest first). */
export function subscribeToGameResults(
  uid: string,
  onData: (results: GameResult[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(resultsCollection(uid), orderBy('createdAtMs', 'desc'), limit(MAX_RESULTS));

  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            gameId: data.gameId as GameId,
            gameTitle: String(data.gameTitle ?? ''),
            category: data.category as ActivityCategory,
            score: Number(data.score ?? 0),
            moves: Number(data.moves ?? 0),
            durationSeconds: Number(data.durationSeconds ?? 0),
            day: String(data.day ?? ''),
            createdAtMs: Number(data.createdAtMs ?? 0),
          };
        }),
      );
    },
    onError,
  );
}
