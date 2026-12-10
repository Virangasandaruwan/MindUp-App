import { updateProfile, type User } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { DEFAULT_INTERESTS } from '@/constants/interests';
import type { UserProfile, UserSettings } from '@/types';

export const DEFAULT_SETTINGS: UserSettings = {
  notifications: true,
  dailyReminder: false,
  darkMode: false,
};

export const DEFAULT_PROFILE: UserProfile = {
  displayName: '',
  email: '',
  interests: DEFAULT_INTERESTS,
  settings: DEFAULT_SETTINGS,
};

const userDoc = (uid: string) => doc(db, 'users', uid);

function parseProfile(data: Record<string, unknown> | undefined): UserProfile {
  if (!data) return DEFAULT_PROFILE;

  const settings = (data.settings ?? {}) as Partial<UserSettings>;
  const interests = Array.isArray(data.interests)
    ? data.interests.filter((item): item is string => typeof item === 'string')
    : DEFAULT_INTERESTS;

  return {
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    email: typeof data.email === 'string' ? data.email : '',
    interests,
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

/** Creates the users/{uid} document right after sign up. */
export async function createUserProfile(
  uid: string,
  displayName: string,
  email: string,
): Promise<void> {
  await setDoc(
    userDoc(uid),
    {
      uid,
      displayName,
      email,
      interests: DEFAULT_INTERESTS,
      settings: DEFAULT_SETTINGS,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/** Live updates of the signed-in user's profile and settings. */
export function subscribeToUserProfile(
  uid: string,
  onData: (profile: UserProfile) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userDoc(uid),
    (snapshot) => onData(parseProfile(snapshot.data())),
    onError,
  );
}

export async function updateUserSettings(
  uid: string,
  settings: Partial<UserSettings>,
): Promise<void> {
  await setDoc(
    userDoc(uid),
    { settings, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function updateUserInterests(uid: string, interests: string[]): Promise<void> {
  await setDoc(userDoc(uid), { interests, updatedAt: serverTimestamp() }, { merge: true });
}

/** Updates the Firebase Auth display name and the Firestore profile together. */
export async function updateUserDisplayName(user: User, displayName: string): Promise<void> {
  await updateProfile(user, { displayName });
  await setDoc(userDoc(user.uid), { displayName, updatedAt: serverTimestamp() }, { merge: true });
}
