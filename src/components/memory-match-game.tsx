
import { useEffect, useRef, useState } from 'react';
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
import { COLORS } from '@/constants/palette';
import { useSaveGameResult } from '@/hooks/use-save-game-result';
import { calculateMemoryScore } from '@/utils/stats';

const EMOJIS = ['🧠', '🌈', '🚀', '🌻', '🎨', '🐼', '⭐', '🍀'];

type Card = {
  id: number;
  emoji: string;
};

function createCards(): Card[] {
  const cards = [...EMOJIS, ...EMOJIS].map((emoji, index) => ({
    id: index,
    emoji,
  }));

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
}

type Props = {
  onBack: () => void;
};

export default function MemoryMatchGame({ onBack }: Props) {
  const [cards, setCards] = useState<Card[]>(() => createCards());
  const [selected, setSelected] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const startedAt = useRef<number | null>(null);
  const { status, save, retry, reset } = useSaveGameResult();

  const completed = matched.length === 16;

  // Save the result once, as soon as the last pair is found.
  useEffect(() => {
    if (!completed) return;

    const durationSeconds = startedAt.current
      ? Math.max(1, Math.round((Date.now() - startedAt.current) / 1000))
      : 0;

    void save({
      gameId: 'memory',
      gameTitle: 'Memory Match',
      category: 'Memory',
      score: calculateMemoryScore(moves),
      moves,
      durationSeconds,
    });
  }, [completed, moves, save]);

  useEffect(() => {
    if (selected.length !== 2) return;

    setLocked(true);

    const first = cards.find((card) => card.id === selected[0]);
    const second = cards.find((card) => card.id === selected[1]);

    const isMatch = first?.emoji === second?.emoji;

    const timer = setTimeout(() => {
      if (isMatch) {
        setMatched((previous) => [...previous, ...selected]);
      }

      setSelected([]);
      setLocked(false);
    }, isMatch ? 350 : 850);

    return () => clearTimeout(timer);
  }, [selected, cards]);

  const handleCardPress = (cardId: number) => {
    if (
      locked ||
      selected.includes(cardId) ||
      matched.includes(cardId) ||
      completed
    ) {
      return;
    }

    if (startedAt.current === null) {
      startedAt.current = Date.now();
    }

    setMoves((previous) => previous + 1);
    setSelected((previous) => [...previous, cardId]);
  };

  const restartGame = () => {
    setCards(createCards());
    setSelected([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
    startedAt.current = null;
    reset();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.headerTitle}>
            <Text style={styles.eyebrow}>MEMORY CHALLENGE</Text>
            <Text style={styles.title}>Memory Match 🧠</Text>
          </View>
        </View>

        <View style={styles.introCard}>
          <Text style={styles.introEmoji}>🧩</Text>
          <Text style={styles.introTitle}>Find the matching pairs</Text>
          <Text style={styles.introDescription}>
            Open two cards at a time and find all eight matching pairs.
            Take your time and enjoy the challenge!
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{moves}</Text>
            <Text style={styles.statLabel}>MOVES</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{matched.length / 2}/8</Text>
            <Text style={styles.statLabel}>PAIRS FOUND</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {Math.round((matched.length / 16) * 100)}%
            </Text>
            <Text style={styles.statLabel}>COMPLETED</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${(matched.length / 16) * 100}%` },
            ]}
          />
        </View>

        {completed ? (
          <View style={styles.completeCard}>
            <Text style={styles.completeEmoji}>🎉</Text>
            <Text style={styles.completeTitle}>Wonderful work!</Text>
            <Text style={styles.completeDescription}>
              You found all eight pairs in {moves} moves. Enjoy your achievement!
            </Text>

            <SaveStatusLabel status={status} onRetry={retry} />

            <Pressable style={styles.primaryButton} onPress={restartGame}>
              <Text style={styles.primaryButtonText}>Play Again ↻</Text>
            </Pressable>

            <Pressable style={styles.secondaryButton} onPress={onBack}>
              <Text style={styles.secondaryButtonText}>
                Back to Activities
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.boardHeading}>Find all matching pairs</Text>

            <View style={styles.board}>
              {cards.map((card) => {
                const isVisible =
                  selected.includes(card.id) || matched.includes(card.id);

                const isMatched = matched.includes(card.id);

                return (
                  <Pressable
                    key={card.id}
                    disabled={locked || isMatched}
                    onPress={() => handleCardPress(card.id)}
                    style={[
                      styles.card,
                      isVisible && styles.cardVisible,
                      isMatched && styles.cardMatched,
                    ]}
                  >
                    <Text style={styles.cardEmoji}>
                      {isVisible ? card.emoji : '?'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable style={styles.restartButton} onPress={restartGame}>
              <Text style={styles.restartText}>↻ Restart Game</Text>
            </Pressable>
          </>
        )}

        <Text style={styles.footer}>
          No rush. Enjoy learning at your own pace. 💜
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 45,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    gap: 13,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 32,
    lineHeight: 36,
    color: COLORS.deep,
  },
  headerTitle: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.purple,
    marginBottom: 5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.deep,
  },
  introCard: {
    backgroundColor: COLORS.purple,
    borderRadius: 23,
    padding: 21,
    alignItems: 'center',
    marginBottom: 19,
  },
  introEmoji: {
    fontSize: 37,
    marginBottom: 10,
  },
  introTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },
  introDescription: {
    color: '#EEE7FF',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.deep,
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    marginTop: 5,
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#D8CEED',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 25,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.purple,
    borderRadius: 10,
  },
  boardHeading: {
    fontSize: 16,
    color: COLORS.deep,
    fontWeight: '800',
    marginBottom: 14,
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 11,
  },
  card: {
    width: '23%',
    aspectRatio: 0.88,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E7DFF5',
  },
  cardVisible: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.purple,
  },
  cardMatched: {
    backgroundColor: '#DDF2E5',
    borderColor: '#8BC9A1',
  },
  cardEmoji: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.purple,
  },
  restartButton: {
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 23,
    paddingVertical: 13,
    marginTop: 23,
  },
  restartText: {
    color: COLORS.purple,
    fontWeight: '800',
    fontSize: 13,
  },
  completeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
  },
  completeEmoji: {
    fontSize: 55,
    marginBottom: 13,
  },
  completeTitle: {
    color: COLORS.deep,
    fontSize: 24,
    fontWeight: '900',
  },
  completeDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 22,
  },
  primaryButton: {
    backgroundColor: COLORS.purple,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  secondaryButton: {
    paddingVertical: 14,
  },
  secondaryButtonText: {
    color: COLORS.purple,
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 25,
  },
});
