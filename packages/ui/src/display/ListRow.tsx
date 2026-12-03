import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme } from './shared';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Trailing value; strings are rendered muted and included in the accessibility label. */
  value?: string | ReactNode;
  leading?: ReactNode;
  chevron?: boolean;
  danger?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Overrides the label built from title, subtitle and a string value. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Minimum row height. Default: the theme's primary touch size (56). */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function ListRow({
  title,
  subtitle,
  value,
  leading,
  chevron,
  danger,
  disabled,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityHint,
  minHitSize,
  style,
  testID,
}: ListRowProps) {
  const { colors, tones, primary, focus } = useDisplayTheme(minHitSize);
  const pressable = !!(onPress || onLongPress);
  const textValue = typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
  const label = accessibilityLabel ?? [title, subtitle, textValue].filter(Boolean).join(', ');

  const content = (
    <>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.main}>
        <Text style={[styles.title, { color: danger ? colors.danger : colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {value == null || value === '' ? null : textValue !== undefined ? (
        <Text style={[styles.value, { color: colors.textMuted }]} numberOfLines={2}>
          {textValue}
        </Text>
      ) : (
        <View style={styles.valueNode}>{value}</View>
      )}
      {chevron ? (
        <Text style={[styles.chevron, { color: colors.textMuted }]} importantForAccessibility="no">
          ›
        </Text>
      ) : null}
    </>
  );

  const base = [styles.row, { minHeight: primary, opacity: disabled ? 0.45 : 1 }];

  if (!pressable) {
    // A node value may be a control such as a switch; grouping the row would hide it from screen readers.
    const group = value == null || textValue !== undefined;
    return (
      <View
        accessible={group}
        accessibilityLabel={group ? label : undefined}
        accessibilityHint={accessibilityHint}
        accessibilityState={disabled ? { disabled: true } : undefined}
        style={[...base, { backgroundColor: colors.surface }, style]}
        testID={testID}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={(state) => [
        ...base,
        { backgroundColor: state.pressed && !disabled ? tones.surfaceAlt : colors.surface },
        style,
        focusRingStyle(state, focus),
      ]}
      testID={testID}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  leading: { alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, minWidth: 0 },
  title: { fontSize: 17 },
  subtitle: { fontSize: 14, marginTop: 2 },
  value: { fontSize: 15, maxWidth: '50%', textAlign: 'right' },
  valueNode: { alignItems: 'flex-end', justifyContent: 'center' },
  chevron: { fontSize: FONT_SIZES.xlarge, lineHeight: FONT_SIZES.xlarge + 4, marginLeft: -SPACING.xs },
});
