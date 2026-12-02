import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExerciseCard } from '../../components/ExerciseCard';
import { backToBackConflicts, describeAnswers, isLegDay, isoWeekday } from '../../lib/planEngine';
import type { DaysPerWeek, Weekday } from '../../lib/types';
import { useProfile } from '../../state/ProfileContext';
import { colors, radius, space } from '../../theme';

const WEEKDAY_NAMES = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function PlanScreen() {
  const { profile, reset, moveDay, createPlan } = useProfile();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  const todayWd = isoWeekday(new Date());
  const [open, setOpen] = useState<string | null>(
    () => profile?.plan.days.find((d) => d.weekday >= todayWd)?.id ?? profile?.plan.days[0]?.id ?? null,
  );

  if (!profile) return null;
  const { plan, answers } = profile;
  const conflicts = backToBackConflicts(plan);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {fresh && <Text style={styles.ready}>Your plan is ready</Text>}
      <Text style={styles.summary}>{plan.summary}</Text>
      <Text style={styles.answers}>{describeAnswers(answers)}</Text>
      <View style={styles.countRow}>
        <Text style={styles.countLabel}>Days a week</Text>
        {([2, 3, 4, 5, 6] as DaysPerWeek[]).map((n) => {
          const on = n === answers.daysPerWeek;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${n} training days a week`}
              onPress={() => !on && createPlan({ ...answers, daysPerWeek: n })}
              style={[styles.countChip, on && styles.moverChipOn]}
            >
              <Text style={[styles.moverChipText, on && styles.moverChipTextOn]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.moveHint}>Tap a day to see its exercises or move it to another day.</Text>
      {conflicts.map(({ first, second }) => (
        <View key={first.id} style={styles.warning}>
          <Text style={styles.warningText}>
            {first.title} ({FULL_NAMES[first.weekday]}) and {second.title} ({FULL_NAMES[second.weekday]}) train the same
            muscles on back-to-back days. Muscles need about 48 hours to recover, so try to leave a day between them.
          </Text>
        </View>
      ))}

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
                  <View style={styles.titleRow}>
                    <Text style={styles.dayTitle}>{day.title}</Text>
                    {isLegDay(day) && (
                      <View style={styles.legBadge}>
                        <Text style={styles.legBadgeText}>Leg day</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.daySub}>
                    {day.subtitle} · {day.exercises.length} exercises
                  </Text>
                </View>
                <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
              </Pressable>
              {isOpen && (
                <View style={styles.exercises}>
                  <View style={styles.mover}>
                    <Text style={styles.moverLabel}>Train this on</Text>
                    <View style={styles.moverRow}>
                      {[1, 2, 3, 4, 5, 6, 7].map((target) => {
                        const selected = target === day.weekday;
                        const taken = plan.days.find((d) => d.weekday === target && d.id !== day.id);
                        return (
                          <Pressable
                            key={target}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            accessibilityLabel={`Move ${day.title} to ${FULL_NAMES[target]}${taken ? `, swaps with ${taken.title}` : ''}`}
                            onPress={() => moveDay(day.id, target as Weekday)}
                            style={[styles.moverChip, taken && styles.moverChipTaken, selected && styles.moverChipOn]}
                          >
                            <Text style={[styles.moverChipText, selected && styles.moverChipTextOn]}>
                              {WEEKDAY_NAMES[target].slice(0, 2)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    <Text style={styles.moverHint}>Picking a day that already has a workout swaps the two.</Text>
                  </View>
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
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.md },
  countLabel: { fontSize: 14, fontWeight: '600', color: colors.text, marginRight: space.xs },
  countChip: {
    width: 40,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveHint: { color: colors.muted, fontSize: 13, marginTop: space.sm },
  warning: { marginTop: space.md, backgroundColor: colors.focusSoft, borderRadius: radius.md, padding: space.md },
  warningText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  legBadge: { backgroundColor: colors.successSoft, borderRadius: radius.sm, paddingHorizontal: space.sm, paddingVertical: 1 },
  legBadgeText: { color: colors.success, fontSize: 12, fontWeight: '700' },
  mover: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.sm,
  },
  moverLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  moverRow: { flexDirection: 'row', gap: 6 },
  moverChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moverChipTaken: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  moverChipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  moverChipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  moverChipTextOn: { color: colors.primaryText },
  moverHint: { fontSize: 12, color: colors.muted },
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
