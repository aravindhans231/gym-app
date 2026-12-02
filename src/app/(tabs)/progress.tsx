import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Heatmap } from '../../components/Heatmap';
import { WeightChart } from '../../components/WeightChart';
import { isMissed } from '../../lib/catchUp';
import { formatChange, parseKg, summarize, thisWeeksEntry } from '../../lib/bodyweight';
import { dateKey, shortDate } from '../../lib/dates';
import { totalTrained, trainedInWeek, weekStreak } from '../../lib/workoutLog';
import { useProfile } from '../../state/ProfileContext';
import { useToday, useTraining } from '../../state/TrainingContext';
import { colors, radius, space } from '../../theme';

export default function Progress() {
  const { profile } = useProfile();
  const { log, weighIns, addWeighIn, deleteWeighIn, loading } = useTraining();
  const now = useToday();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!profile || loading) return null;

  const target = profile.plan.days.length;
  const thisWeek = trainedInWeek(log, now);
  const streak = weekStreak(log, target, now);
  const total = totalTrained(log);
  const current = thisWeeksEntry(weighIns, now);
  const summary = summarize(weighIns.slice(-12));

  const save = () => {
    const kg = parseKg(text);
    if (kg === null) {
      setError('Enter your weight in kg, for example 72.5');
      return;
    }
    addWeighIn(kg);
    setText('');
    setError(null);
    Keyboard.dismiss();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.stats}>
        <Stat value={`${thisWeek}/${target}`} label="This week" />
        <Stat value={String(streak)} label={streak === 1 ? 'Week streak' : 'Week streak'} />
        <Stat value={String(total)} label="Workouts" />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Training days</Text>
        <Text style={styles.cardSub}>Each square is a day. Finish a workout to fill it in. Planned days you didn’t train show as missed, even if you caught up later.</Text>
        <View style={{ marginTop: space.md }}>
          <Heatmap
            log={log}
            today={now}
            missed={(k) => isMissed(profile.plan, dateKey(new Date(profile.createdAt)), log, k, dateKey(now))}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Body weight</Text>
        <Text style={styles.cardSub}>
          Weigh in once a week, on the same day and at the same time (for example Monday morning, before breakfast).
          Weight moves up and down by a kilo or more from day to day, so the weekly trend is what matters.
        </Text>

        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={(t) => {
              setText(t);
              setError(null);
            }}
            placeholder={current ? `This week: ${current.kg} kg` : 'Weight in kg'}
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
            returnKeyType="done"
            onSubmitEditing={save}
            style={styles.input}
            accessibilityLabel="Body weight in kilograms"
          />
          <Pressable style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.8 }]} onPress={save}>
            <Text style={styles.saveText}>{current ? 'Update' : 'Save'}</Text>
          </Pressable>
        </View>
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <Text style={styles.hint}>
            {current ? `Logged ${current.kg} kg this week. Saving again replaces it.` : 'Not logged yet this week.'}
          </Text>
        )}

        {summary && (
          <View style={styles.summaryRow}>
            <Summary label="Latest" value={`${summary.latest} kg`} />
            <Summary label="vs last week" value={formatChange(summary.sinceLast)} />
            <Summary label={`Since ${shortDate(summary.startWeek)}`} value={formatChange(summary.sinceStart)} />
          </View>
        )}

        <View style={{ marginTop: space.md }}>
          <WeightChart entries={weighIns} />
        </View>

        {weighIns.length > 0 && (
          <View style={styles.history}>
            {[...weighIns]
              .reverse()
              .slice(0, 8)
              .map((e) => (
                <View key={e.week} style={styles.historyRow}>
                  <Text style={styles.historyDate}>Week of {shortDate(e.week)}</Text>
                  <Text style={styles.historyKg}>{e.kg} kg</Text>
                  <Pressable
                    onPress={() => deleteWeighIn(e.week)}
                    hitSlop={10}
                    accessibilityLabel={`Delete weigh-in for week of ${shortDate(e.week)}`}
                  >
                    <Text style={styles.delete}>✕</Text>
                  </Pressable>
                </View>
              ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.lg },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  cardSub: { fontSize: 13, color: colors.muted, marginTop: space.xs, lineHeight: 19 },
  inputRow: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  input: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: space.xl,
    justifyContent: 'center',
  },
  saveText: { color: colors.primaryText, fontWeight: '700', fontSize: 16 },
  hint: { fontSize: 13, color: colors.muted, marginTop: space.sm },
  error: { fontSize: 13, color: colors.video, marginTop: space.sm },
  summaryRow: { flexDirection: 'row', marginTop: space.lg, gap: space.sm },
  summaryValue: { fontSize: 17, fontWeight: '700', color: colors.text },
  summaryLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  history: { marginTop: space.md, borderTopWidth: 1, borderTopColor: colors.border },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyDate: { flex: 1, fontSize: 14, color: colors.text },
  historyKg: { fontSize: 14, fontWeight: '600', color: colors.text, marginRight: space.lg },
  delete: { fontSize: 14, color: colors.muted },
});
