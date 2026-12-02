import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProfileProvider } from '../state/ProfileContext';
import { RemindersProvider } from '../state/RemindersContext';
import { TrainingProvider } from '../state/TrainingContext';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <ProfileProvider>
      <RemindersProvider>
        <TrainingProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.text,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="quiz" options={{ title: 'Build your plan' }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </TrainingProvider>
      </RemindersProvider>
    </ProfileProvider>
  );
}
