import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import AuthModal from '@/components/auth-modal';
import { ActivityProvider } from '@/context/activity-context';
import { AuthProvider } from '@/context/auth-context';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <ActivityProvider>
          <AnimatedSplashOverlay />
          <AppTabs />
          <AuthModal />
        </ActivityProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
