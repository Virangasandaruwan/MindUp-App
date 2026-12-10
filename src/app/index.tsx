import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '@/constants/palette';
import { useAuth } from '@/context/auth-context';
import { useDailyGoals } from '@/hooks/use-daily-goals';
import { useProgressStats } from '@/hooks/use-progress-stats';

const { width: W, height: H } = Dimensions.get('window');

const C = {
  ...COLORS,
  card: 'rgba(255,255,255,0.68)',
  border: 'rgba(255,255,255,0.85)',
};

const activities = [
  { icon: '🧠', title: 'Memory', subtitle: 'Remember more', color: '#E7DCFF' },
  { icon: '🧩', title: 'Logic', subtitle: 'Think clearly', color: '#DCEBFF' },
  { icon: '🎨', title: 'Creativity', subtitle: 'Create ideas', color: '#FFE7DC' },
  { icon: '🌿', title: 'Relaxation', subtitle: 'Find your calm', color: '#DDF2E7' },
];

/* ------------------------------------------------------------------ */
/*  Live background helpers                                            */
/* ------------------------------------------------------------------ */

/** 0 → 1 → 0 ping‑pong loop, runs on the native thread */
function usePingPong(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration, delay]);
  return v;
}

/** Big soft glowing circle that drifts around */
function Blob({
  size,
  color,
  opacity,
  left,
  top,
  dx,
  dy,
  duration,
  delay = 0,
}: {
  size: number;
  color: string;
  opacity: number;
  left: number;
  top: number;
  dx: number;
  dy: number;
  duration: number;
  delay?: number;
}) {
  const t = usePingPong(duration, delay);
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });
  const scale = t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });

  // Stacked rings fake a soft blur edge without any extra library
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        transform: [{ translateX }, { translateY }, { scale }],
      }}
    >
      {[1, 0.78, 0.56].map((s, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            width: size * s,
            height: size * s,
            left: (size - size * s) / 2,
            top: (size - size * s) / 2,
            borderRadius: size,
            backgroundColor: color,
            opacity: opacity * (0.35 + i * 0.3),
          }}
        />
      ))}
    </Animated.View>
  );
}

/** Tiny dot that floats upward and fades */
function Particle({
  x,
  size,
  duration,
  delay,
  drift,
}: {
  x: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
}) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(t, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [t, duration, delay]);

  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [H + 20, -40] });
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, drift] });
  const opacity = t.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 0.65, 0.65, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x,
        top: 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#FFFFFF',
        opacity,
        transform: [{ translateY }, { translateX }],
      }}
    />
  );
}

