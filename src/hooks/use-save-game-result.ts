import { useCallback, useRef, useState } from 'react';

import { useAuth } from '@/context/auth-context';
import { saveGameResult } from '@/service/score.service';
import type { GameResultInput } from '@/types';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** Saves a finished game once, and lets the player retry if it fails. */
export function useSaveGameResult() {
  const { user } = useAuth();
  const [status, setStatus] = useState<SaveStatus>('idle');
  const busy = useRef(false);
  const lastInput = useRef<GameResultInput | null>(null);

  const save = useCallback(
    async (input: GameResultInput) => {
      if (!user || busy.current) return;

      busy.current = true;
      lastInput.current = input;
      setStatus('saving');

      try {
        await saveGameResult(user.uid, input);
        setStatus('saved');
      } catch (error) {
        console.warn('Could not save game result:', error);
        busy.current = false; // allow a retry
        setStatus('error');
      }
    },
    [user],
  );

  const retry = useCallback(() => {
    if (lastInput.current) {
      void save(lastInput.current);
    }
  }, [save]);

  /** Call when a new round starts. */
  const reset = useCallback(() => {
    busy.current = false;
    lastInput.current = null;
    setStatus('idle');
  }, []);

  return { status, save, retry, reset };
}
