import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SaveStatusLabel from '@/components/save-status';
import { COLORS } from '@/constants/palette';
import { useAuth } from '@/context/auth-context';
import { useSaveGameResult } from '@/hooks/use-save-game-result';
import { toDayKey } from '@/utils/date';

type BreathPhaseKey = 'inhale' | 'hold' | 'exhale' | 'rest';

type BreathPhase = {
  key: BreathPhaseKey;
  label: string;
  hint: string;
  seconds: number;
};

type BreathingPreset = {
  id: string;
  name: string;
  badge: string;
  phases: BreathPhase[];
};

type ReflectionEntry = {
  id: string;
  day: string;
  moodEmoji: string;
  moodLabel: string;
  note: string;
  presetName: string;
  durationSeconds: number;
  createdAtMs: number;
};

type Props = {
  onBack: () => void;
};

const BREATHING_PRESETS: BreathingPreset[] = [
  {
    id: 'box',
    name: 'Box Calm',
    badge: '4-4-4-4',
    phases: [
      { key: 'inhale', label: 'Breathe In', hint: 'Fill your lungs slowly', seconds: 4 },
      { key: 'hold', label: 'Hold', hint: 'Keep your shoulders relaxed', seconds: 4 },
      { key: 'exhale', label: 'Breathe Out', hint: 'Release all tension', seconds: 4 },
      { key: 'rest', label: 'Rest', hint: 'Softly pause', seconds: 4 },
    ],
  },
  {
    id: 'relax',
    name: 'Deep Relax',
    badge: '4-7-8',
    phases: [
      { key: 'inhale', label: 'Breathe In', hint: 'Gentle breath through nose', seconds: 4 },
      { key: 'hold', label: 'Hold', hint: 'Feel the stillness', seconds: 7 },
      { key: 'exhale', label: 'Breathe Out', hint: 'Long slow exhale', seconds: 8 },
    ],
  },
  {
    id: 'reset',
    name: 'Quick Reset',
    badge: '4-2-6',
    phases: [
      { key: 'inhale', label: 'Breathe In', hint: 'Draw in fresh energy', seconds: 4 },
      { key: 'hold', label: 'Hold', hint: 'Soft gentle pause', seconds: 2 },
      { key: 'exhale', label: 'Breathe Out', hint: 'Let go and soften', seconds: 6 },
    ],
  },
];

const DURATION_OPTIONS = [60, 120, 180] as const;

const MOOD_OPTIONS = [
  { emoji: '😌', label: 'Calm' },
  { emoji: '🙏', label: 'Grateful' },
  { emoji: '✨', label: 'Hopeful' },
  { emoji: '🕊️', label: 'Peaceful' },
  { emoji: '🎯', label: 'Focused' },
] as const;

const REFLECTION_PROMPTS = [
  'What is one small thing you feel grateful for today?',
  'How does your mind feel right now compared to 2 minutes ago?',
  'What kind thought can you carry with you into the rest of your day?',
] as const;

