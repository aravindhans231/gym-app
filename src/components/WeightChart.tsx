import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { chartRange, type WeighIn } from '../lib/bodyweight';
import { shortDate } from '../lib/dates';
import { colors } from '../theme';

const HEIGHT = 180;
const LEFT = 36; // room for the kg labels
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 24; // room for the date labels

/** Line chart of the weekly weigh-ins (most recent 12). */
export function WeightChart({ entries }: { entries: WeighIn[] }) {
  const [width, setWidth] = useState(0);
  const shown = entries.slice(-12);

  if (shown.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          {shown.length === 0
            ? 'Your chart appears here after your first weigh-in.'
            : 'Log next week’s weight to start the line.'}
        </Text>
      </View>
    );
  }

  const { min, max } = chartRange(shown);
  const plotW = Math.max(1, width - LEFT - RIGHT);
  const plotH = HEIGHT - TOP - BOTTOM;
  const x = (i: number) => LEFT + (shown.length === 1 ? plotW / 2 : (i / (shown.length - 1)) * plotW);
  const y = (kg: number) => TOP + (1 - (kg - min) / (max - min)) * plotH;
  const ticks = [min, (min + max) / 2, max];
  const labelEvery = Math.ceil(shown.length / 4);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          {ticks.map((t) => (
            <Line key={`g${t}`} x1={LEFT} x2={width - RIGHT} y1={y(t)} y2={y(t)} stroke={colors.border} strokeWidth={1} />
          ))}
          {ticks.map((t) => (
            <SvgText key={`l${t}`} x={LEFT - 6} y={y(t) + 4} fontSize={11} fill={colors.muted} textAnchor="end">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </SvgText>
          ))}
          <Polyline
            points={shown.map((e, i) => `${x(i)},${y(e.kg)}`).join(' ')}
            fill="none"
            stroke={colors.primary}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {shown.map((e, i) => (
            <Circle key={e.week} cx={x(i)} cy={y(e.kg)} r={i === shown.length - 1 ? 5 : 3.5} fill={colors.primary} />
          ))}
          {shown.map((e, i) =>
            i % labelEvery === 0 || i === shown.length - 1 ? (
              <SvgText
                key={`d${e.week}`}
                x={x(i)}
                y={HEIGHT - 6}
                fontSize={11}
                fill={colors.muted}
                textAnchor={i === 0 ? 'start' : i === shown.length - 1 ? 'end' : 'middle'}
              >
                {shortDate(e.week)}
              </SvgText>
            ) : null,
          )}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { height: 100, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: colors.muted, fontSize: 14, textAlign: 'center' },
});
