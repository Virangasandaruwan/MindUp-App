import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth, type AuthModalMode } from '@/context/auth-context';

const COLORS = {
  background: '#E9E3FA',
  purple: '#7856C8',
  deep: '#30234F',
  muted: '#817895',
  softPurple: '#DCD0F8',
  white: '#FFFFFF',
  border: '#E5DDF5',
  errorBg: '#FDECEC',
  errorText: '#B42318',
  successBg: '#E7F6EC',
  successText: '#166534',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal() {
  const {
    authModalVisible,
    authModalMode,
    authModalSubtitle,
    setAuthModalMode,
    closeAuthModal,
    signIn,
    signUp,
    resetPassword,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (authModalVisible) {
      setErrorMessage(null);
      setInfoMessage(null);
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [authModalVisible]);

  const switchMode = (nextMode: AuthModalMode) => {
    setErrorMessage(null);
    setInfoMessage(null);
    setAuthModalMode(nextMode);
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (authModalMode === 'register' && trimmedName.length < 2) {
      setErrorMessage('Please enter your name (at least 2 characters).');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (authModalMode === 'forgot') {
      setSubmitting(true);
      try {
        await resetPassword(trimmedEmail);
        setInfoMessage(
          'Password reset link sent! Please check your email inbox (and spam folder).'
        );
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : 'Unable to send reset email.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (authModalMode === 'register' && password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter them.');
      return;
    }

    setSubmitting(true);
    try {
      if (authModalMode === 'login') {
        await signIn(trimmedEmail, password);
      } else {
        await signUp(trimmedName, trimmedEmail, password);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Authentication failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const titleText =
    authModalMode === 'login'
      ? 'Welcome Back'
      : authModalMode === 'register'
        ? 'Create Your Account'
        : 'Reset Password';

  const defaultSubtitle =
    authModalMode === 'login'
      ? 'Sign in to continue your MindUp journey at your own pace.'
      : authModalMode === 'register'
        ? 'Join MindUp to track your personal growth and activities.'
        : 'Enter your email address and we will send you a password reset link.';

  const submitLabel =
    authModalMode === 'login'
      ? 'Sign In'
      : authModalMode === 'register'
        ? 'Create Account'
        : 'Send Reset Link';

  return (
    <Modal
      visible={authModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeAuthModal}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Bar */}
            <View style={styles.topBar}>
              <View style={styles.brandPill}>
                <Text style={styles.brandPillText}>🧠 MindUp</Text>
              </View>

              <Pressable
                onPress={closeAuthModal}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.pressed,
                ]}
                accessibilityLabel="Close sign in screen"
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
              <Text style={styles.title}>{titleText}</Text>
              <Text style={styles.subtitle}>
                {authModalSubtitle ?? defaultSubtitle}
              </Text>
            </View>

            {/* Mode Toggle */}
            {authModalMode !== 'forgot' && (
              <View style={styles.modeSwitcher}>
                <Pressable
                  onPress={() => switchMode('login')}
                  style={[
                    styles.modeTab,
                    authModalMode === 'login' && styles.modeTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeTabText,
                      authModalMode === 'login' && styles.modeTabTextActive,
                    ]}
                  >
                    Sign In
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => switchMode('register')}
                  style={[
                    styles.modeTab,
                    authModalMode === 'register' && styles.modeTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeTabText,
                      authModalMode === 'register' && styles.modeTabTextActive,
                    ]}
                  >
                    Create Account
                  </Text>
                </Pressable>
              </View>
            )}

            {/* Form Card */}
            <View style={styles.card}>
              {errorMessage && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              )}

              {infoMessage && (
                <View style={styles.successBox}>
                  <Text style={styles.successText}>{infoMessage}</Text>
                </View>
              )}

              {authModalMode === 'register' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Viranga Sandaruwan"
                    placeholderTextColor={COLORS.muted}
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                    textContentType="name"
                    editable={!submitting}
                  />
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor={COLORS.muted}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  editable={!submitting}
                />
              </View>

              {authModalMode !== 'forgot' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.passwordWrapper}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="At least 6 characters"
                      placeholderTextColor={COLORS.muted}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      textContentType={
                        authModalMode === 'register' ? 'newPassword' : 'password'
                      }
                      editable={!submitting}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeText}>
                        {showPassword ? 'Hide' : 'Show'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {authModalMode === 'register' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Confirm Password</Text>
                  <View style={styles.passwordWrapper}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Re-enter your password"
                      placeholderTextColor={COLORS.muted}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      textContentType="newPassword"
                      editable={!submitting}
                    />
                    <Pressable
                      onPress={() => setShowConfirmPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeText}>
                        {showConfirmPassword ? 'Hide' : 'Show'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {authModalMode === 'login' && (
                <Pressable
                  onPress={() => switchMode('forgot')}
                  style={styles.forgotLink}
                  disabled={submitting}
                >
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </Pressable>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={({ pressed }) => [
                  styles.submitButton,
                  submitting && styles.submitButtonDisabled,
                  pressed && !submitting && styles.pressed,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.submitButtonText}>{submitLabel}</Text>
                )}
              </Pressable>

              {authModalMode === 'forgot' && (
                <Pressable
                  onPress={() => switchMode('login')}
                  style={styles.backToLoginButton}
                  disabled={submitting}
                >
                  <Text style={styles.backToLoginText}>← Back to Sign In</Text>
                </Pressable>
              )}
            </View>

            {/* Footer */}
            <Pressable
              onPress={closeAuthModal}
              style={styles.laterButton}
              disabled={submitting}
            >
              <Text style={styles.laterText}>Maybe later — continue browsing</Text>
            </Pressable>

            <Text style={styles.ethicalNote}>
              Grow at your own pace. Your data stays private to your account. 💜
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  brandPill: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  brandPillText: {
    color: COLORS.deep,
    fontSize: 13,
    fontWeight: '800',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: COLORS.deep,
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    marginBottom: 22,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: COLORS.deep,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.softPurple,
    borderRadius: 16,
    padding: 4,
    marginBottom: 18,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: COLORS.white,
  },
  modeTabText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  modeTabTextActive: {
    color: COLORS.deep,
    fontWeight: '800',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorBox: {
    backgroundColor: COLORS.errorBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  successBox: {
    backgroundColor: COLORS.successBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  successText: {
    color: COLORS.successText,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  fieldGroup: {
    marginBottom: 15,
  },
  label: {
    color: COLORS.deep,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F7F4FD',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.deep,
    fontSize: 14,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F4FD',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.deep,
    fontSize: 14,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  eyeText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '700',
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: 18,
    paddingVertical: 4,
  },
  forgotText: {
    color: COLORS.purple,
    fontSize: 12,
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  backToLoginButton: {
    alignItems: 'center',
    paddingTop: 16,
  },
  backToLoginText: {
    color: COLORS.purple,
    fontSize: 13,
    fontWeight: '700',
  },
  laterButton: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  laterText: {
    color: COLORS.purple,
    fontSize: 13,
    fontWeight: '700',
  },
  ethicalNote: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
});
