import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { useDisplayTheme, withAlpha, type DisplayTone } from './shared';

export type BadgeTone = DisplayTone;

export interface BadgeProps {
  label: string;
  /** Default: 'neutral'. */
  tone?: BadgeTone;
  /** Shows a filled dot in the tone color before the label. */
  dot?: boolean;
  /** Default: 'md'. */
  size?: 'sm' | 'md';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Status pill. The label keeps the theme's text color so it stays readable in every palette. */
export default function Badge({ label, tone = 'neutral', dot, size = 'md', accessibilityLabel, style, testID }: BadgeProps) {
  const { colors, tones, borderWidth } = useDisplayTheme();
  const toneColor = tones[tone];
  const sm = size === 'sm';

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.badge,
        sm ? styles.sm : styles.md,
        { borderColor: toneColor, borderWidth, backgroundColor: withAlpha(toneColor, 0.16) },
        style,
      ]}
      testID={testID}
    >
      {dot ? <View style={[styles.dot, sm && styles.dotSm, { backgroundColor: toneColor }]} /> : null}
      <Text style={[styles.label, sm && styles.labelSm, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    gap: 6,
  },
  md: { paddingHorizontal: SPACING.sm + 2, paddingVertical: 3 },
  sm: { paddingHorizontal: 6, paddingVertical: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotSm: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 13, fontWeight: '600' },
  labelSm: { fontSize: 11 },
});
