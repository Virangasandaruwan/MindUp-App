import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';

import { auth } from '@/config/firebase';
import { createUserProfile } from '@/service/user.service';

export type AuthModalMode = 'login' | 'register' | 'forgot';

interface OpenAuthModalOptions {
  mode?: AuthModalMode;
  subtitle?: string;
  onSuccess?: () => void;
}

interface RequireAuthOptions {
  subtitle?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthLoading: boolean;
  authModalVisible: boolean;
  authModalMode: AuthModalMode;
  authModalSubtitle: string | null;
  setAuthModalMode: (mode: AuthModalMode) => void;
  openAuthModal: (options?: OpenAuthModalOptions) => void;
  closeAuthModal: () => void;
  requireAuth: (onAuthenticated: () => void, options?: RequireAuthOptions) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-renders consumers after the Firebase user object was changed in place (e.g. display name). */
  refreshUser: () => void;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled. Please contact support.',
  'auth/user-not-found': 'No account was found with that email address.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Incorrect email or password. Please check and try again.',
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
  'auth/weak-password': 'Please choose a stronger password (at least 6 characters).',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
};

function getFirebaseAuthErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  ) {
    const code = (error as { code: string }).code;
    if (AUTH_ERROR_MESSAGES[code]) {
      return AUTH_ERROR_MESSAGES[code];
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

/**
 * Provides Firebase Authentication state and helper actions across MindUp.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [, setUserVersion] = useState(0);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [authModalSubtitle, setAuthModalSubtitle] = useState<string | null>(null);

  const pendingActionRef = useRef<(() => void) | null>(null);
  const waitingForInitialAuthRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);

      if (waitingForInitialAuthRef.current) {
        waitingForInitialAuthRef.current = false;
        if (firebaseUser && pendingActionRef.current) {
          const action = pendingActionRef.current;
          pendingActionRef.current = null;
          action();
        } else if (!firebaseUser && pendingActionRef.current) {
          setAuthModalMode('login');
          setAuthModalVisible(true);
        }
      }
    });

    return unsubscribe;
  }, []);

  const runPendingActionAndClose = useCallback(() => {
    setAuthModalVisible(false);
    setAuthModalSubtitle(null);
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    if (action) {
      action();
    }
  }, []);

  const openAuthModal = useCallback((options?: OpenAuthModalOptions) => {
    pendingActionRef.current = options?.onSuccess ?? null;
    setAuthModalMode(options?.mode ?? 'login');
    setAuthModalSubtitle(options?.subtitle ?? null);
    setAuthModalVisible(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    pendingActionRef.current = null;
    waitingForInitialAuthRef.current = false;
    setAuthModalVisible(false);
    setAuthModalSubtitle(null);
  }, []);

  const requireAuth = useCallback(
    (onAuthenticated: () => void, options?: RequireAuthOptions) => {
      if (user) {
        onAuthenticated();
        return;
      }

      if (isAuthLoading) {
        pendingActionRef.current = onAuthenticated;
        waitingForInitialAuthRef.current = true;
        setAuthModalSubtitle(options?.subtitle ?? null);
        return;
      }

      openAuthModal({
        mode: 'login',
        subtitle:
          options?.subtitle ??
          'Sign in or create an account to play and save your progress.',
        onSuccess: onAuthenticated,
      });
    },
    [isAuthLoading, openAuthModal, user]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        runPendingActionAndClose();
      } catch (error) {
        throw new Error(getFirebaseAuthErrorMessage(error));
      }
    },
    [runPendingActionAndClose]
  );

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();

      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );

        await updateProfile(credential.user, { displayName: trimmedName });
        // The user object was updated in place, so force consumers to re-render.
        setUserVersion((version) => version + 1);

        try {
          await createUserProfile(credential.user.uid, trimmedName, trimmedEmail);
        } catch (firestoreError) {
          console.warn('Initial user profile could not be saved yet:', firestoreError);
        }

        runPendingActionAndClose();
      } catch (error) {
        throw new Error(getFirebaseAuthErrorMessage(error));
      }
    },
    [runPendingActionAndClose]
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error));
    }
  }, []);

  const refreshUser = useCallback(() => {
    setUserVersion((version) => version + 1);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
        authModalVisible,
        authModalMode,
        authModalSubtitle,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        requireAuth,
        signIn,
        signUp,
        logout,
        refreshUser,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Access the current authentication state and actions.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
