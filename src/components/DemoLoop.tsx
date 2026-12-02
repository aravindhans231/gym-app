import { useEffect, useRef } from 'react';
import { Animated, Image, Platform, StyleSheet, View } from 'react-native';

import { DEMO_FRAMES } from '../lib/demoImages';
import { colors, radius } from '../theme';

const HOLD_MS = 900;
const FADE_MS = 350;

/** Start and end position of the exercise, cross-fading on a loop so the movement is clear without a video. */
export function DemoLoop({ exerciseId, name }: { exerciseId: string; name: string }) {
  const demo = DEMO_FRAMES[exerciseId];
  const end = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const native = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(HOLD_MS),
        Animated.timing(end, { toValue: 1, duration: FADE_MS, useNativeDriver: native }),
        Animated.delay(HOLD_MS),
        Animated.timing(end, { toValue: 0, duration: FADE_MS, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [end]);

  if (!demo) return null;
  return (
    <View style={styles.frame} accessible accessibilityRole="image" accessibilityLabel={`${name}: start and end position`}>
      <Image source={demo.frames[0]} style={styles.img} resizeMode="cover" />
      <Animated.Image source={demo.frames[1]} style={[styles.img, styles.top, { opacity: end }]} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 3 / 2,
    maxHeight: 240,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.heatEmpty,
  },
  img: { width: '100%', height: '100%' },
  top: { position: 'absolute', left: 0, top: 0 },
});
