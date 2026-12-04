import React, { useRef, useState } from 'react';
import {
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { useDisplayTheme, type DisplayTone } from '../display/shared';
import { chartRange, scrubIndex } from './chart';

export interface ChartAxisLabel {
  label: string;
}

export interface LineChartProps {
  /** Evenly spaced y values, left to right. */
  values: number[];
  /** Summary for screen readers, e.g. "Altitude, 1200 to 1850 m". */
  accessibilityLabel: string;
  /** Default: 180. */
  height?: number;
  /** 'area' fills under the line. Default: 'area'. */
  variant?: 'line' | 'area';
  /** Default: 'primary'. */
  tone?: DisplayTone;
  /** Default: the lowest value. */
  minY?: number;
  /** Default: the highest value. */
  maxY?: number;
  /** Labels under the chart at the given data indexes. */
  xLabels?: (ChartAxisLabel & { index: number })[];
  /** Horizontal grid lines with labels on the left, at the given y values. */
  yLabels?: (ChartAxisLabel & { value: number })[];
  /** Width reserved for the y labels. Default: 40 with yLabels, else 0. */
  yAxisWidth?: number;
  /** Draws a marker on this point, e.g. the index last passed to onScrub. */
  selectedIndex?: number | null;
  /** Called with the nearest index while a finger moves over the chart (only when it changes). */
  onScrub?: (index: number) => void;
  /** The finger was lifted. */
  onScrubEnd?: () => void;
  /** Spoken value for the point at this index while a screen reader adjusts the chart. Default: the number. */
  accessibilityValueText?: (index: number) => string;
  /** Default: 2. */
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PAD_TOP = 8;
const PAD_RIGHT = 8;
const X_LABEL_SPACE = 20;
const LABEL_SIZE = 11;

/** Line or area chart drawn with react-native-svg; scrubbing reports the nearest index through onScrub. */
export function LineChart({
  values,
  accessibilityLabel,
  height = 180,
  variant = 'area',
  tone = 'primary',
  minY,
  maxY,
  xLabels,
  yLabels,
  yAxisWidth,
  selectedIndex,
  onScrub,
  onScrubEnd,
  accessibilityValueText,
  strokeWidth = 2,
  style,
  testID,
}: LineChartProps) {
  const { colors, tones } = useDisplayTheme();
  const [width, setWidth] = useState(0);
  const lastIndex = useRef(-1);
  const gesture = useRef({ x: 0, y: 0, horizontal: false });
  const color = tones[tone];
  const count = values.length;

  const left = yAxisWidth ?? (yLabels?.length ? 40 : 0);
  const bottomPad = xLabels?.length ? X_LABEL_SPACE : 4;
  const plotW = Math.max(0, width - left - PAD_RIGHT);
  const plotH = Math.max(0, height - PAD_TOP - bottomPad);
  const range = chartRange(values, minY, maxY);
  const x = (i: number) => left + (count > 1 ? (i * plotW) / (count - 1) : plotW / 2);
  const y = (v: number) => PAD_TOP + (1 - (v - range.min) / (range.max - range.min)) * plotH;

  let line = '';
  values.forEach((v, i) => {
    line += `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
  });
  const baseY = PAD_TOP + plotH;
  const area = count > 0 ? `${line}L${x(count - 1).toFixed(1)} ${baseY}L${x(0).toFixed(1)} ${baseY}Z` : '';

  const scrub = (e: GestureResponderEvent) => {
    const index = scrubIndex(e.nativeEvent.locationX, plotW, count);
    if (index >= 0 && index !== lastIndex.current) {
      lastIndex.current = index;
      onScrub?.(index);
    }
  };
  const grant = (e: GestureResponderEvent) => {
    gesture.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, horizontal: false };
    scrub(e);
  };
  const move = (e: GestureResponderEvent) => {
    const g = gesture.current;
    if (!g.horizontal) {
      const dx = Math.abs(e.nativeEvent.pageX - g.x);
      const dy = Math.abs(e.nativeEvent.pageY - g.y);
      // Until the drag is clearly horizontal a parent ScrollView may take the gesture over.
      if (dx > dy && dx > 4) g.horizontal = true;
      else return;
    }
    scrub(e);
  };
  const endScrub = () => {
    gesture.current.horizontal = false;
    lastIndex.current = -1;
    onScrubEnd?.();
  };

  const handleAction = (e: AccessibilityActionEvent) => {
    if (!onScrub || count === 0) return;
    const current = selectedIndex ?? -1;
    const step = e.nativeEvent.actionName === 'increment' ? 1 : e.nativeEvent.actionName === 'decrement' ? -1 : 0;
    if (step) onScrub(Math.min(count - 1, Math.max(0, current < 0 ? 0 : current + step)));
  };

  const selected = selectedIndex != null && selectedIndex >= 0 && selectedIndex < count ? selectedIndex : null;
  const scrubbable = !!onScrub && count > 0;

  return (
    <View
      accessible
      accessibilityRole={scrubbable ? 'adjustable' : 'image'}
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={
        scrubbable && selected !== null
          ? { text: accessibilityValueText ? accessibilityValueText(selected) : String(values[selected]) }
          : undefined
      }
      accessibilityActions={scrubbable ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={scrubbable ? handleAction : undefined}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ height, width: '100%' }, style]}
      testID={testID}
    >
      {width > 0 ? (
        <Svg width={width} height={height} pointerEvents="none">
          {yLabels?.map((l) => {
            const ly = y(l.value);
            return (
              <React.Fragment key={`y-${l.value}`}>
                <Line x1={left} x2={left + plotW} y1={ly} y2={ly} stroke={colors.border} strokeWidth={1} />
                <SvgText x={left - 4} y={ly + LABEL_SIZE / 3} fontSize={LABEL_SIZE} fill={colors.textMuted} textAnchor="end">
                  {l.label}
                </SvgText>
              </React.Fragment>
            );
          })}
          {variant === 'area' && area ? <Path d={area} fill={color} fillOpacity={0.2} /> : null}
          {line ? (
            <Path d={line} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {xLabels?.map((l) => {
            if (l.index < 0 || l.index >= count) return null;
            const anchor = l.index === 0 && count > 1 ? 'start' : l.index === count - 1 && count > 1 ? 'end' : 'middle';
            return (
              <SvgText
                key={`x-${l.index}`}
                x={x(l.index)}
                y={height - 5}
                fontSize={LABEL_SIZE}
                fill={colors.textMuted}
                textAnchor={anchor}
              >
                {l.label}
              </SvgText>
            );
          })}
          {selected !== null ? (
            <>
              <Line x1={x(selected)} x2={x(selected)} y1={PAD_TOP} y2={baseY} stroke={colors.text} strokeWidth={1} />
              <Circle cx={x(selected)} cy={y(values[selected])} r={5} fill={color} stroke={colors.background} strokeWidth={2} />
            </>
          ) : null}
        </Svg>
      ) : null}
      {scrubbable ? (
        <View
          style={{ position: 'absolute', top: 0, bottom: 0, left, width: plotW }}
          onStartShouldSetResponder={() => true}
          onResponderTerminationRequest={() => !gesture.current.horizontal}
          onResponderGrant={grant}
          onResponderMove={move}
          onResponderRelease={endScrub}
          onResponderTerminate={endScrub}
        />
      ) : null}
    </View>
  );
}
