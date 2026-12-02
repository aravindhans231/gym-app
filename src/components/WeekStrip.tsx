import { StyleSheet, Text, View } from 'react-native';

import { addDays, dateKey, weekStart } from '../lib/dates';
import type { WeeklyPlan } from '../lib/types';
import { isTrained, type WorkoutLog } from '../lib/workoutLog';
import { colors, space } from '../theme';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Mon–Sun row: planned days are outlined, trained days green, missed days pink, today underlined. */
export function WeekStrip({
  plan,
  log,
  today,
  startKey,
}: {
  plan: WeeklyPlan;
  log: WorkoutLog;
  today: Date;
  /** Day the plan was made; earlier days never count as missed. */
  startKey: string;
}) {
  const start = weekStart(today);
  const todayKey = dateKey(today);
  return (
    <View style={styles.row} accessibilityLabel="This week">
      {LETTERS.map((letter, i) => {
        const key = dateKey(addDays(start, i));
        const planned = plan.days.some((d) => d.weekday === i + 1);
        const trained = isTrained(log, key);
        const isToday = key === todayKey;
        const missed = planned && !trained && key < todayKey && key >= startKey;
        return (
          <View key={key} style={styles.cell}>
            <Text style={[styles.letter, isToday && styles.letterToday]}>{letter}</Text>
            <View style={[styles.dot, planned && styles.dotPlanned, missed && styles.dotMissed, trained && styles.dotTrained]}>
              {trained && <Text style={styles.check}>✓</Text>}
            </View>
            <View style={[styles.underline, isToday && styles.underlineToday]} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.md },
  cell: { alignItems: 'center', gap: 4, flex: 1 },
  letter: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  letterToday: { color: colors.primary },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.heatEmpty,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotPlanned: { backgroundColor: colors.card, borderWidth: 2, borderColor: colors.primary },
  dotMissed: { backgroundColor: '#F6B8B1', borderColor: '#F6B8B1' },
  dotTrained: { backgroundColor: colors.success, borderColor: colors.success },
  check: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  underline: { width: 14, height: 3, borderRadius: 2 },
  underlineToday: { backgroundColor: colors.primary },
});
