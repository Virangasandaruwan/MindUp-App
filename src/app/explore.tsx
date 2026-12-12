
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CreativeWorldGame from '@/components/creative-world-game';
import MemoryMatchGame from '@/components/memory-match-game';
import MindfulMomentsGame from '@/components/mindful-moments-game';
import NumberPuzzleGame from '@/components/number-puzzle-game';
import { COLORS } from '@/constants/palette';
import { useAuth } from '@/context/auth-context';

type Category = 'All' | 'Memory' | 'Logic' | 'Creativity' | 'Relaxation';

const categories: { id: Category; label: string; emoji: string }[] = [
  { id: 'All', label: 'All', emoji: '✨' },
  { id: 'Memory', label: 'Memory', emoji: '🧠' },
  { id: 'Logic', label: 'Logic', emoji: '💡' },
  { id: 'Creativity', label: 'Creativity', emoji: '🎨' },
  { id: 'Relaxation', label: 'Relaxation', emoji: '🌿' },
];

const games = [
  {
    id: 'memory',
    title: 'Memory Match',
    description: 'Train your memory with a fun matching challenge.',
    category: 'Memory',
    emoji: '🧩',
    duration: '5 min',
    level: 'Easy',
    color: '#F3E8FF',
  },
  {
    id: 'logic',
    title: 'Number Puzzle',
    description: 'Discover patterns and solve interesting puzzles.',
    category: 'Logic',
    emoji: '🔢',
    duration: '10 min',
    level: 'Medium',
    color: '#E5E9FF',
  },
  {
    id: 'creativity',
    title: 'Creative World',
    description: 'Explore ideas and let your imagination grow.',
    category: 'Creativity',
    emoji: '🎨',
    duration: '8 min',
    level: 'Easy',
    color: '#FFEBD9',
  },
  {
    id: 'relaxation',
    title: 'Mindful Moments',
    description: 'Take a peaceful break and enjoy a calm moment.',
    category: 'Relaxation',
    emoji: '🌿',
    duration: '5 min',
    level: 'Easy',
    color: '#E0F2E9',
  },
];