function LiveBackground() {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        x: ((i * 53) % 100) / 100 * W,
        size: 4 + ((i * 7) % 9),
        duration: 9000 + ((i * 1300) % 7000),
        delay: (i * 900) % 6000,
        drift: ((i % 2 === 0 ? 1 : -1) * (20 + ((i * 11) % 40))),
      })),
    []
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Blob size={320} color="#C9B3F7" opacity={0.55} left={-110} top={-60}
        dx={90} dy={120} duration={7000} />
      <Blob size={280} color="#B9D4FF" opacity={0.5} left={W - 170} top={H * 0.28}
        dx={-110} dy={90} duration={8500} delay={600} />
      <Blob size={300} color="#FFD3C2" opacity={0.45} left={-90} top={H * 0.62}
        dx={120} dy={-100} duration={9500} delay={1200} />
      <Blob size={220} color="#CDEFD9" opacity={0.45} left={W * 0.45} top={H * 0.8}
        dx={-80} dy={-120} duration={8000} delay={300} />

      {particles.map((p) => (
        <Particle key={p.id} {...p} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  UI                                                                 */
/* ------------------------------------------------------------------ */

function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.actionText}>{action}</Text> : null}
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { completedCount, totalCount, progress } = useDailyGoals();
  const { todayMinutes } = useProgressStats();

  const firstName = user?.displayName?.trim().split(/\s+/)[0] || 'Explorer';
  const openGames = () => router.push('/explore');

  // Hero animations: brain floats, glow pulses, mini cards bob
  const float = usePingPong(2600);
  const pulse = usePingPong(2200);
  const bobL = usePingPong(3000);
  const bobR = usePingPong(3400, 400);

  const brainY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] });
  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.85] });
  const leftY = bobL.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const rightY = bobR.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
     <StatusBar barStyle="dark-content" />

      {/* Live animated background (behind everything) */}
      <LiveBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Top Navigation */}
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Text style={styles.brandLetter}>M</Text>
            </View>
            <Text style={styles.brandName}>MindUp</Text>
          </View>

          <Pressable style={styles.notification}>
            <Text style={styles.notificationIcon}>♧</Text>
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>
            Hello, <Text style={styles.greetingBold}>{firstName}</Text> 👋
          </Text>
          <Text style={styles.greetingSubtitle}>
            How would you like to grow today?
          </Text>
        </View>

        {/* Brain Hero */}
        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.heroGlow,
              { opacity: glowOpacity, transform: [{ scale: glowScale }] },
            ]}
          />
          <Animated.View
            style={[styles.brainCircle, { transform: [{ translateY: brainY }] }]}
          >
            <Text style={styles.brainEmoji}>🧠</Text>
          </Animated.View>

          <Animated.View
            style={[styles.floatingCardLeft, { transform: [{ translateY: leftY }] }]}
          >
            <Text style={styles.miniLabel}>Daily Growth</Text>
            <Text style={styles.miniValue}>{progress}%</Text>
            <View style={styles.miniTrack}>
              <View style={[styles.miniFill, { width: `${progress}%` }]} />
            </View>
          </Animated.View>

          <Animated.View
            style={[styles.floatingCardRight, { transform: [{ translateY: rightY }] }]}
          >
            <Text style={styles.miniLabel}>Focus Time</Text>
            <Text style={styles.miniValue}>{todayMinutes} min</Text>
            <Text style={styles.miniCaption}>Keep it up!</Text>
          </Animated.View>
        </View>

        {/* Daily Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeading}>
            <View>
              <Text style={styles.eyebrow}>YOUR DAILY JOURNEY</Text>
              <Text style={styles.progressTitle}>You're making progress!</Text>
            </View>
            <Text style={styles.progressIcon}>✦</Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>

          <View style={styles.progressFooter}>
            <Text style={styles.mutedText}>
              {completedCount} of {totalCount} daily goals completed
            </Text>
            <Text style={styles.purpleText}>{progress}%</Text>
          </View>
        </View>

        {/* Daily Challenge */}
        <SectionHeader title="Today's Challenge" action="View all →" />

        <Pressable style={styles.challengeCard} onPress={openGames}>
          <View style={styles.challengeIcon}>
            <Text style={styles.challengeEmoji}>🧩</Text>
          </View>
          <View style={styles.challengeContent}>
            <Text style={styles.challengeTag}>DAILY BRAIN TRAINING</Text>
            <Text style={styles.challengeTitle}>The Power of Logic</Text>
            <Text style={styles.challengeDescription}>
              Explore puzzles and challenge your thinking.
            </Text>
            <Text style={styles.challengeDuration}>◷ 5–10 minutes</Text>
          </View>
          <Text style={styles.challengeArrow}>›</Text>
        </Pressable>

        {/* Activities */}
        <SectionHeader title="Explore Your Mind" action="See all →" />

        <View style={styles.activityGrid}>
          {activities.map((item) => (
            <Pressable
              key={item.title}
              style={styles.activityCard}
              onPress={openGames}
            >
              <View style={[styles.activityIcon, { backgroundColor: item.color }]}>
                <Text style={styles.activityEmoji}>{item.icon}</Text>
              </View>
              <Text style={styles.activityTitle}>{item.title}</Text>
              <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        {/* Daily Inspiration */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteMark}>“</Text>
          <Text style={styles.quoteText}>
            Every small step is a part of your growth.
          </Text>
          <Text style={styles.quoteCaption}>A LITTLE REMINDER FOR TODAY</Text>
        </View>

        <Text style={styles.footer}>
          Grow at your own pace. Be curious. Be kind. 💜
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
  },
  container: {
    paddingHorizontal: 21,
    paddingTop: 12,
    paddingBottom: 35,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 29,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.deep,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLetter: {
    color: C.white,
    fontSize: 18,
    fontWeight: '700',
  },
  brandName: {
    color: C.deep,
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  notification: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationIcon: {
    color: C.deep,
    fontSize: 22,
  },
  greetingSection: {
    marginBottom: 12,
  },
  greeting: {
    fontSize: 29,
    color: C.muted,
    fontWeight: '400',
    letterSpacing: -1,
  },
  greetingBold: {
    color: C.deep,
    fontWeight: '800',
  },
  greetingSubtitle: {
    fontSize: 14,
    color: C.muted,
    marginTop: 7,
  },
  hero: {
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  heroGlow: {
    position: 'absolute',
    width: 205,
    height: 180,
    borderRadius: 100,
    backgroundColor: '#D2C0F5',
    opacity: 0.7,
  },
  brainCircle: {
    width: 175,
    height: 175,
    borderRadius: 90,
    backgroundColor: '#D6C5F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  brainEmoji: {
    fontSize: 100,
  },
  floatingCardLeft: {
    position: 'absolute',
    left: 0,
    top: 30,
    width: 119,
    backgroundColor: C.card,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
  },
  floatingCardRight: {
    position: 'absolute',
    right: 0,
    bottom: 17,
    width: 119,
    backgroundColor: C.card,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
  },
  miniLabel: {
    color: C.muted,
    fontSize: 10,
    marginBottom: 7,
  },
  miniValue: {
    color: C.deep,
    fontSize: 21,
    fontWeight: '700',
  },
  miniTrack: {
    height: 5,
    backgroundColor: C.softPurple,
    borderRadius: 5,
    marginTop: 8,
  },
  miniFill: {
    width: '40%',
    height: 5,
    backgroundColor: C.purple,
    borderRadius: 5,
  },
  miniCaption: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: C.card,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: C.border,
    padding: 17,
    marginBottom: 27,
  },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: '800',
    color: C.muted,
  },
  progressTitle: {
    color: C.deep,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  progressIcon: {
    fontSize: 25,
    color: C.purple,
  },
  progressTrack: {
    height: 7,
    backgroundColor: C.softPurple,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressBar: {
    width: '40%',
    height: '100%',
    backgroundColor: C.purple,
    borderRadius: 8,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  mutedText: {
    color: C.muted,
    fontSize: 10,
  },
  purpleText: {
    color: C.purple,
    fontSize: 11,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  sectionTitle: {
    color: C.deep,
    fontSize: 18,
    fontWeight: '800',
  },
  actionText: {
    color: C.purple,
    fontSize: 11,
    fontWeight: '700',
  },
  challengeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 27,
  },
  challengeIcon: {
    width: 58,
    height: 65,
    borderRadius: 17,
    backgroundColor: '#E0D5FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeEmoji: {
    fontSize: 30,
  },
  challengeContent: {
    flex: 1,
    marginLeft: 12,
  },
  challengeTag: {
    color: C.purple,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  challengeTitle: {
    color: C.deep,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 5,
  },
  challengeDescription: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  challengeDuration: {
    color: C.purple,
    fontSize: 9,
    marginTop: 7,
  },
  challengeArrow: {
    color: C.purple,
    fontSize: 26,
    marginLeft: 5,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  activityCard: {
    width: '48%',
    backgroundColor: C.card,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 12,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityEmoji: {
    fontSize: 22,
  },
  activityTitle: {
    color: C.deep,
    fontSize: 14,
    fontWeight: '800',
  },
  activitySubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },
  quoteCard: {
    backgroundColor: '#DDD1F5',
    borderRadius: 20,
    padding: 17,
    marginTop: 4,
  },
  quoteMark: {
    color: C.purple,
    fontSize: 35,
    height: 32,
    fontWeight: '800',
  },
  quoteText: {
    color: C.deep,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 23,
  },
  quoteCaption: {
    color: C.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 11,
  },
  footer: {
    color: C.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 22,
  },
});