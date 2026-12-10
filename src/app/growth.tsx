
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '@/constants/palette';
import { useDailyGoals } from '@/hooks/use-daily-goals';

const CATEGORIES = [
  { name: 'Thinking', icon: '🧠', color: COLORS.softPurple },
  { name: 'Creativity', icon: '🎨', color: COLORS.softPink },
  { name: 'Memory', icon: '💡', color: COLORS.softOrange },
  { name: 'Relaxation', icon: '🌿', color: COLORS.softGreen },
];

export default function GrowthScreen() {
  const { goals, completedCount, progress, toggleGoal } = useDailyGoals();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleGoals =
    selectedCategory === 'All'
      ? goals
      : goals.filter((goal) => goal.category === selectedCategory);

  const openCategory = (category: string) => {
    Alert.alert(
      `${category} 🌱`,
      `Explore activities and small steps that help you grow in ${category.toLowerCase()}.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR JOURNEY</Text>
            <Text style={styles.heading}>Personal Growth</Text>
            <Text style={styles.headerSubtitle}>
              Small steps. Meaningful progress. 💜
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>🌱</Text>
          </View>
        </View>

        {/* Daily Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View>
              <Text style={styles.cardEyebrow}>YOUR DAILY GROWTH</Text>
              <Text style={styles.overviewTitle}>You're growing!</Text>
              <Text style={styles.overviewSubtitle}>
                Every small step matters.
              </Text>
            </View>

            <View style={styles.progressCircle}>
              <Text style={styles.progressNumber}>{progress}%</Text>
              <Text style={styles.progressLabel}>DONE</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[styles.progressFill, { width: `${progress}%` }]}
            />
          </View>

          <View style={styles.overviewBottom}>
            <Text style={styles.overviewBottomText}>
              {completedCount} of {goals.length} goals completed
            </Text>
            <Text style={styles.overviewBottomText}>
              Keep your own pace ✨
            </Text>
          </View>
        </View>

        {/* Daily Goals */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Today's Goals 🎯</Text>
            <Text style={styles.sectionSubtitle}>
              Choose what feels right for you.
            </Text>
          </View>

          <View style={styles.goalCountBadge}>
            <Text style={styles.goalCountText}>
              {completedCount}/{goals.length}
            </Text>
          </View>
        </View>

        <View style={styles.goalsCard}>
          {visibleGoals.map((goal, index) => (
            <React.Fragment key={goal.id}>
              <Pressable
                onPress={() => toggleGoal(goal.id)}
                style={({ pressed }) => [
                  styles.goalItem,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: goal.completed }}
                accessibilityLabel={`${goal.title}. ${goal.completed ? 'Completed' : 'Not completed'}`}
              >
                <View
                  style={[
                    styles.goalIcon,
                    goal.completed && styles.completedGoalIcon,
                  ]}
                >
                  <Text style={styles.goalEmoji}>{goal.icon}</Text>
                </View>

                <View style={styles.goalTextContainer}>
                  <Text
                    style={[
                      styles.goalTitle,
                      goal.completed && styles.completedGoalTitle,
                    ]}
                  >
                    {goal.title}
                  </Text>
                  <Text style={styles.goalSubtitle}>
                    {goal.subtitle}
                  </Text>
                </View>

                <View
                  style={[
                    styles.checkCircle,
                    goal.completed && styles.checkedCircle,
                  ]}
                >
                  {goal.completed && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </View>
              </Pressable>

              {index < visibleGoals.length - 1 && (
                <View style={styles.goalDivider} />
              )}
            </React.Fragment>
          ))}

          {visibleGoals.length === 0 && (
            <Text style={styles.emptyText}>
              No goals in this category yet.
            </Text>
          )}
        </View>

        {/* Growth Categories */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Areas to Explore 🌈</Text>
            <Text style={styles.sectionSubtitle}>
              Discover different ways to develop.
            </Text>
          </View>
        </View>

        <View style={styles.categoryGrid}>
          {CATEGORIES.map((category) => (
            <Pressable
              key={category.name}
              onPress={() => openCategory(category.name)}
              style={({ pressed }) => [
                styles.categoryCard,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: category.color },
                ]}
              >
                <Text style={styles.categoryEmoji}>{category.icon}</Text>
              </View>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryAction}>Explore →</Text>
            </Pressable>
          ))}
        </View>

        {/* Human Values */}
        <View style={styles.valuesCard}>
          <View style={styles.valuesHeader}>
            <View style={styles.valuesIcon}>
              <Text style={styles.valuesEmoji}>🤝</Text>
            </View>
            <View style={styles.valuesHeadingContainer}>
              <Text style={styles.valuesEyebrow}>GROW TOGETHER</Text>
              <Text style={styles.valuesTitle}>Human Values</Text>
            </View>
          </View>

          <Text style={styles.valuesDescription}>
            True growth is not only about knowledge. It is also about
            becoming a kinder, more understanding person.
          </Text>

          <View style={styles.valuesList}>
            <View style={styles.valueChip}>
              <Text style={styles.valueChipText}>💗 Empathy</Text>
            </View>
            <View style={styles.valueChip}>
              <Text style={styles.valueChipText}>🌍 Humanity</Text>
            </View>
            <View style={styles.valueChip}>
              <Text style={styles.valueChipText}>🙏 Respect</Text>
            </View>
            <View style={styles.valueChip}>
              <Text style={styles.valueChipText}>🕊️ Tolerance</Text>
            </View>
            <View style={styles.valueChip}>
              <Text style={styles.valueChipText}>✨ Kindness</Text>
            </View>
          </View>
        </View>

        {/* Daily Achievement */}
        <View style={styles.achievementCard}>
          <View style={styles.achievementIcon}>
            <Text style={styles.achievementEmoji}>🏆</Text>
          </View>

          <View style={styles.achievementText}>
            <Text style={styles.achievementEyebrow}>
              TODAY'S ACHIEVEMENT
            </Text>
            <Text style={styles.achievementTitle}>
              {completedCount > 0
                ? 'A step forward!'
                : 'Your journey starts here'}
            </Text>
            <Text style={styles.achievementDescription}>
              {completedCount > 0
                ? `You completed ${completedCount} ${completedCount === 1 ? 'goal' : 'goals'} today. Give yourself credit!`
                : 'Choose a small goal whenever you feel ready.'}
            </Text>
          </View>
        </View>

        {/* Inspiration */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteMark}>“</Text>
          <Text style={styles.quoteText}>
            Growth is a journey, not a race. Be curious, be kind, and
            enjoy every little discovery.
          </Text>
          <Text style={styles.quoteFooter}>A LITTLE REMINDER FOR YOU 💜</Text>
        </View>

        <Text style={styles.footerText}>
          Grow at your own pace. Be curious. Be kind. 💜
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 7,
  },
  heading: {
    color: COLORS.deep,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  headerSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 6,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 27,
  },
  overviewCard: {
    backgroundColor: COLORS.deep,
    borderRadius: 25,
    padding: 21,
    marginBottom: 27,
  },
  overviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  cardEyebrow: {
    color: '#CBB9F3',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 9,
  },
  overviewTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '800',
  },
  overviewSubtitle: {
    color: '#C9C0D9',
    fontSize: 11,
    marginTop: 6,
  },
  progressCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 5,
    borderColor: '#BBA3F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressNumber: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
  },
  progressLabel: {
    color: '#CBB9F3',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 2,
  },
  progressTrack: {
    height: 9,
    backgroundColor: '#55466F',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#C1A7FF',
    borderRadius: 10,
  },
  overviewBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    flexWrap: 'wrap',
    gap: 6,
  },
  overviewBottomText: {
    color: '#D6CCE9',
    fontSize: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 2,
  },
  sectionTitle: {
    color: COLORS.deep,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  goalCountBadge: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 14,
  },
  goalCountText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '800',
  },
  goalsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 5,
    marginBottom: 28,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 11,
  },
  pressed: {
    opacity: 0.72,
  },
  goalIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: '#F1ECFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedGoalIcon: {
    backgroundColor: COLORS.softGreen,
  },
  goalEmoji: {
    fontSize: 21,
  },
  goalTextContainer: {
    flex: 1,
  },
  goalTitle: {
    color: COLORS.deep,
    fontSize: 12,
    fontWeight: '800',
  },
  completedGoalTitle: {
    color: COLORS.green,
  },
  goalSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
    lineHeight: 15,
  },
  checkCircle: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D8D1E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedCircle: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  checkMark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
  },
  goalDivider: {
    height: 1,
    backgroundColor: '#F0EDF5',
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    padding: 22,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 27,
  },
  categoryCard: {
    width: '48%',
    minHeight: 132,
    backgroundColor: COLORS.white,
    borderRadius: 21,
    padding: 15,
    justifyContent: 'center',
  },
  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 11,
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryName: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
  },
  categoryAction: {
    color: COLORS.purple,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },
  valuesCard: {
    backgroundColor: '#F7F2FF',
    borderRadius: 23,
    padding: 19,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E3D8F8',
  },
  valuesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  valuesIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valuesEmoji: {
    fontSize: 23,
  },
  valuesHeadingContainer: {
    flex: 1,
  },
  valuesEyebrow: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  valuesTitle: {
    color: COLORS.deep,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
  valuesDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 15,
    marginBottom: 15,
  },
  valuesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  valueChip: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  valueChipText: {
    color: COLORS.deep,
    fontSize: 10,
    fontWeight: '700',
  },
  achievementCard: {
    backgroundColor: COLORS.white,
    borderRadius: 21,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  achievementIcon: {
    width: 51,
    height: 51,
    borderRadius: 17,
    backgroundColor: COLORS.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementEmoji: {
    fontSize: 26,
  },
  achievementText: {
    flex: 1,
  },
  achievementEyebrow: {
    color: COLORS.orange,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  achievementTitle: {
    color: COLORS.deep,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 5,
  },
  achievementDescription: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  quoteCard: {
    backgroundColor: COLORS.softPurple,
    borderRadius: 22,
    padding: 19,
    marginBottom: 22,
  },
  quoteMark: {
    color: COLORS.purple,
    fontSize: 37,
    fontWeight: '900',
    height: 35,
  },
  quoteText: {
    color: COLORS.deep,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 22,
  },
  quoteFooter: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 14,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 12,
  },
});
