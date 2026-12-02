import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExerciseCard } from '../../components/ExerciseCard';
import { describeAnswers, isoWeekday } from '../../lib/planEngine';
import { useProfile } from '../../state/ProfileContext';
import { colors, radius, space } from '../../theme';

const WEEKDAY_NAMES = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function PlanScreen() {
  const { profile, reset } = useProfile();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  const todayWd = isoWeekday(new Date());
  const [open, setOpen] = useState<string | null>(
    () => profile?.plan.days.find((d) => d.weekday >= todayWd)?.id ?? profile?.plan.days[0]?.id ?? null,
  );

  if (!profile) return null;
  const { plan, answers } = profile;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {fresh && <Text style={styles.ready}>Your plan is ready</Text>}
      <Text style={styles.summary}>{plan.summary}</Text>
      <Text style={styles.answers}>{describeAnswers(answers)}</Text>

      <View style={styles.days}>
        {[1, 2, 3, 4, 5, 6, 7].map((wd) => {
          const day = plan.days.find((d) => d.weekday === wd);
          if (!day) {
            return (
              <View key={wd} style={[styles.dayRow, styles.restRow]}>
                <Text style={styles.dayName}>{WEEKDAY_NAMES[wd]}</Text>
                <Text style={styles.restText}>Rest</Text>
              </View>
            );
          }
          const isOpen = open === day.id;
          return (
            <View key={wd} style={styles.dayBlock}>
              <Pressable style={styles.dayRow} onPress={() => setOpen(isOpen ? null : day.id)}>
                <Text style={[styles.dayName, wd === todayWd && { color: colors.primary }]}>{WEEKDAY_NAMES[wd]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dayTitle}>{day.title}</Text>
                  <Text style={styles.daySub}>
                    {day.subtitle} · {day.exercises.length} exercises
                  </Text>
                </View>
                <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
              </Pressable>
              {isOpen && (
                <View style={styles.exercises}>
                  {day.exercises.map((e, i) => (
                    <ExerciseCard key={e.exerciseId} item={e} index={i} />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>How to use this plan</Text>
      {plan.notes.map((n) => (
        <Text key={n} style={styles.note}>
          • {n}
        </Text>
      ))}
      <Text style={styles.sourceNote}>
        Based on ACSM and NSCA resistance-training guidelines. This is general advice, not medical advice: if you have an
        injury or health condition, check with a physio or doctor first.
      </Text>

      <Pressable style={styles.primaryButton} onPress={() => router.navigate('/today')}>
        <Text style={styles.primaryText}>Go to today's workout</Text>
      </Pressable>
      <Pressable
        style={styles.linkButton}
        onPress={async () => {
          await reset();
          router.replace('/quiz');
        }}
      >
        <Text style={styles.linkText}>Retake the quiz</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl },
  ready: { color: colors.primary, fontWeight: '700', fontSize: 15, marginBottom: space.xs },
  summary: { fontSize: 22, fontWeight: '700', color: colors.text },
  answers: { color: colors.muted, fontSize: 14, marginTop: space.xs },
  days: { marginTop: space.lg, gap: space.sm },
  dayBlock: { gap: space.sm },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
  },
  restRow: { backgroundColor: 'transparent' },
  dayName: { width: 40, fontWeight: '700', color: colors.text, fontSize: 15 },
  restText: { color: colors.muted, fontSize: 15 },
  dayTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  daySub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  chevron: { fontSize: 22, color: colors.muted, width: 20, textAlign: 'center' },
  exercises: { gap: space.sm, marginBottom: space.sm },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: space.xl, marginBottom: space.sm },
  note: { fontSize: 14, color: colors.text, lineHeight: 21, marginBottom: space.sm },
  sourceNote: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: space.sm },
  primaryButton: {
    marginTop: space.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: space.lg,
    alignItems: 'center',
  },
  primaryText: { color: colors.primaryText, fontSize: 17, fontWeight: '600' },
  linkButton: { paddingVertical: space.lg, alignItems: 'center' },
  linkText: { color: colors.muted, fontSize: 15 },
});
