
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ACHIEVEMENTS } from '@/constants/achievements';
import { COLORS } from '@/constants/palette';
import { useActivity } from '@/context/activity-context';
import { useAuth } from '@/context/auth-context';
import { useProgressStats } from '@/hooks/use-progress-stats';
import { formatDuration } from '@/utils/date';
import type { ProgressCategory } from '@/utils/stats';

type Period = 'Week' | 'Month';

const CATEGORIES: {
  name: ProgressCategory;
  icon: string;
  color: string;
  background: string;
}[] = [
  {
    name: 'Thinking',
    icon: '🧠',
    color: COLORS.purple,
    background: COLORS.softPurple,
  },
  {
    name: 'Memory',
    icon: '💡',
    color: COLORS.orange,
    background: COLORS.softOrange,
  },
  {
    name: 'Creativity',
    icon: '🎨',
    color: COLORS.pink,
    background: COLORS.softPink,
  },
  {
    name: 'Relaxation',
    icon: '🌿',
    color: COLORS.green,
    background: COLORS.softGreen,
  },
];

export default function ProgressScreen() {
  const { user } = useAuth();
  const { error } = useActivity();
  const stats = useProgressStats();
  const [period, setPeriod] = useState<Period>('Week');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const chartData = period === 'Week' ? stats.weekChart : stats.monthChart;

  const categories = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        ...category,
        ...stats.categoryStats[category.name],
      })),
    [stats.categoryStats]
  );

  const filteredCategories = useMemo(
    () =>
      selectedCategory === 'All'
        ? categories
        : categories.filter((category) => category.name === selectedCategory),
    [categories, selectedCategory]
  );

  const achievements = ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlocked: stats.unlockedAchievements.has(achievement.id),
  }));
  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  const chartNote = error
    ? error
    : user
      ? 'Shows the games you played and goals you completed.'
      : 'Sign in to see your real activity here.';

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
            <Text style={styles.eyebrow}>YOUR ACHIEVEMENTS</Text>
            <Text style={styles.heading}>Your Progress</Text>
            <Text style={styles.headerSubtitle}>
              Look how far you've come! ✨
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>📈</Text>
          </View>
        </View>

        {/* Overall Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryEyebrow}>YOUR JOURNEY</Text>
              <Text style={styles.summaryTitle}>Growing every day</Text>
              <Text style={styles.summarySubtitle}>
                Every activity is a little achievement.
              </Text>
            </View>
            <View style={styles.summaryIcon}>
              <Text style={styles.summaryEmoji}>🌟</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.summary.activities}</Text>
              <Text style={styles.statLabel}>Activities</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{formatDuration(stats.summary.totalSeconds)}</Text>
              <Text style={styles.statLabel}>Time spent</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.summary.daysActive}</Text>
              <Text style={styles.statLabel}>Days active</Text>
            </View>
          </View>
        </View>

        {/* Activity Chart */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Activity Overview 📊</Text>
            <Text style={styles.sectionSubtitle}>
              Your learning activity over time.
            </Text>
          </View>

          <View style={styles.periodSelector}>
            {(['Week', 'Month'] as Period[]).map((item) => (
              <Pressable
                key={item}
                onPress={() => setPeriod(item)}
                style={[
                  styles.periodButton,
                  period === item && styles.periodButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.periodText,
                    period === item && styles.periodTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartTop}>
            <View>
              <Text style={styles.chartTitle}>
                {period === 'Week' ? 'This Week' : 'This Month'}
              </Text>
              <Text style={styles.chartSubtitle}>
                Games and goals per day
              </Text>
            </View>
            <View style={styles.chartBadge}>
              <Text style={styles.chartBadgeText}>Activity</Text>
            </View>
          </View>

          <View style={styles.chart}>
            {chartData.map((item, index) => (
              <View key={item.day} style={styles.chartColumn}>
                <View style={styles.barArea}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${item.value}%`,
                        backgroundColor:
                          index === chartData.length - 1
                            ? COLORS.purple
                            : '#C9B9EE',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartDay}>{item.day}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.chartNote}>{chartNote}</Text>
        </View>

        {/* Category Progress */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Growth Areas 🧠</Text>
            <Text style={styles.sectionSubtitle}>
              Explore different parts of your journey.
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {['All', 'Thinking', 'Memory', 'Creativity', 'Relaxation'].map(
            (item) => (
              <Pressable
                key={item}
                onPress={() => setSelectedCategory(item)}
                style={[
                  styles.filterButton,
                  selectedCategory === item && styles.filterButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedCategory === item && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            )
          )}
        </ScrollView>

        <View style={styles.categoryList}>
          {filteredCategories.map((category) => (
            <View key={category.name} style={styles.categoryCard}>
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: category.background },
                ]}
              >
                <Text style={styles.categoryEmoji}>{category.icon}</Text>
              </View>

              <View style={styles.categoryContent}>
                <View style={styles.categoryTop}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.categoryPercent}>
                    {category.progress}%
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${category.progress}%`,
                        backgroundColor: category.color,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.categorySessions}>
                  {category.sessions} {category.sessions === 1 ? 'activity' : 'activities'} in 30 days
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Achievements */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Achievements 🏆</Text>
            <Text style={styles.sectionSubtitle}>
              Celebrate the things you've explored.
            </Text>
          </View>
          <Text style={styles.achievementCount}>
            {unlockedCount} / {achievements.length}
          </Text>
        </View>

        <View style={styles.achievementGrid}>
          {achievements.map((achievement) => (
            <View
              key={achievement.id}
              style={[
                styles.achievementCard,
                !achievement.unlocked && styles.lockedAchievement,
              ]}
            >
              <View
                style={[
                  styles.achievementIcon,
                  !achievement.unlocked && styles.lockedIcon,
                ]}
              >
                <Text style={styles.achievementEmoji}>
                  {achievement.icon}
                </Text>
              </View>

              <Text style={styles.achievementTitle}>
                {achievement.title}
              </Text>
              <Text style={styles.achievementDescription}>
                {achievement.description}
              </Text>

              <View
                style={[
                  styles.achievementStatus,
                  achievement.unlocked
                    ? styles.unlockedStatus
                    : styles.lockedStatus,
                ]}
              >
                <Text
                  style={[
                    styles.achievementStatusText,
                    achievement.unlocked
                      ? styles.unlockedStatusText
                      : styles.lockedStatusText,
                  ]}
                >
                  {achievement.unlocked ? 'Unlocked' : 'Not yet'}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Personal Insight */}
        <View style={styles.insightCard}>
          <View style={styles.insightIcon}>
            <Text style={styles.insightEmoji}>💜</Text>
          </View>
          <View style={styles.insightContent}>
            <Text style={styles.insightEyebrow}>A GENTLE REMINDER</Text>
            <Text style={styles.insightTitle}>
              Progress looks different for everyone.
            </Text>
            <Text style={styles.insightDescription}>
              You don't have to be perfect or compare your journey with
              someone else's. Explore, learn and take breaks whenever
              you need them.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          Every small step counts. Keep growing at your own pace. 🌱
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
    fontSize: 26,
  },
  summaryCard: {
    backgroundColor: COLORS.deep,
    borderRadius: 25,
    padding: 20,
    marginBottom: 27,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 23,
  },
  summaryEyebrow: {
    color: '#CBB9F3',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  summaryTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
  },
  summarySubtitle: {
    color: '#C9C0D9',
    fontSize: 10,
    marginTop: 6,
  },
  summaryIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: '#55466F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryEmoji: {
    fontSize: 25,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#55466F',
    paddingTop: 18,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '800',
  },
  statLabel: {
    color: '#C9C0D9',
    fontSize: 9,
    marginTop: 5,
  },
  statDivider: {
    height: 35,
    width: 1,
    backgroundColor: '#55466F',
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
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#DDD4EF',
    borderRadius: 12,
    padding: 3,
  },
  periodButton: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  periodButtonActive: {
    backgroundColor: COLORS.white,
  },
  periodText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  periodTextActive: {
    color: COLORS.purple,
  },
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginBottom: 28,
  },
  chartTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartTitle: {
    color: COLORS.deep,
    fontSize: 14,
    fontWeight: '800',
  },
  chartSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  chartBadge: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chartBadgeText: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: '800',
  },
  chart: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  chartColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barArea: {
    flex: 1,
    width: '65%',
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEAF5',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    minHeight: 5,
  },
  chartDay: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 8,
  },
  chartNote: {
    color: COLORS.muted,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 14,
  },
  filterContainer: {
    gap: 8,
    paddingBottom: 14,
  },
  filterButton: {
    backgroundColor: '#DDD4EF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  filterButtonActive: {
    backgroundColor: COLORS.purple,
  },
  filterText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  categoryList: {
    gap: 11,
    marginBottom: 28,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 14,
  },
  categoryIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryContent: {
    flex: 1,
  },
  categoryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },
  categoryName: {
    color: COLORS.deep,
    fontSize: 12,
    fontWeight: '800',
  },
  categoryPercent: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: '800',
  },
  progressTrack: {
    height: 7,
    borderRadius: 10,
    backgroundColor: '#F0EDF5',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
  },
  categorySessions: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 7,
  },
  achievementCount: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '800',
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 11,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 25,
  },
  achievementCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 13,
    minHeight: 175,
  },
  lockedAchievement: {
    backgroundColor: '#F5F2F9',
  },
  achievementIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
  },
  lockedIcon: {
    backgroundColor: '#E9E5EE',
    opacity: 0.65,
  },
  achievementEmoji: {
    fontSize: 21,
  },
  achievementTitle: {
    color: COLORS.deep,
    fontSize: 12,
    fontWeight: '800',
  },
  achievementDescription: {
    color: COLORS.muted,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 5,
    flex: 1,
  },
  achievementStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    marginTop: 10,
  },
  unlockedStatus: {
    backgroundColor: COLORS.softGreen,
  },
  lockedStatus: {
    backgroundColor: '#E9E5EE',
  },
  achievementStatusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  unlockedStatusText: {
    color: COLORS.green,
  },
  lockedStatusText: {
    color: COLORS.muted,
  },
  insightCard: {
    backgroundColor: '#F7F2FF',
    borderRadius: 22,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E3D8F8',
    marginBottom: 22,
  },
  insightIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightEmoji: {
    fontSize: 21,
  },
  insightContent: {
    flex: 1,
  },
  insightEyebrow: {
    color: COLORS.purple,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  insightTitle: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
    marginTop: 6,
  },
  insightDescription: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 17,
    marginTop: 7,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 12,
  },
});
