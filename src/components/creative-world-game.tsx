import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  PanResponder,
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

type Point = {
  x: number;
  y: number;
};

type Stroke = {
  id: string;
  color: string;
  size: number;
  points: Point[];
};

type SavedArtwork = {
  id: string;
  title: string;
  strokes: Stroke[];
  canvasWidth: number;
  canvasHeight: number;
  createdAtMs: number;
};

type Props = {
  onBack: () => void;
};

const CANVAS_HEIGHT = 320;
const MIN_POINT_DISTANCE = 3;
const MAX_SAVED_ARTWORKS = 20;

const PALETTE_COLORS = [
  { id: 'deep', value: '#30234F', label: 'Deep' },
  { id: 'purple', value: '#7856C8', label: 'Purple' },
  { id: 'blue', value: '#4A7FD4', label: 'Blue' },
  { id: 'green', value: '#3D9B72', label: 'Green' },
  { id: 'orange', value: '#E5A45B', label: 'Gold' },
  { id: 'coral', value: '#E05A5A', label: 'Coral' },
  { id: 'pink', value: '#D982A9', label: 'Pink' },
  { id: 'eraser', value: '#FFFFFF', label: 'Eraser' },
] as const;

const BRUSH_SIZES = [4, 8, 14, 22] as const;

const CREATIVE_PROMPTS = [
  'Free Draw ✨',
  'Happy Sun ☀️',
  'Calm Mountains 🏔️',
  'Blooming Flower 🌸',
  'Starry Night 🌙',
  'Cozy Cottage 🏡',
] as const;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function formatSavedTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function StrokeCanvasLayer({
  strokes,
  scale = 1,
}: {
  strokes: Stroke[];
  scale?: number;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {strokes.map((stroke) => {
        const strokeWidth = Math.max(1.5, stroke.size * scale);

        if (stroke.points.length === 1) {
          const point = stroke.points[0];
          const x = point.x * scale;
          const y = point.y * scale;
          return (
            <View
              key={stroke.id}
              style={{
                position: 'absolute',
                left: x - strokeWidth / 2,
                top: y - strokeWidth / 2,
                width: strokeWidth,
                height: strokeWidth,
                borderRadius: strokeWidth / 2,
                backgroundColor: stroke.color,
              }}
            />
          );
        }

        return stroke.points.slice(1).map((point, index) => {
          const prev = stroke.points[index];
          const x1 = prev.x * scale;
          const y1 = prev.y * scale;
          const x2 = point.x * scale;
          const y2 = point.y * scale;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const length = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          const segmentLength = length + strokeWidth;

          return (
            <View
              key={`${stroke.id}-${index}`}
              style={{
                position: 'absolute',
                left: midX - segmentLength / 2,
                top: midY - strokeWidth / 2,
                width: segmentLength,
                height: strokeWidth,
                borderRadius: strokeWidth / 2,
                backgroundColor: stroke.color,
                transform: [{ rotate: `${angle}rad` }],
              }}
            />
          );
        });
      })}
    </View>
  );
}

