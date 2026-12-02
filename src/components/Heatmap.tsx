import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { DateKey } from '../lib/dates';
import { heatmap, heatmapMonths, type HeatLevel, type WorkoutLog } from '../lib/workoutLog';
import { colors, space } from '../theme';

const GAP = 3;
const LABEL_W = 18;
const DAY_LABELS = ['M', '', 'W', '', 'F', '', 'S'];

const FILL: Record<HeatLevel, string> = {
  future: 'transparent',
  none: colors.heatEmpty,
  missed: '#F6B8B1',
  started: colors.successMid,
  trained: colors.success,
};

/** GitHub-style grid of the last few months: each column is a week, each square a day. */
export function Heatmap({ log, today, missed }: { log: WorkoutLog; today: Date; missed?: (key: DateKey) => boolean }) {
  const [width, setWidth] = useState(0);
  // Fit as many whole weeks as the screen allows, with squares around 14–18 px.
  const weeks = width ? Math.max(8, Math.min(26, Math.floor((width - LABEL_W) / (16 + GAP)))) : 0;
  const cell = weeks ? Math.floor((width - LABEL_W - GAP * (weeks - 1)) / weeks) : 0;
  const cols = weeks ? heatmap(log, today, weeks, missed) : [];
  const months = heatmapMonths(cols);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {weeks > 0 && (
        <>
          <View style={[styles.months, { marginLeft: LABEL_W, height: 16 }]}>
            {months.map((m) => (
              <Text key={m.index} style={[styles.month, { left: m.index * (cell + GAP) }]}>
                {m.label}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            <View style={{ width: LABEL_W, gap: GAP }}>
              {DAY_LABELS.map((l, i) => (
                <Text key={i} style={[styles.dayLabel, { height: cell, lineHeight: cell }]}>
                  {l}
                </Text>
              ))}
            </View>
            {cols.map((col) => (
              <View key={col[0].date} style={{ gap: GAP, marginRight: GAP }}>
                {col.map((c) => (
                  <View
                    key={c.date}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 3,
                      backgroundColor: FILL[c.level],
                      borderWidth: c.isToday ? 2 : 0,
                      borderColor: colors.primary,
                    }}
                  />
                ))}
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <Legend color={FILL.none} label="Rest" />
            <Legend color={FILL.missed} label="Missed" />
            <Legend color={FILL.started} label="Started" />
            <Legend color={FILL.trained} label="Trained" />
          </View>
        </>
      )}
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendSwatch, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  months: { position: 'relative' },
  month: { position: 'absolute', fontSize: 11, color: colors.muted },
  grid: { flexDirection: 'row' },
  dayLabel: { fontSize: 10, color: colors.muted },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
  legendText: { fontSize: 12, color: colors.muted },
});
