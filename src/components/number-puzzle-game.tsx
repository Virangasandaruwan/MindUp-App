
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SaveStatusLabel from '@/components/save-status';
import { COLORS as BASE_COLORS } from '@/constants/palette';
import { useSaveGameResult } from '@/hooks/use-save-game-result';
import { calculatePuzzleScore } from '@/utils/stats';

const COLORS = BASE_COLORS;

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0];

type Props = {
  onBack: () => void;
};

function getNeighbours(index: number): number[] {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const result: number[] = [];

  if (row > 0) result.push(index - 3);
  if (row < 2) result.push(index + 3);
  if (col > 0) result.push(index - 1);
  if (col < 2) result.push(index + 1);

  return result;
}

function createPuzzle(): number[] {
  const board = [...SOLVED_BOARD];
  let blankIndex = 8;
  let previousBlank = -1;

  for (let i = 0; i < 12; i++) {
    const options = getNeighbours(blankIndex).filter(
      (index) => index !== previousBlank,
    );

    const nextIndex =
      options[Math.floor(Math.random() * options.length)];

    board[blankIndex] = board[nextIndex];
    board[nextIndex] = 0;

    previousBlank = blankIndex;
    blankIndex = nextIndex;
  }

  if (board.every((value, index) => value === SOLVED_BOARD[index])) {
    return createPuzzle();
  }

  return board;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining,
  ).padStart(2, '0')}`;
}

export default function NumberPuzzleGame({ onBack }: Props) {
  const [board, setBoard] = useState<number[]>(() => createPuzzle());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);
  const { status, save, retry, reset } = useSaveGameResult();

  // Save the result once, as soon as the puzzle is solved.
  useEffect(() => {
    if (!won) return;

    void save({
      gameId: 'logic',
      gameTitle: 'Number Puzzle',
      category: 'Thinking',
      score: calculatePuzzleScore(moves, seconds),
      moves,
      durationSeconds: seconds,
    });
  }, [won, moves, seconds, save]);

  useEffect(() => {
    if (!started || won) return;

    const timer = setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [started, won]);

  const restartGame = () => {
    setBoard(createPuzzle());
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setWon(false);
    reset();
  };

  const handleTilePress = (index: number) => {
    if (won) return;

    const blankIndex = board.indexOf(0);
    const neighbours = getNeighbours(blankIndex);

    if (!neighbours.includes(index)) return;

    const nextBoard = [...board];

    nextBoard[blankIndex] = nextBoard[index];
    nextBoard[index] = 0;

    setBoard(nextBoard);
    setMoves((current) => current + 1);
    setStarted(true);

    const isSolved = nextBoard.every(
      (value, position) => value === SOLVED_BOARD[position],
    );

    if (isSolved) {
      setWon(true);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
      >
        <View style={styles.header}>
          <Pressable
            onPress={onBack}
            hitSlop={15}
            accessibilityRole="button"
            accessibilityLabel="Go back to games"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>LOGIC CHALLENGE</Text>
            <Text style={styles.title}>Number Puzzle 🔢</Text>
          </View>

          <Pressable
            onPress={restartGame}
            hitSlop={15}
            accessibilityRole="button"
            accessibilityLabel="Restart puzzle"
            style={({ pressed }) => [
              styles.restartIconButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.restartIcon}>↻</Text>
          </Pressable>
        </View>

        <View style={styles.introCard}>
          <Text style={styles.introEmoji}>🧩</Text>

          <Text style={styles.introTitle}>
            Put the numbers in order!
          </Text>

          <Text style={styles.introDescription}>
            Move the numbered tiles into the correct order. Tap a tile
            next to the empty space to move it.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{moves}</Text>
            <Text style={styles.statLabel}>MOVES</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {formatTime(seconds)}
            </Text>
            <Text style={styles.statLabel}>TIME</Text>
          </View>
        </View>

        <View style={styles.board}>
          {board.map((number, index) => (
            <Pressable
              key={index}
              disabled={number === 0 || won}
              onPress={() => handleTilePress(index)}
              accessibilityRole="button"
              accessibilityLabel={
                number === 0 ? 'Empty space' : `Tile ${number}`
              }
              style={({ pressed }) => [
                styles.tile,
                number === 0 && styles.emptyTile,
                pressed && styles.tilePressed,
              ]}
            >
              {number !== 0 && (
                <Text style={styles.tileNumber}>{number}</Text>
              )}
            </Pressable>
          ))}
        </View>

        {won ? (
          <View style={styles.winCard}>
            <Text style={styles.winEmoji}>🎉</Text>

            <Text style={styles.winTitle}>
              Puzzle Completed!
            </Text>

            <Text style={styles.winDescription}>
              Great work! You arranged all the numbers correctly.
            </Text>

            <Text style={styles.winStats}>
              {moves} moves • {formatTime(seconds)}
            </Text>

            <SaveStatusLabel status={status} onRetry={retry} />

            <Pressable
              onPress={restartGame}
              hitSlop={10}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>
                Play Again
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.tipCard}>
              <Text style={styles.tipEmoji}>💡</Text>

              <Text style={styles.tipText}>
                Arrange the numbers from 1 to 8, leaving the empty
                space at the bottom-right corner.
              </Text>
            </View>

            <Pressable
              onPress={restartGame}
              hitSlop={10}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>
                ↻ Restart Puzzle
              </Text>
            </Pressable>
          </>
        )}

        <Text style={styles.footer}>
          Take your time. Every move is a new opportunity. 💜
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
    zIndex: 10,
    elevation: 10,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    elevation: 5,
  },
  backText: {
    color: COLORS.deep,
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 4,
  },
  title: {
    color: COLORS.deep,
    fontSize: 21,
    fontWeight: '800',
  },
  restartIconButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    elevation: 5,
  },
  restartIcon: {
    color: COLORS.purple,
    fontSize: 32,
    fontWeight: '700',
  },
  introCard: {
    backgroundColor: COLORS.purple,
    borderRadius: 23,
    padding: 19,
    alignItems: 'center',
    marginBottom: 16,
  },
  introEmoji: {
    fontSize: 31,
    marginBottom: 8,
  },
  introTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  introDescription: {
    color: '#EEE7FF',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.deep,
    fontSize: 21,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 4,
  },
  board: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 350,
    alignSelf: 'center',
    backgroundColor: '#D8CCF1',
    borderRadius: 22,
    padding: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
    marginBottom: 17,
  },
  tile: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  emptyTile: {
    backgroundColor: '#C8B8E8',
    elevation: 0,
  },
  tilePressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  tileNumber: {
    color: COLORS.deep,
    fontSize: 29,
    fontWeight: '800',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softPurple,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  tipEmoji: {
    fontSize: 22,
  },
  tipText: {
    flex: 1,
    color: COLORS.deep,
    fontSize: 11,
    lineHeight: 17,
  },
  winCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
  },
  winEmoji: {
    fontSize: 35,
    marginBottom: 5,
  },
  winTitle: {
    color: COLORS.success,
    fontSize: 20,
    fontWeight: '800',
  },
  winDescription: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 18,
  },
  winStats: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
  },
  primaryButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 30,
    marginTop: 15,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryButton: {
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 14,
  },
  secondaryButtonText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 20,
  },
  pressed: {
    opacity: 0.75,
  },
});
