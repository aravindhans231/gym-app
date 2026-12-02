import { Link, Redirect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExerciseCard } from '../components/ExerciseCard';
import { nextWorkout, workoutForDate } from '../lib/planEngine';
import { useProfile } from '../state/ProfileContext';
import { colors, radius, space } from '../theme';

const WEEKDAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Simple first version of "today's workout". Step 2 adds logging sets and
// marking a session done.
export default function Today() {
  const { profile, loading } = useProfile();
  if (loading) return null;
  if (!profile) return <Redirect href="/quiz" />;

  const now = new Date();
  const today = workoutForDate(profile.plan, now);
  const upcoming = nextWorkout(profile.plan, now);
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.date}>{dateLabel}</Text>
      {today ? (
        <>
          <Text style={styles.title}>{today.title}</Text>
          <Text style={styles.subtitle}>
            {today.subtitle} · {today.exercises.length} exercises
          </Text>
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              Warm up first: 5–10 min easy cardio and dynamic moves, then 1–2 light sets of the first exercise.
            </Text>
          </View>
          <View style={styles.list}>
            {today.exercises.map((e, i) => (
              <ExerciseCard key={e.exerciseId} item={e} index={i} />
            ))}
          </View>
        </>
      ) : (
        <View style={styles.rest}>
          <Text style={styles.title}>Rest day</Text>
          <Text style={styles.subtitle}>
            Recovery is when you get stronger. A walk or light stretching is a good idea.
          </Text>
          {upcoming && (
            <Text style={styles.next}>
              Next: {upcoming.day.title} on {WEEKDAY_NAMES[upcoming.day.weekday]}
              {upcoming.daysAway === 1 ? ' (tomorrow)' : ''}
            </Text>
          )}
        </View>
      )}
      <Link href="/plan" asChild>
        <Pressable style={styles.weekButton}>
          <Text style={styles.weekButtonText}>See the whole week</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl },
  date: { color: colors.muted, fontSize: 15 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginTop: space.xs },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: space.xs, lineHeight: 21 },
  tip: { marginTop: space.lg, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: space.md },
  tipText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  list: { gap: space.md, marginTop: space.lg },
  rest: { paddingVertical: space.lg },
  next: { marginTop: space.lg, fontSize: 16, fontWeight: '600', color: colors.text },
  weekButton: {
    marginTop: space.xl,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingVertical: space.lg,
    alignItems: 'center',
  },
  weekButtonText: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
