import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { getExercise } from '../lib/exercises';
import type { PlannedExercise } from '../lib/types';
import { colors, radius, space } from '../theme';

function formatRest(seconds: number): string {
  if (seconds < 60) return `${seconds}s rest`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m}:${String(s).padStart(2, '0')} rest` : `${m} min rest`;
}

export function ExerciseCard({ item, index }: { item: PlannedExercise; index: number }) {
  const ex = getExercise(item.exerciseId);
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.index}>{index + 1}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.prescription}>
            {item.sets} sets × {item.reps} · {formatRest(item.restSeconds)}
          </Text>
        </View>
        {item.isFocus && (
          <View style={styles.focusBadge}>
            <Text style={styles.focusText}>Focus</Text>
          </View>
        )}
      </View>
      <Text style={styles.cue}>{item.cue}</Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Watch how to do ${item.name}`}
        onPress={() => Linking.openURL(ex.videoUrl)}
        style={({ pressed }) => [styles.videoButton, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.videoIcon}>▶</Text>
        <Text style={styles.videoText}>Watch demo</Text>
        <Text style={styles.videoChannel} numberOfLines={1}>
          {ex.videoChannel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  index: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '700',
    overflow: 'hidden',
  },
  name: { fontSize: 17, fontWeight: '600', color: colors.text },
  prescription: { marginTop: 2, fontSize: 15, color: colors.text },
  cue: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  focusBadge: {
    backgroundColor: colors.focusSoft,
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
  focusText: { color: colors.focus, fontSize: 12, fontWeight: '700' },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    maxWidth: '100%',
  },
  videoIcon: { color: colors.video, fontSize: 14 },
  videoText: { color: colors.text, fontWeight: '600', fontSize: 14 },
  videoChannel: { color: colors.muted, fontSize: 13, flexShrink: 1 },
});