const MAX_REFLECTIONS = 25;

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MindfulMomentsGame({ onBack }: Props) {
  const { user } = useAuth();
  const { status, save, retry, reset } = useSaveGameResult();

  const [tab, setTab] = useState<'breathing' | 'reflection'>('breathing');
  const [presetId, setPresetId] = useState<string>(BREATHING_PRESETS[0].id);
  const [sessionDuration, setSessionDuration] = useState<number>(DURATION_OPTIONS[0]);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(DURATION_OPTIONS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseRemaining, setPhaseRemaining] = useState<number>(
    BREATHING_PRESETS[0].phases[0].seconds,
  );
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [breathingDone, setBreathingDone] = useState(false);

  const [selectedMood, setSelectedMood] = useState<string>(MOOD_OPTIONS[0].label);
  const [reflectionNote, setReflectionNote] = useState('');
  const [reflections, setReflections] = useState<ReflectionEntry[]>([]);
  const [reflectionSavedMessage, setReflectionSavedMessage] = useState<string | null>(null);

  const [orbScale] = useState(() => new Animated.Value(0.65));
  const [ringOpacity] = useState(() => new Animated.Value(0.35));
  const activeAnimation = useRef<Animated.CompositeAnimation | null>(null);

  const preset =
    BREATHING_PRESETS.find((item) => item.id === presetId) ?? BREATHING_PRESETS[0];
  const currentPhase = preset.phases[phaseIndex] ?? preset.phases[0];
  const storageKey = `mindup:reflections:${user?.uid ?? 'guest'}`;
  const reflectionPrompt =
    REFLECTION_PROMPTS[new Date().getDate() % REFLECTION_PROMPTS.length];

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as ReflectionEntry[];
        if (Array.isArray(parsed)) {
          setReflections(parsed);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    activeAnimation.current?.stop();

    if (!isRunning) {
      return;
    }

    const durationMs = Math.max(300, phaseRemaining * 1000);
    let targetScale = 0.65;
    let targetOpacity = 0.35;

    if (currentPhase.key === 'inhale') {
      targetScale = 1;
      targetOpacity = 0.75;
    } else if (currentPhase.key === 'hold') {
      targetScale = 1;
      targetOpacity = 0.85;
    } else if (currentPhase.key === 'exhale') {
      targetScale = 0.65;
      targetOpacity = 0.35;
    }

    const anim = Animated.parallel([
      Animated.timing(orbScale, {
        toValue: targetScale,
        duration: durationMs,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: targetOpacity,
        duration: durationMs,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ]);

    activeAnimation.current = anim;
    anim.start();

    return () => {
      anim.stop();
    };
  }, [isRunning, phaseIndex, preset.id, currentPhase.key, orbScale, ringOpacity, phaseRemaining]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prevTotal) => {
        if (prevTotal <= 1) {
          setIsRunning(false);
          setBreathingDone(true);
          return 0;
        }
        return prevTotal - 1;
      });

      setPhaseRemaining((prevPhaseSec) => {
        if (prevPhaseSec > 1) {
          return prevPhaseSec - 1;
        }

        const nextIdx = (phaseIndex + 1) % preset.phases.length;
        if (nextIdx === 0) {
          setCyclesCompleted((prev) => prev + 1);
        }
        setPhaseIndex(nextIdx);
        return preset.phases[nextIdx].seconds;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, phaseIndex, preset]);

  const handleSelectPreset = (nextPreset: BreathingPreset) => {
    setIsRunning(false);
    setPresetId(nextPreset.id);
    setPhaseIndex(0);
    setPhaseRemaining(nextPreset.phases[0].seconds);
    setRemainingSeconds(sessionDuration);
    setCyclesCompleted(0);
    setBreathingDone(false);
    orbScale.setValue(0.65);
  };

  const handleSelectDuration = (seconds: number) => {
    setIsRunning(false);
    setSessionDuration(seconds);
    setRemainingSeconds(seconds);
    setPhaseIndex(0);
    setPhaseRemaining(preset.phases[0].seconds);
    setCyclesCompleted(0);
    setBreathingDone(false);
    orbScale.setValue(0.65);
  };

  const handleReset = () => {
    setIsRunning(false);
    setRemainingSeconds(sessionDuration);
    setPhaseIndex(0);
    setPhaseRemaining(preset.phases[0].seconds);
    setCyclesCompleted(0);
    setBreathingDone(false);
    orbScale.setValue(0.65);
    ringOpacity.setValue(0.35);
    reset();
  };

  const handleFinishToReflection = () => {
    setIsRunning(false);
    setTab('reflection');
  };

  const handleSaveReflection = async () => {
    const trimmed = reflectionNote.trim();
    if (!trimmed) {
      Alert.alert(
        'Add a short note 🌿',
        'Write a few words about how you feel or something you appreciate today.',
      );
      return;
    }

    const mood =
      MOOD_OPTIONS.find((item) => item.label === selectedMood) ?? MOOD_OPTIONS[0];
    const practicedSeconds = Math.max(
      15,
      sessionDuration - remainingSeconds || sessionDuration,
    );

    const entry: ReflectionEntry = {
      id: `${Date.now()}`,
      day: toDayKey(new Date()),
      moodEmoji: mood.emoji,
      moodLabel: mood.label,
      note: trimmed,
      presetName: preset.name,
      durationSeconds: practicedSeconds,
      createdAtMs: Date.now(),
    };

    try {
      const nextList = [entry, ...reflections].slice(0, MAX_REFLECTIONS);
      setReflections(nextList);
      await AsyncStorage.setItem(storageKey, JSON.stringify(nextList));
      setReflectionNote('');

      reset();
      await save({
        gameId: 'relaxation',
        gameTitle: 'Mindful Moments',
        category: 'Relaxation',
        score: 100,
        moves: Math.max(1, cyclesCompleted),
        durationSeconds: practicedSeconds,
      });

      setReflectionSavedMessage('Your mindful session & reflection have been saved.');
    } catch {
      Alert.alert('Save Failed', 'Could not save your reflection. Please try again.');
    }
  };

  const outerRingScale = orbScale.interpolate({
    inputRange: [0.65, 1],
    outputRange: [0.82, 1.18],
  });

  const progressPercent = Math.round(
    ((sessionDuration - remainingSeconds) / Math.max(1, sessionDuration)) * 100,
  );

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
            <Text style={styles.eyebrow}>RELAXATION & MINDFULNESS</Text>
            <Text style={styles.title}>Mindful Moments 🧘</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setTab('breathing')}
            style={[styles.tabButton, tab === 'breathing' && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, tab === 'breathing' && styles.tabTextActive]}>
              Breathing 🌬️
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setTab('reflection')}
            style={[styles.tabButton, tab === 'reflection' && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, tab === 'reflection' && styles.tabTextActive]}>
              Reflection 📝
            </Text>
          </Pressable>
        </View>

        {tab === 'breathing' ? (
          <>
            <View style={styles.presetRow}>
              {BREATHING_PRESETS.map((item) => {
                const selected = item.id === preset.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelectPreset(item)}
                    style={[styles.presetCard, selected && styles.presetCardSelected]}
                  >
                    <Text
                      style={[
                        styles.presetName,
                        selected && styles.presetNameSelected,
                      ]}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.presetBadge,
                        selected && styles.presetBadgeSelected,
                      ]}
                    >
                      {item.badge}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.durationRow}>
              {DURATION_OPTIONS.map((seconds) => {
                const selected = sessionDuration === seconds;
                return (
                  <Pressable
                    key={seconds}
                    onPress={() => handleSelectDuration(seconds)}
                    style={[
                      styles.durationChip,
                      selected && styles.durationChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.durationText,
                        selected && styles.durationTextSelected,
                      ]}
                    >
                      {seconds / 60} min
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.orbCard}>
              <View style={styles.orbStage}>
                <Animated.View
                  style={[
                    styles.outerRing,
                    {
                      opacity: ringOpacity,
                      transform: [{ scale: outerRingScale }],
                    },
                  ]}
                />

                <Animated.View
                  style={[
                    styles.innerOrb,
                    {
                      transform: [{ scale: orbScale }],
                    },
                  ]}
                >
                  <Text style={styles.phaseLabel}>
                    {breathingDone ? 'Complete' : currentPhase.label}
                  </Text>
                  <Text style={styles.phaseSeconds}>
                    {breathingDone ? '✨' : `${phaseRemaining}s`}
                  </Text>
                </Animated.View>
              </View>

              <Text style={styles.phaseHint}>
                {breathingDone
                  ? 'Wonderful calm session! Continue to your daily reflection.'
                  : currentPhase.hint}
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{formatTimer(remainingSeconds)}</Text>
                  <Text style={styles.statLabel}>TIMER</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{cyclesCompleted}</Text>
                  <Text style={styles.statLabel}>CYCLES</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{progressPercent}%</Text>
                  <Text style={styles.statLabel}>DONE</Text>
                </View>
              </View>

              {breathingDone ? (
                <Pressable
                  onPress={handleFinishToReflection}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                >
                  <Text style={styles.primaryButtonText}>
                    Daily Reflection 📝 →
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.controlsRow}>
                  <Pressable
                    onPress={() => setIsRunning((prev) => !prev)}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      styles.flexButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>
                      {isRunning ? 'Pause ⏸' : 'Start Breathing ▶'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleReset}
                    style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.resetButtonText}>↻</Text>
                  </Pressable>
                </View>
              )}

              {!breathingDone && (
                <Pressable
                  onPress={handleFinishToReflection}
                  style={styles.skipLink}
                >
                  <Text style={styles.skipLinkText}>Go to Daily Reflection →</Text>
                </Pressable>
              )}
            </View>
          </>
        ) : (
          <>
            <View style={styles.reflectionHero}>
              <Text style={styles.reflectionHeroEmoji}>🌿</Text>
              <Text style={styles.reflectionHeroTitle}>Daily Reflection</Text>
              <Text style={styles.reflectionHeroPrompt}>{reflectionPrompt}</Text>
            </View>

            <View style={styles.reflectionCard}>
              <Text style={styles.sectionLabel}>HOW DO YOU FEEL RIGHT NOW?</Text>

              <View style={styles.moodRow}>
                {MOOD_OPTIONS.map((mood) => {
                  const selected = selectedMood === mood.label;
                  return (
                    <Pressable
                      key={mood.label}
                      onPress={() => setSelectedMood(mood.label)}
                      style={[styles.moodChip, selected && styles.moodChipSelected]}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                      <Text
                        style={[
                          styles.moodLabel,
                          selected && styles.moodLabelSelected,
                        ]}
                      >
                        {mood.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>YOUR THOUGHTS</Text>
              <TextInput
                value={reflectionNote}
                onChangeText={setReflectionNote}
                placeholder="Write a peaceful thought or gratitude note..."
                placeholderTextColor={COLORS.muted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                style={styles.noteInput}
                maxLength={300}
              />

              <Pressable
                onPress={handleSaveReflection}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              >
                <Text style={styles.primaryButtonText}>
                  Save Reflection & Complete 🌿
                </Text>
              </Pressable>

              {reflectionSavedMessage && (
                <View style={styles.savedBanner}>
                  <Text style={styles.savedBannerText}>✨ {reflectionSavedMessage}</Text>
                </View>
              )}

              <SaveStatusLabel status={status} onRetry={retry} />
            </View>

            {reflections.length > 0 && (
              <View style={styles.historySection}>
                <Text style={styles.historyHeading}>Recent Reflections</Text>
                {reflections.slice(0, 5).map((item) => (
                  <View key={item.id} style={styles.historyCard}>
                    <View style={styles.historyTop}>
                      <Text style={styles.historyMood}>
                        {item.moodEmoji} {item.moodLabel}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {item.day} • {item.presetName}
                      </Text>
                    </View>
                    <Text style={styles.historyNote}>{item.note}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        <Text style={styles.footer}>
          Breathe slowly. One calm moment can reset your day. 💚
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
    marginBottom: 18,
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
    color: COLORS.green,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.deep,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.softPurple,
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: COLORS.white,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
  },
  tabTextActive: {
    color: COLORS.deep,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  presetCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  presetCardSelected: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.green,
  },
  presetName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.deep,
    marginBottom: 3,
    textAlign: 'center',
  },
  presetNameSelected: {
    color: COLORS.green,
  },
  presetBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  presetBadgeSelected: {
    color: COLORS.green,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  durationChip: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
  },
  durationChipSelected: {
    backgroundColor: COLORS.purple,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.deep,
  },
  durationTextSelected: {
    color: COLORS.white,
  },
  orbCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 20,
    alignItems: 'center',
  },
  orbStage: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  outerRing: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: COLORS.softGreen,
  },
  innerOrb: {
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  phaseLabel: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
    textAlign: 'center',
  },
  phaseSeconds: {
    color: COLORS.softGreen,
    fontSize: 24,
    fontWeight: '800',
  },
  phaseHint: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 18,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.deep,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.muted,
    marginTop: 3,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  flexButton: {
    flex: 1,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: COLORS.green,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  resetButton: {
    width: 52,
    backgroundColor: COLORS.softPurple,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    color: COLORS.deep,
    fontSize: 20,
    fontWeight: '800',
  },
  skipLink: {
    marginTop: 14,
    paddingVertical: 4,
  },
  skipLinkText: {
    color: COLORS.purple,
    fontSize: 13,
    fontWeight: '700',
  },
  reflectionHero: {
    backgroundColor: COLORS.green,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  reflectionHeroEmoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  reflectionHeroTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  reflectionHeroPrompt: {
    color: COLORS.softGreen,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
  },
  reflectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.muted,
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  moodChipSelected: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.green,
  },
  moodEmoji: {
    fontSize: 15,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.deep,
  },
  moodLabelSelected: {
    color: COLORS.green,
  },
  noteInput: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 14,
    minHeight: 105,
    fontSize: 14,
    color: COLORS.deep,
    lineHeight: 20,
  },
  savedBanner: {
    backgroundColor: COLORS.softGreen,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  savedBannerText: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: '700',
  },
  historySection: {
    gap: 10,
  },
  historyHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.deep,
    marginBottom: 2,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  historyMood: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.deep,
  },
  historyMeta: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
  },
  historyNote: {
    fontSize: 13,
    color: COLORS.deep,
    lineHeight: 19,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 22,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
