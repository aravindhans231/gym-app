import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DaysPerWeek, Experience, Focus, QuizAnswers } from '../lib/types';
import { useProfile } from '../state/ProfileContext';
import { colors, radius, space } from '../theme';

interface Option<T> {
  value: T;
  label: string;
  detail: string;
}

const EXPERIENCE: Option<Experience>[] = [
  { value: 'beginner', label: 'Beginner', detail: 'New to the gym, or less than 6 months of regular training.' },
  { value: 'intermediate', label: 'Some experience', detail: 'About 6 months to 2 years, comfortable with the main lifts.' },
  { value: 'experienced', label: 'Experienced', detail: '2+ years of consistent training.' },
];

const DAYS: Option<DaysPerWeek>[] = [
  { value: 2, label: '2 days', detail: 'Full body, twice a week.' },
  { value: 3, label: '3 days', detail: 'Full body, three times a week. Great starting point.' },
  { value: 4, label: '4 days', detail: 'Upper body and lower body, twice each. Leg day Thursday.' },
  { value: 5, label: '5 days', detail: 'Upper / lower plus push, pull and legs.' },
  { value: 6, label: '6 days', detail: 'Push, pull and legs, twice each. Saturday off.' },
];

const FOCUS: Option<Focus>[] = [
  { value: 'overall', label: 'Overall', detail: 'Balanced, everything gets equal work.' },
  { value: 'arms', label: 'Arms', detail: 'Extra biceps and triceps work.' },
  { value: 'chest', label: 'Chest', detail: 'Extra pressing and fly work.' },
  { value: 'back', label: 'Back', detail: 'Extra rows and pulldowns.' },
  { value: 'shoulders', label: 'Shoulders', detail: 'Extra side and rear delt work.' },
  { value: 'legs', label: 'Legs', detail: 'Extra quad and hamstring work.' },
  { value: 'glutes', label: 'Glutes', detail: 'Extra hip thrusts and glute work.' },
];

type Step = 0 | 1 | 2;
const TITLES = ['How much training have you done?', 'How many days a week can you train?', 'What do you most want to improve?'];

export default function Quiz() {
  const { createPlan } = useProfile();
  const [step, setStep] = useState<Step>(0);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [days, setDays] = useState<DaysPerWeek | null>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [saving, setSaving] = useState(false);

  const canContinue = [experience, days, focus][step] !== null;
  const showDaysWarning = step === 1 && experience === 'beginner' && days !== null && days >= 5;

  async function next() {
    if (step < 2) {
      setStep((step + 1) as Step);
      return;
    }
    if (!experience || !days || !focus) return;
    setSaving(true);
    const answers: QuizAnswers = { experience, daysPerWeek: days, focus };
    await createPlan(answers);
    router.replace('/plan?fresh=1');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.progress}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.progressBar, i <= step && styles.progressBarActive]} />
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.stepLabel}>Question {step + 1} of 3</Text>
        <Text style={styles.title}>{TITLES[step]}</Text>
        <View style={styles.options}>
          {step === 0 && <Options options={EXPERIENCE} selected={experience} onSelect={setExperience} />}
          {step === 1 && <Options options={DAYS} selected={days} onSelect={setDays} />}
          {step === 2 && <Options options={FOCUS} selected={focus} onSelect={setFocus} />}
        </View>
        {showDaysWarning && (
          <Text style={styles.warning}>
            Guidelines suggest 2–3 days a week when you are starting out. You can still pick this, and change it later.
          </Text>
        )}
      </ScrollView>
      <View style={styles.footer}>
        {step > 0 && (
          <Pressable style={styles.secondaryButton} onPress={() => setStep((step - 1) as Step)} disabled={saving}>
            <Text style={styles.secondaryText}>Back</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.primaryButton, !canContinue && styles.disabled]}
          onPress={next}
          disabled={!canContinue || saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={styles.primaryText}>{step === 2 ? 'Build my plan' : 'Next'}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Options<T extends string | number>({
  options,
  selected,
  onSelect,
}: {
  options: Option<T>[];
  selected: T | null;
  onSelect: (v: T) => void;
}) {
  return options.map((o) => {
    const isSelected = o.value === selected;
    return (
      <Pressable
        key={String(o.value)}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        onPress={() => onSelect(o.value)}
        style={[styles.option, isSelected && styles.optionSelected]}
      >
        <Text style={[styles.optionLabel, isSelected && { color: colors.primary }]}>{o.label}</Text>
        <Text style={styles.optionDetail}>{o.detail}</Text>
      </Pressable>
    );
  });
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  progress: { flexDirection: 'row', gap: space.xs, paddingHorizontal: space.lg, paddingTop: space.sm },
  progressBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressBarActive: { backgroundColor: colors.primary },
  content: { padding: space.lg, paddingBottom: space.xxl },
  stepLabel: { color: colors.muted, fontSize: 14, marginBottom: space.xs },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: space.lg },
  options: { gap: space.md },
  option: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    padding: space.lg,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optionLabel: { fontSize: 17, fontWeight: '600', color: colors.text },
  optionDetail: { fontSize: 14, color: colors.muted, marginTop: 2 },
  warning: { marginTop: space.lg, color: colors.focus, fontSize: 14, lineHeight: 20 },
  footer: { flexDirection: 'row', gap: space.md, padding: space.lg, borderTopWidth: 1, borderTopColor: colors.border },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: space.lg,
    alignItems: 'center',
  },
  primaryText: { color: colors.primaryText, fontSize: 17, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  secondaryButton: {
    borderRadius: radius.md,
    paddingVertical: space.lg,
    paddingHorizontal: space.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  secondaryText: { color: colors.text, fontSize: 17, fontWeight: '600' },
});
