
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
  Pressable,
} from 'react-native';

import EditProfileModal from '@/components/edit-profile-modal';
import InterestsModal from '@/components/interests-modal';
import { getInterestIcon } from '@/constants/interests';
import { COLORS } from '@/constants/palette';
import { useActivity } from '@/context/activity-context';
import { useAuth } from '@/context/auth-context';
import { useProgressStats } from '@/hooks/use-progress-stats';
import {
  updateUserDisplayName,
  updateUserInterests,
  updateUserSettings,
} from '@/service/user.service';
import type { UserSettings } from '@/types';

export default function ProfileScreen() {
  const { user, openAuthModal, logout, refreshUser } = useAuth();
  const { profile } = useActivity();
  const { summary, gamesPlayed } = useProgressStats();
  const [editVisible, setEditVisible] = useState(false);
  const [interestsVisible, setInterestsVisible] = useState(false);
  const { settings, interests } = profile;

  const displayName = user
    ? user.displayName?.trim() || 'MindUp Explorer'
    : 'Guest Explorer';
  const emailLabel = user
    ? user.email || 'Signed in with MindUp'
    : 'Sign in to save your games and daily goals';
  const avatarInitial = (
    user?.displayName?.trim()?.[0] ||
    user?.email?.trim()?.[0] ||
    'E'
  ).toUpperCase();

  const showMessage = (title: string) => {
    Alert.alert(title, 'This feature will be available in a future update.');
  };

  /** Saves a preference to Firestore (guests are asked to sign in first). */
  const handleSettingChange = (key: keyof UserSettings, value: boolean) => {
    if (!user) {
      openAuthModal({
        mode: 'login',
        subtitle: 'Sign in or create an account to save your preferences.',
      });
      return;
    }

    updateUserSettings(user.uid, { [key]: value }).catch((error) => {
      console.warn('Could not save setting:', error);
      Alert.alert('Could not save', 'Your preference was not saved. Please try again.');
    });
  };

  const handleSaveName = async (name: string) => {
    if (!user) return;
    await updateUserDisplayName(user, name);
    refreshUser();
  };

  const handleSaveInterests = async (next: string[]) => {
    if (!user) return;
    await updateUserInterests(user.uid, next);
  };

  const handleManageInterests = () => {
    if (!user) {
      openAuthModal({
        mode: 'login',
        subtitle: 'Sign in or create an account to save your interests.',
      });
      return;
    }
    setInterestsVisible(true);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of your MindUp account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logout().catch((error) => {
              Alert.alert(
                'Sign Out Failed',
                error instanceof Error ? error.message : 'Please try again.',
              );
            });
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.title}>My Profile</Text>
          </View>

          <Pressable
            style={styles.settingsButton}
            onPress={() => showMessage('Settings')}
          >
            <Text style={styles.settingsIcon}>⚙</Text>
          </Pressable>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarInitial}</Text>
          </View>

          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{emailLabel}</Text>

          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>
              {user ? '✦  MINDUP MEMBER' : '✦  GUEST MODE'}
            </Text>
          </View>

          {user ? (
            <View style={styles.profileActions}>
              <Pressable
                style={styles.editButton}
                onPress={() => setEditVisible(true)}
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </Pressable>

              <Pressable
                style={styles.signOutButton}
                onPress={handleLogout}
              >
                <Text style={styles.signOutButtonText}>Sign Out</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={styles.editButton}
              onPress={() =>
                openAuthModal({
                  mode: 'login',
                  subtitle:
                    'Sign in or create an account to save your progress across sessions.',
                })
              }
            >
              <Text style={styles.editButtonText}>Sign In / Create Account</Text>
            </Pressable>
          )}
        </View>

        {/* Personal Journey */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Journey</Text>
          <Text style={styles.sectionSubtitle}>
            Your personal development space
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>🔥</Text>
              <Text style={styles.statValue}>
                {summary.streak} {summary.streak === 1 ? 'day' : 'days'}
              </Text>
              <Text style={styles.statLabel}>Current Streak</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>🧩</Text>
              <Text style={styles.statValue}>{gamesPlayed}</Text>
              <Text style={styles.statLabel}>Games Played</Text>
            </View>
          </View>
        </View>

        {/* Interests */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Interests</Text>
          <Text style={styles.sectionSubtitle}>
            Explore the areas you enjoy
          </Text>

          <View style={styles.interestContainer}>
            {interests.map((label) => (
              <View key={label} style={styles.interestChip}>
                <Text style={styles.interestIcon}>{getInterestIcon(label)}</Text>
                <Text style={styles.interestText}>{label}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={styles.outlineButton}
            onPress={handleManageInterests}
          >
            <Text style={styles.outlineButtonText}>Manage Interests  →</Text>
          </Pressable>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <Text style={styles.sectionSubtitle}>
            Make MindUp comfortable for you
          </Text>

          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingIconBox}>
                <Text style={styles.settingIcon}>🔔</Text>
              </View>

              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Notifications</Text>
                <Text style={styles.settingDescription}>
                  Receive app notifications
                </Text>
              </View>

              <Switch
                value={settings.notifications}
                onValueChange={(value) => handleSettingChange('notifications', value)}
                trackColor={{ false: '#D8D2E4', true: COLORS.purple }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingRow}>
              <View style={styles.settingIconBox}>
                <Text style={styles.settingIcon}>☀️</Text>
              </View>

              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Daily Reminder</Text>
                <Text style={styles.settingDescription}>
                  Gentle daily activity reminder
                </Text>
              </View>

              <Switch
                value={settings.dailyReminder}
                onValueChange={(value) => handleSettingChange('dailyReminder', value)}
                trackColor={{ false: '#D8D2E4', true: COLORS.purple }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingRow}>
              <View style={styles.settingIconBox}>
                <Text style={styles.settingIcon}>🌙</Text>
              </View>

              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Dark Appearance</Text>
                <Text style={styles.settingDescription}>
                  Coming soon
                </Text>
              </View>

              <Switch
                value={false}
                disabled
                trackColor={{ false: '#D8D2E4', true: COLORS.purple }}
                thumbColor={COLORS.white}
              />
            </View>
          </View>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Support</Text>

          <View style={styles.settingsCard}>
            <Pressable
              style={styles.menuRow}
              onPress={() => showMessage('Privacy')}
            >
              <Text style={styles.menuIcon}>🔒</Text>
              <Text style={styles.menuText}>Privacy & Security</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>

            <View style={styles.settingDivider} />

            <Pressable
              style={styles.menuRow}
              onPress={() => showMessage('Help & Support')}
            >
              <Text style={styles.menuIcon}>💬</Text>
              <Text style={styles.menuText}>Help & Support</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>

            <View style={styles.settingDivider} />

            <Pressable
              style={styles.menuRow}
              onPress={() =>
                Alert.alert(
                  'About MindUp 💜',
                  'MindUp helps you grow at your own pace with small brain games, daily goals and gentle progress tracking.\n\nVersion 1.0.0',
                )
              }
            >
              <Text style={styles.menuIcon}>💜</Text>
              <Text style={styles.menuText}>About MindUp</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>MindUp 💜</Text>
          <Text style={styles.footerText}>
            Grow at your own pace. Be curious. Be kind.
          </Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>
      </ScrollView>

      {editVisible ? (
        <EditProfileModal
          initialName={user?.displayName?.trim() ?? ''}
          onClose={() => setEditVisible(false)}
          onSave={handleSaveName}
        />
      ) : null}

      {interestsVisible ? (
        <InterestsModal
          initialInterests={interests}
          onClose={() => setInterestsVisible(false)}
          onSave={handleSaveInterests}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 60,
    paddingBottom: 180,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 7,
  },
  title: {
    color: COLORS.deep,
    fontSize: 29,
    fontWeight: '800',
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    fontSize: 22,
    color: COLORS.deep,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 25,
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 4,
    borderColor: '#F3EEFF',
  },
  avatarText: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.purple,
  },
  userName: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.deep,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
    textAlign: 'center',
  },
  memberBadge: {
    backgroundColor: '#F1ECFC',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 16,
  },
  memberBadgeText: {
    fontSize: 10,
    color: COLORS.purple,
    fontWeight: '800',
    letterSpacing: 1,
  },
  editButton: {
    backgroundColor: COLORS.purple,
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 14,
    marginTop: 18,
  },
  editButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  profileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  signOutButton: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.purple,
    backgroundColor: COLORS.white,
    marginTop: 18,
  },
  signOutButtonText: {
    color: COLORS.purple,
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    marginBottom: 29,
  },
  sectionTitle: {
    color: COLORS.deep,
    fontSize: 19,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 13,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 12,
  },
  statValue: {
    color: COLORS.deep,
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  interestContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  interestIcon: {
    fontSize: 17,
  },
  interestText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.deep,
  },
  outlineButton: {
    alignSelf: 'flex-start',
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.purple,
  },
  outlineButtonText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '700',
  },
  settingsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  settingIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#F1ECFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingIcon: {
    fontSize: 18,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '700',
  },
  settingDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  settingDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
  },
  menuIcon: {
    fontSize: 19,
    marginRight: 13,
  },
  menuText: {
    flex: 1,
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '700',
  },
  chevron: {
    color: COLORS.muted,
    fontSize: 25,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  footerLogo: {
    color: COLORS.purple,
    fontSize: 19,
    fontWeight: '900',
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
  version: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 12,
  },
});
