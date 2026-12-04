import React, { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme, type DisplayTone } from './shared';

export interface StatTileProps {
  value: string | number;
  label: string;
  unit?: string;
  /** Second line under the label, e.g. a time or trend. */
  caption?: string;
  /** Colours the value; 'default' uses the text colour. Default: 'default'. */
  tone?: 'default' | DisplayTone;
  /** Value font size. Default: 32. */
  valueSize?: number;
  onPress?: () => void;
  accessibilityHint?: string;
  /** Default: "label, value unit, caption". */
  accessibilityLabel?: string;
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function StatTile({
  value,
  label,
  unit,
  caption,
  tone = 'default',
  valueSize = 32,
  onPress,
  accessibilityHint,
  accessibilityLabel,
  minHitSize,
  style,
  testID,
}: StatTileProps) {
  const { colors, tones, borderWidth, min, focus } = useDisplayTheme(minHitSize);
  const valueColor = tone === 'default' ? colors.text : tones[tone];
  const a11yLabel =
    accessibilityLabel ?? [label, unit ? `${value} ${unit}` : String(value), caption].filter(Boolean).join(', ');
  const base = [styles.tile, { minHeight: min, backgroundColor: colors.surface, borderColor: colors.border, borderWidth }];

  const content = (
    <>
      <View style={styles.valueRow}>
        <Text
          style={[styles.value, { color: valueColor, fontSize: valueSize, lineHeight: Math.round(valueSize * 1.15) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
        >
          {value}
        </Text>
        {unit ? <Text style={[styles.unit, { color: colors.textMuted }]}>{unit}</Text> : null}
      </View>
      <Text style={[styles.label, { color: colors.textMuted }]} numberOfLines={2}>
        {label}
      </Text>
      {caption ? (
        <Text style={[styles.caption, { color: colors.textMuted }]} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={a11yLabel} style={[...base, style]} testID={testID}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      testID={testID}
      style={(state) => [
        ...base,
        state.pressed && { backgroundColor: tones.surfaceAlt },
        style,
        focusRingStyle(state, focus),
      ]}
    >
      {content}
    </Pressable>
  );
}

export interface StatGridProps {
  /** StatTile elements (or anything else), laid out left to right in rows. */
  children: ReactNode;
  /** 2 to 4. Default: 2. */
  columns?: 2 | 3 | 4;
  /** Space between tiles. Default: SPACING.sm. */
  gap?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Equal-width columns; the last row is padded so its tiles keep the column width. */
export function StatGrid({ children, columns = 2, gap = SPACING.sm, style, testID }: StatGridProps) {
  const cols = Math.min(4, Math.max(2, Math.round(columns)));
  const items = Children.toArray(children);
  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));

  return (
    <View style={[{ gap }, style]} testID={testID}>
      {rows.map((row, r) => (
        <View key={r} style={[styles.row, { gap }]}>
          {row.map((item, c) => (
            <View key={c} style={styles.cell}>
              {item}
            </View>
          ))}
          {Array.from({ length: cols - row.length }, (_, k) => (
            <View key={`pad-${k}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.md, justifyContent: 'center', gap: 2 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.xs },
  value: { fontWeight: '700', fontVariant: ['tabular-nums'], flexShrink: 1 },
  unit: { fontSize: FONT_SIZES.medium, fontWeight: '600' },
  label: { fontSize: FONT_SIZES.small + 1, fontWeight: '600' },
  caption: { fontSize: FONT_SIZES.small },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  cell: { flex: 1, minWidth: 0 },
});
