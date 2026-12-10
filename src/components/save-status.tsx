import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS } from '@/constants/palette';
import type { SaveStatus } from '@/hooks/use-save-game-result';

type Props = {
  status: SaveStatus;
  onRetry: () => void;
};

/** Small line under the "game complete" card that shows whether the result was saved. */
export default function SaveStatusLabel({ status, onRetry }: Props) {
  if (status === 'idle') return null;

  if (status === 'error') {
    return (
      <Pressable onPress={onRetry} accessibilityRole="button" hitSlop={10}>
        <Text style={[styles.text, styles.error]}>
          Couldn’t save your result. Tap to try again.
        </Text>
      </Pressable>
    );
  }

  return (
    <Text style={styles.text}>
      {status === 'saving' ? 'Saving your result…' : 'Saved to your progress ✓'}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 14,
  },
  error: {
    color: COLORS.danger,
  },
});
