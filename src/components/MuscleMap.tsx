import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { Muscle } from '../lib/types';
import { colors } from '../theme';

// A small front + back body outline with the worked muscles coloured in.
// Drawn here from simple shapes, so there are no image rights to worry about.

const SKIN = '#DDE1E7';
const IDLE = '#B4BBC6';

type Shape = { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number } | { kind: 'path'; d: string };

const e = (cx: number, cy: number, rx: number, ry: number): Shape => ({ kind: 'ellipse', cx, cy, rx, ry });
const mirror = (cx: number, cy: number, rx: number, ry: number): Shape[] => [e(cx, cy, rx, ry), e(100 - cx, cy, rx, ry)];

// Each figure is drawn in a 100 x 200 box.
const FRONT: Partial<Record<Muscle, Shape[]>> = {
  shoulders: mirror(27, 43, 8, 8),
  chest: mirror(41, 50, 10, 8),
  biceps: mirror(21, 64, 5.5, 11),
  core: [{ kind: 'path', d: 'M39 60 H61 L60 92 Q50 97 40 92 Z' }],
  quads: mirror(41, 128, 8.5, 23),
  calves: mirror(41.5, 171, 5, 14),
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  shoulders: mirror(27, 43, 8, 8),
  back: [{ kind: 'path', d: 'M36 38 H64 L66 58 Q62 80 54 86 H46 Q38 80 34 58 Z' }],
  triceps: mirror(21, 63, 5.5, 11),
  glutes: mirror(42, 104, 9, 9),
  hamstrings: mirror(41, 134, 8, 19),
  calves: mirror(41.5, 170, 6, 14),
};

function Figure({ map, x, fill }: { map: Partial<Record<Muscle, Shape[]>>; x: number; fill: (m: Muscle) => string }) {
  return (
    <G x={x}>
      {/* Body outline */}
      <Circle cx={50} cy={15} r={10} fill={SKIN} />
      <Rect x={45} y={24} width={10} height={8} fill={SKIN} />
      <Path d="M30 34 H70 Q78 36 79 46 L70 100 Q50 108 30 100 L21 46 Q22 36 30 34 Z" fill={SKIN} />
      <Path d="M18 48 Q16 70 15 100 L22 101 Q25 72 27 52 Z" fill={SKIN} />
      <Path d="M82 48 Q84 70 85 100 L78 101 Q75 72 73 52 Z" fill={SKIN} />
      <Path d="M31 98 Q30 140 34 190 H47 L49 108 H51 L53 190 H66 Q70 140 69 98 Z" fill={SKIN} />
      {(Object.keys(map) as Muscle[]).map((m) =>
        map[m]!.map((s, i) =>
          s.kind === 'ellipse' ? (
            <Ellipse key={`${m}${i}`} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={fill(m)} />
          ) : (
            <Path key={`${m}${i}`} d={s.d} fill={fill(m)} />
          ),
        ),
      )}
    </G>
  );
}

export function MuscleMap({ primary, secondary = [], size = 56 }: { primary: Muscle; secondary?: Muscle[]; size?: number }) {
  const fill = (m: Muscle) => (m === primary ? colors.focus : secondary.includes(m) ? '#F5B48A' : IDLE);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      accessibilityLabel={`Works ${primary}${secondary.length ? `, also ${secondary.join(', ')}` : ''}`}
    >
      <Figure map={FRONT} x={0} fill={fill} />
      <Figure map={BACK} x={100} fill={fill} />
    </Svg>
  );
}

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  core: 'Core',
};
