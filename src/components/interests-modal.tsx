import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { INTEREST_OPTIONS } from '@/constants/interests';
import { COLORS } from '@/constants/palette';

type Props = {
  initialInterests: string[];
  onClose: () => void;
  onSave: (interests: string[]) => Promise<void>;
};

/** Pick the areas you enjoy. Mount it only while it is open. */
export default function InterestsModal({ initialInterests, onClose, onSave }: Props) {
  const [selected, setSelected] = useState<string[]>(initialInterests);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (label: string) => {
    setError(null);
    setSelected((current) =>
      current.includes(label) ? current.filter((item) => item !== label) : [...current, label],
    );
  };

  const handleSave = async () => {
    if (selected.length === 0) {
      setError('Choose at least one interest.');
      return;
    }

    setIsSaving(true);
    try {
      // Keep the order of the options list so the profile always looks the same.
      await onSave(INTEREST_OPTIONS.map((o) => o.label).filter((label) => selected.includes(label)));
      onClose();
    } catch (saveError) {
      console.warn('Could not update interests:', saveError);
      setError('We could not save your interests. Please try again.');
      setIsSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>My Interests</Text>
          <Text style={styles.subtitle}>Choose the areas you enjoy exploring.</Text>

          <View style={styles.chips}>
            {INTEREST_OPTIONS.map((option) => {
              const isSelected = selected.includes(option.label);
              return (
                <Pressable
                  key={option.label}
                  onPress={() => toggle(option.label)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                >
                  <Text style={styles.chipIcon}>{option.icon}</Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            onPress={handleSave}
            disabled={isSaving}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Save</Text>
            )}
          </Pressable>

          <Pressable onPress={onClose} disabled={isSaving} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(48,35,79,0.45)',
  },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: 28,
    padding: 24,
  },
  title: {
    color: COLORS.deep,
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipSelected: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.purple,
  },
  chipIcon: {
    fontSize: 16,
  },
  chipText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: COLORS.deep,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    marginTop: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
