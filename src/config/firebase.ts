import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  // @ts-expect-error -- getReactNativePersistence is exposed by @firebase/auth's react-native bundle at runtime
  getReactNativePersistence,
  type Auth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const requiredKeys: (keyof FirebaseOptions)[] = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

const missingKeys = requiredKeys.filter((key) => !firebaseConfig[key]);
if (missingKeys.length > 0) {
  throw new Error(
    `Missing Firebase environment variables for: ${missingKeys.join(', ')}. Check your .env.local file.`
  );
}

/**
 * Shared Firebase application instance (reused across Fast Refresh reloads).
 */
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function createFirebaseAuth(): Auth {
  if (Platform.OS === 'web' || typeof getReactNativePersistence !== 'function') {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(app);
  }
}

/**
 * Firebase Authentication instance configured with AsyncStorage persistence on native.
 */
export const auth: Auth = createFirebaseAuth();

/**
 * Cloud Firestore database instance for MindUp user data and activity records.
 */
export const db = getFirestore(app);
