import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProfileProvider } from '../state/ProfileContext';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <ProfileProvider>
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
        <Stack.Screen name="today" options={{ title: 'Today', headerBackVisible: false }} />
        <Stack.Screen name="plan" options={{ title: 'Your week' }} />
      </Stack>
    </ProfileProvider>
  );
}
