import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getExercise } from '../lib/exercises';
import { DemoLoop } from './DemoLoop';
import { MUSCLE_LABEL, MuscleMap } from './MuscleMap';
import type { PlannedExercise } from '../lib/types';
import { colors, radius, space } from '../theme';

function formatRest(seconds: number): string {
  if (seconds < 60) return `${seconds}s rest`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m}:${String(s).padStart(2, '0')} rest` : `${m} min rest`;
}

interface Props {
  item: PlannedExercise;
  index: number;
  /** When given, the card shows one tappable bubble per set (today's workout). */
  setsDone?: number;
  onTapSet?: (setIndex: number) => void;
}

export function ExerciseCard({ item, index, setsDone, onTapSet }: Props) {
  const ex = getExercise(item.exerciseId);
  const tracking = onTapSet !== undefined;
  const allDone = tracking && (setsDone ?? 0) >= item.sets;
  return (
    <View style={[styles.card, allDone && styles.cardDone]}>
      <View style={styles.header}>
        <Text style={[styles.index, allDone && styles.indexDone]}>{allDone ? '✓' : index + 1}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.prescription}>
            {item.sets} sets × {item.reps} · {formatRest(item.restSeconds)}
          </Text>
          <View style={styles.tags}>
            <Text style={styles.muscle}>{MUSCLE_LABEL[ex.primary]}</Text>
            {ex.secondary.length > 0 && (
              <Text style={styles.muscleSecondary}>+ {ex.secondary.map((m) => MUSCLE_LABEL[m]).join(', ')}</Text>
            )}
            {item.isFocus && (
              <View style={styles.focusBadge}>
                <Text style={styles.focusText}>Focus</Text>
              </View>
            )}
          </View>
        </View>
        <MuscleMap primary={ex.primary} secondary={ex.secondary} size={76} />
      </View>
      <DemoLoop exerciseId={item.exerciseId} name={item.name} />
      <Text style={styles.cue}>{item.cue}</Text>
      {tracking && (
        <View style={styles.sets}>
          {Array.from({ length: item.sets }, (_, i) => {
            const done = i < (setsDone ?? 0);
            return (
              <Pressable
                key={i}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`${item.name} set ${i + 1}`}
                hitSlop={4}
                onPress={() => onTapSet?.(i)}
                style={({ pressed }) => [styles.set, done && styles.setDone, pressed && { opacity: 0.6 }]}
              >
                <Text style={[styles.setLabel, done && styles.setLabelDone]}>{done ? '✓' : `Set ${i + 1}`}</Text>
                {!done && <Text style={styles.setReps}>{item.reps}</Text>}
              </Pressable>
            );
          })}
        </View>
      )}
      {/* A real link (an <a> tag on the web), so it opens YouTube everywhere. */}
      <Link href={ex.videoUrl as `${string}:${string}`} target="_blank" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Watch how to do ${item.name}`}
          style={styles.videoButton}
        >
          <Text style={styles.videoIcon}>▶</Text>
          <Text style={styles.videoText}>Full video</Text>
          <Text style={styles.videoChannel} numberOfLines={1}>
            {ex.videoChannel}
          </Text>
        </Pressable>
      </Link>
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
  cardDone: { borderColor: colors.successMid },
  indexDone: { backgroundColor: colors.successSoft, color: colors.success },
  sets: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  set: {
    minWidth: 64,
    minHeight: 48,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  setDone: { backgroundColor: colors.success, borderColor: colors.success },
  setLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  setLabelDone: { color: '#FFFFFF', fontSize: 18 },
  setReps: { fontSize: 11, color: colors.muted, marginTop: 1 },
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
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 4 },
  muscle: { fontSize: 13, fontWeight: '700', color: colors.focus },
  muscleSecondary: { fontSize: 13, color: colors.muted },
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