export default function CreativeWorldGame({ onBack }: Props) {
  const { user } = useAuth();
  const { status, save, retry, reset } = useSaveGameResult();

  const [tab, setTab] = useState<'canvas' | 'gallery'>('canvas');
  const [promptIndex, setPromptIndex] = useState(0);
  const [title, setTitle] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>(PALETTE_COLORS[1].value);
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [canvasWidth, setCanvasWidth] = useState(320);
  const [savedArtworks, setSavedArtworks] = useState<SavedArtwork[]>([]);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const startedAt = useRef<number | null>(null);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const colorRef = useRef(selectedColor);
  const sizeRef = useRef(brushSize);
  const canvasWidthRef = useRef(canvasWidth);

  useEffect(() => {
    colorRef.current = selectedColor;
    sizeRef.current = brushSize;
    canvasWidthRef.current = canvasWidth;
  }, [selectedColor, brushSize, canvasWidth]);

  const storageKey = `mindup:artworks:${user?.uid ?? 'guest'}`;
  const currentPrompt = CREATIVE_PROMPTS[promptIndex];

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as SavedArtwork[];
        if (Array.isArray(parsed)) {
          setSavedArtworks(parsed);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [storageKey]);

  const persistArtworks = async (next: SavedArtwork[]) => {
    setSavedArtworks(next);
    await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (event) => {
          if (startedAt.current === null) {
            startedAt.current = Date.now();
          }
          setSavedFeedback(null);
          setIsDrawing(true);

          const x = clamp(event.nativeEvent.locationX, 0, canvasWidthRef.current);
          const y = clamp(event.nativeEvent.locationY, 0, CANVAS_HEIGHT);
          const stroke: Stroke = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            color: colorRef.current,
            size: sizeRef.current,
            points: [{ x, y }],
          };
          currentStrokeRef.current = stroke;
          setActiveStroke(stroke);
        },
        onPanResponderMove: (event) => {
          const stroke = currentStrokeRef.current;
          if (!stroke) return;

          const x = clamp(event.nativeEvent.locationX, 0, canvasWidthRef.current);
          const y = clamp(event.nativeEvent.locationY, 0, CANVAS_HEIGHT);
          const last = stroke.points[stroke.points.length - 1];

          if (Math.hypot(x - last.x, y - last.y) < MIN_POINT_DISTANCE) {
            return;
          }

          const updated: Stroke = {
            ...stroke,
            points: [...stroke.points, { x, y }],
          };
          currentStrokeRef.current = updated;
          setActiveStroke(updated);
        },
        onPanResponderRelease: () => {
          const finished = currentStrokeRef.current;
          currentStrokeRef.current = null;
          setActiveStroke(null);
          setIsDrawing(false);
          if (finished) {
            setStrokes((previous) => [...previous, finished]);
          }
        },
        onPanResponderTerminate: () => {
          const finished = currentStrokeRef.current;
          currentStrokeRef.current = null;
          setActiveStroke(null);
          setIsDrawing(false);
          if (finished) {
            setStrokes((previous) => [...previous, finished]);
          }
        },
      }),
    [],
  );

  const handleUndo = () => {
    setSavedFeedback(null);
    setStrokes((previous) => previous.slice(0, -1));
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    setSavedFeedback(null);
    setStrokes([]);
    startedAt.current = null;
    reset();
  };

  const handleCyclePrompt = () => {
    setPromptIndex((previous) => (previous + 1) % CREATIVE_PROMPTS.length);
  };

  const handleSaveArtwork = async () => {
    if (strokes.length === 0) {
      Alert.alert('Empty Canvas 🎨', 'Draw something on the canvas first before saving.');
      return;
    }

    const artworkTitle = title.trim() || currentPrompt;
    const newArtwork: SavedArtwork = {
      id: `${Date.now()}`,
      title: artworkTitle,
      strokes,
      canvasWidth,
      canvasHeight: CANVAS_HEIGHT,
      createdAtMs: Date.now(),
    };

    try {
      const nextList = [newArtwork, ...savedArtworks].slice(0, MAX_SAVED_ARTWORKS);
      await persistArtworks(nextList);

      const durationSeconds = startedAt.current
        ? Math.max(5, Math.round((Date.now() - startedAt.current) / 1000))
        : 10;
      const score = Math.min(100, 65 + Math.min(35, strokes.length * 3));

      reset();
      await save({
        gameId: 'creativity',
        gameTitle: 'Creative World',
        category: 'Creativity',
        score,
        moves: strokes.length,
        durationSeconds,
      });

      setSavedFeedback(`"${artworkTitle}" saved to your gallery!`);
    } catch {
      Alert.alert('Save Failed', 'Could not save your drawing locally. Please try again.');
    }
  };

  const handleLoadArtwork = (artwork: SavedArtwork) => {
    setStrokes(artwork.strokes);
    setTitle(artwork.title);
    setSavedFeedback(null);
    startedAt.current = Date.now();
    reset();
    setTab('canvas');
  };

  const handleDeleteArtwork = (artworkId: string) => {
    const next = savedArtworks.filter((item) => item.id !== artworkId);
    void persistArtworks(next);
  };

  const renderedStrokes = activeStroke ? [...strokes, activeStroke] : strokes;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        scrollEnabled={!isDrawing}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.headerTitle}>
            <Text style={styles.eyebrow}>CREATIVITY STUDIO</Text>
            <Text style={styles.title}>Creative World 🎨</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setTab('canvas')}
            style={[styles.tabButton, tab === 'canvas' && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, tab === 'canvas' && styles.tabTextActive]}>
              Draw Canvas
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setTab('gallery')}
            style={[styles.tabButton, tab === 'gallery' && styles.tabButtonActive]}
          >
            <Text style={[styles.tabText, tab === 'gallery' && styles.tabTextActive]}>
              Saved ({savedArtworks.length})
            </Text>
          </Pressable>
        </View>

        {tab === 'canvas' ? (
          <>
            <View style={styles.promptBanner}>
              <View style={styles.promptTextWrap}>
                <Text style={styles.promptEyebrow}>CREATIVE IDEA</Text>
                <Text style={styles.promptTitle}>{currentPrompt}</Text>
              </View>
              <Pressable
                onPress={handleCyclePrompt}
                style={({ pressed }) => [styles.ideaButton, pressed && styles.pressed]}
              >
                <Text style={styles.ideaButtonText}>New Idea 💡</Text>
              </Pressable>
            </View>

            <View
              style={styles.canvasCard}
              onLayout={(event) => {
                const width = event.nativeEvent.layout.width;
                if (width > 0) setCanvasWidth(width);
              }}
              {...panResponder.panHandlers}
            >
              {renderedStrokes.length === 0 && (
                <View pointerEvents="none" style={styles.canvasPlaceholder}>
                  <Text style={styles.canvasPlaceholderEmoji}>🖌️</Text>
                  <Text style={styles.canvasPlaceholderText}>
                    Draw freely with your finger
                  </Text>
                </View>
              )}

              <StrokeCanvasLayer strokes={renderedStrokes} />
            </View>

            <View style={styles.toolCard}>
              <Text style={styles.toolLabel}>COLORS</Text>
              <View style={styles.colorRow}>
                {PALETTE_COLORS.map((item) => {
                  const selected = selectedColor === item.value;
                  const isEraser = item.id === 'eraser';
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setSelectedColor(item.value)}
                      accessibilityLabel={item.label}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: item.value },
                        isEraser && styles.eraserSwatch,
                        selected && styles.colorSwatchSelected,
                      ]}
                    >
                      {isEraser && <Text style={styles.eraserIcon}>⌫</Text>}
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.toolDivider} />

              <View style={styles.brushHeader}>
                <Text style={styles.toolLabel}>BRUSH SIZE</Text>
                <Text style={styles.strokeCountText}>{strokes.length} strokes</Text>
              </View>

              <View style={styles.brushRow}>
                {BRUSH_SIZES.map((size) => {
                  const selected = brushSize === size;
                  return (
                    <Pressable
                      key={size}
                      onPress={() => setBrushSize(size)}
                      style={[styles.brushChip, selected && styles.brushChipSelected]}
                    >
                      <View
                        style={{
                          width: size,
                          height: size,
                          borderRadius: size / 2,
                          backgroundColor:
                            selectedColor === '#FFFFFF' ? COLORS.muted : selectedColor,
                        }}
                      />
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.actionRow}>
                <Pressable
                  disabled={strokes.length === 0}
                  onPress={handleUndo}
                  style={[styles.toolActionButton, strokes.length === 0 && styles.disabledButton]}
                >
                  <Text style={styles.toolActionText}>↩ Undo</Text>
                </Pressable>

                <Pressable
                  disabled={strokes.length === 0}
                  onPress={handleClear}
                  style={[styles.toolActionButton, strokes.length === 0 && styles.disabledButton]}
                >
                  <Text style={styles.toolActionText}>🗑 Clear</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.saveCard}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder={`Name your art (e.g. ${currentPrompt})`}
                placeholderTextColor={COLORS.muted}
                style={styles.titleInput}
                maxLength={40}
              />

              <Pressable
                onPress={handleSaveArtwork}
                style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
              >
                <Text style={styles.saveButtonText}>Save Creation 💾</Text>
              </Pressable>

              {savedFeedback && (
                <View style={styles.savedBanner}>
                  <Text style={styles.savedBannerText}>✨ {savedFeedback}</Text>
                </View>
              )}

              <SaveStatusLabel status={status} onRetry={retry} />
            </View>
          </>
        ) : (
          <View style={styles.galleryContainer}>
            {savedArtworks.length === 0 ? (
              <View style={styles.emptyGallery}>
                <Text style={styles.emptyGalleryEmoji}>🖼️</Text>
                <Text style={styles.emptyGalleryTitle}>No saved drawings yet</Text>
                <Text style={styles.emptyGallerySubtitle}>
                  Create something on the canvas and tap Save Creation to keep it here.
                </Text>
                <Pressable
                  onPress={() => setTab('canvas')}
                  style={styles.saveButton}
                >
                  <Text style={styles.saveButtonText}>Start Drawing 🎨</Text>
                </Pressable>
              </View>
            ) : (
              savedArtworks.map((artwork) => {
                const thumbWidth = 110;
                const scale = thumbWidth / Math.max(1, artwork.canvasWidth);
                const thumbHeight = Math.round(artwork.canvasHeight * scale);

                return (
                  <View key={artwork.id} style={styles.galleryCard}>
                    <View
                      style={[
                        styles.thumbBox,
                        { width: thumbWidth, height: thumbHeight },
                      ]}
                    >
                      <StrokeCanvasLayer strokes={artwork.strokes} scale={scale} />
                    </View>

                    <View style={styles.galleryInfo}>
                      <Text style={styles.galleryTitle} numberOfLines={1}>
                        {artwork.title}
                      </Text>
                      <Text style={styles.galleryMeta}>
                        {artwork.strokes.length} strokes • {formatSavedTime(artwork.createdAtMs)}
                      </Text>

                      <View style={styles.galleryButtons}>
                        <Pressable
                          onPress={() => handleLoadArtwork(artwork)}
                          style={styles.galleryOpenButton}
                        >
                          <Text style={styles.galleryOpenText}>Open</Text>
                        </Pressable>

                        <Pressable
                          onPress={() => handleDeleteArtwork(artwork.id)}
                          style={styles.galleryDeleteButton}
                        >
                          <Text style={styles.galleryDeleteText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        <Text style={styles.footer}>
          Express yourself freely. Every stroke counts. 💜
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
    color: COLORS.purple,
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
  promptBanner: {
    backgroundColor: COLORS.purple,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 12,
  },
  promptTextWrap: {
    flex: 1,
  },
  promptEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.softPurple,
    marginBottom: 3,
  },
  promptTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
  },
  ideaButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  ideaButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  canvasCard: {
    height: CANVAS_HEIGHT,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  canvasPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasPlaceholderEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  canvasPlaceholderText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  toolCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  toolLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.muted,
    marginBottom: 10,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eraserSwatch: {
    borderWidth: 1.5,
    borderColor: COLORS.muted,
  },
  eraserIcon: {
    fontSize: 13,
    color: COLORS.deep,
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: COLORS.purple,
    transform: [{ scale: 1.12 }],
  },
  toolDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  brushHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  strokeCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
    marginBottom: 10,
  },
  brushRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  brushChip: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushChipSelected: {
    backgroundColor: COLORS.softPurple,
    borderWidth: 2,
    borderColor: COLORS.purple,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toolActionButton: {
    flex: 1,
    backgroundColor: COLORS.softPurple,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  toolActionText: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.45,
  },
  saveCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  titleInput: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.deep,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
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
  galleryContainer: {
    gap: 12,
  },
  emptyGallery: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 26,
    alignItems: 'center',
  },
  emptyGalleryEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  emptyGalleryTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.deep,
    marginBottom: 6,
  },
  emptyGallerySubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  galleryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumbBox: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  galleryInfo: {
    flex: 1,
  },
  galleryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.deep,
    marginBottom: 4,
  },
  galleryMeta: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 10,
  },
  galleryButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  galleryOpenButton: {
    backgroundColor: COLORS.purple,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  galleryOpenText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  galleryDeleteButton: {
    backgroundColor: COLORS.softPink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  galleryDeleteText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '800',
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