export default function GamesScreen() {
  const { requireAuth } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [showMemoryGame, setShowMemoryGame] = useState(false);
  const [showNumberPuzzle, setShowNumberPuzzle] = useState(false);
  const [showCreativeWorld, setShowCreativeWorld] = useState(false);
  const [showMindfulMoments, setShowMindfulMoments] = useState(false);

  const filteredGames =
    selectedCategory === 'All'
      ? games
      : games.filter((game) => game.category === selectedCategory);

  const handleStart = (gameTitle: string) => {
    if (gameTitle === 'Memory Match') {
      requireAuth(
        () => setShowMemoryGame(true),
        {
          subtitle:
            'Sign in or create a free account to play Memory Match and save your progress.',
        },
      );
      return;
    }

    if (gameTitle === 'Number Puzzle') {
      requireAuth(
        () => setShowNumberPuzzle(true),
        {
          subtitle:
            'Sign in or create a free account to play Number Puzzle and save your progress.',
        },
      );
      return;
    }

    if (gameTitle === 'Creative World') {
      requireAuth(
        () => setShowCreativeWorld(true),
        {
          subtitle:
            'Sign in or create a free account to open Creative World and save your artwork.',
        },
      );
      return;
    }

    if (gameTitle === 'Mindful Moments') {
      requireAuth(
        () => setShowMindfulMoments(true),
        {
          subtitle:
            'Sign in or create a free account to practice Mindful Moments and save your progress.',
        },
      );
    }
  };

  if (showMemoryGame) {
    return (
      <MemoryMatchGame
        onBack={() => setShowMemoryGame(false)}
      />
    );
  }

  if (showNumberPuzzle) {
    return (
      <NumberPuzzleGame
        onBack={() => setShowNumberPuzzle(false)}
      />
    );
  }

  if (showCreativeWorld) {
    return (
      <CreativeWorldGame
        onBack={() => setShowCreativeWorld(false)}
      />
    );
  }

  if (showMindfulMoments) {
    return (
      <MindfulMomentsGame
        onBack={() => setShowMindfulMoments(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>DISCOVER & GROW</Text>
            <Text style={styles.title}>Explore Your Mind 🧠</Text>
            <Text style={styles.subtitle}>
              Little activities, meaningful growth.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>✨</Text>
          </View>
        </View>

        <View style={styles.featuredCard}>
          <View style={styles.featuredTop}>
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>
                FEATURED CHALLENGE
              </Text>
            </View>
            <Text style={styles.featuredEmoji}>🧩</Text>
          </View>

          <Text style={styles.featuredTitle}>The Power of Logic</Text>

          <Text style={styles.featuredDescription}>
            Challenge yourself with interesting patterns and discover the fun
            of logical thinking.
          </Text>

          <View style={styles.featuredBottom}>
            <View style={styles.featuredMeta}>
              <Text style={styles.featuredMetaText}>⏱ 10 min</Text>
              <Text style={styles.featuredMetaText}>•</Text>
              <Text style={styles.featuredMetaText}>💡 Beginner</Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.featuredButton,
                pressed && styles.pressed,
              ]}
              onPress={() => handleStart('Number Puzzle')}
            >
              <Text style={styles.featuredButtonText}>Explore →</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Activity Categories</Text>
            <Text style={styles.sectionSubtitle}>
              Choose what you want to explore
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;

            return (
              <Pressable
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  isSelected && styles.categoryChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.categoryEmoji}>
                  {category.emoji}
                </Text>
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {category.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.activitiesHeader}>
          <View>
            <Text style={styles.sectionTitle}>Explore Activities</Text>
            <Text style={styles.sectionSubtitle}>
              Find something you enjoy
            </Text>
          </View>

          <Text style={styles.activityCount}>
            {filteredGames.length} activities
          </Text>
        </View>

        <View style={styles.gameGrid}>
          {filteredGames.map((game) => (
            <Pressable
              key={game.id}
              onPress={() => handleStart(game.title)}
              style={({ pressed }) => [
                styles.gameCard,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.gameIconContainer,
                  { backgroundColor: game.color },
                ]}
              >
                <Text style={styles.gameEmoji}>{game.emoji}</Text>
              </View>

              <Text style={styles.gameTitle}>{game.title}</Text>

              <Text style={styles.gameDescription}>
                {game.description}
              </Text>

              <View style={styles.gameMeta}>
                <Text style={styles.gameMetaText}>
                  ⏱ {game.duration}
                </Text>
                <Text style={styles.gameMetaText}>{game.level}</Text>
              </View>

              <View style={styles.gameAction}>
                <Text style={styles.gameActionText}>
                  Explore activity
                </Text>
                <Text style={styles.gameArrow}>→</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.encouragementCard}>
          <Text style={styles.encouragementEmoji}>🌱</Text>

          <View style={styles.encouragementContent}>
            <Text style={styles.encouragementTitle}>
              Grow at your own pace
            </Text>
            <Text style={styles.encouragementText}>
              There is no rush. Choose what interests you and enjoy learning
              something new every day.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          Be curious. Be creative. Be kind. 💜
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
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 180,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  headerContent: {
    flex: 1,
    paddingRight: 10,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.purple,
    marginBottom: 7,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.deep,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 7,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerEmoji: {
    fontSize: 24,
  },
  featuredCard: {
    backgroundColor: COLORS.purple,
    borderRadius: 25,
    padding: 21,
    marginBottom: 28,
    overflow: 'hidden',
  },
  featuredTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },
  featuredBadge: {
    backgroundColor: 'rgba(255,255,255,0.19)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  featuredBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  featuredEmoji: {
    fontSize: 36,
  },
  featuredTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 9,
  },
  featuredDescription: {
    color: '#EEE7FF',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: '95%',
  },
  featuredBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    flexWrap: 'wrap',
    gap: 12,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featuredMetaText: {
    color: '#F0E9FF',
    fontSize: 11,
    fontWeight: '600',
  },
  featuredButton: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingHorizontal: 17,
    paddingVertical: 11,
  },
  featuredButtonText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionHeader: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.deep,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  categoryList: {
    gap: 9,
    paddingBottom: 27,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E7DFF5',
  },
  categoryChipSelected: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  categoryEmoji: {
    fontSize: 14,
  },
  categoryText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryTextSelected: {
    color: COLORS.white,
  },
  activitiesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  activityCount: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: '700',
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 13,
  },
  gameCard: {
    width: '48.2%',
    backgroundColor: COLORS.white,
    borderRadius: 21,
    padding: 14,
    minHeight: 205,
    borderWidth: 1,
    borderColor: '#EEE8F7',
  },
  gameIconContainer: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  gameEmoji: {
    fontSize: 25,
  },
  gameTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.deep,
    marginBottom: 7,
  },
  gameDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
    minHeight: 51,
  },
  gameMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 13,
  },
  gameMetaText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
  },
  gameAction: {
    borderTopWidth: 1,
    borderTopColor: '#F0ECF7',
    paddingTop: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gameActionText: {
    fontSize: 10,
    color: COLORS.purple,
    fontWeight: '800',
  },
  gameArrow: {
    color: COLORS.purple,
    fontSize: 16,
    fontWeight: '800',
  },
  encouragementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softPurple,
    padding: 17,
    borderRadius: 20,
    marginTop: 25,
    gap: 13,
  },
  encouragementEmoji: {
    fontSize: 30,
  },
  encouragementContent: {
    flex: 1,
  },
  encouragementTitle: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 5,
  },
  encouragementText: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  footerText: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 22,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
});
