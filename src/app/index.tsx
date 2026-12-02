import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useProfile } from '../state/ProfileContext';
import { colors } from '../theme';

// Entry point: first-time users take the quiz, everyone else lands on today's workout.
export default function Index() {
  const { loading, profile } = useProfile();
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return <Redirect href={profile ? '/today' : '/quiz'} />;
}
