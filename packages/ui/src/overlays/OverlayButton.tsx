import React from 'react';
import { Pressable, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { LARGE_HIT_SIZE, type OverlayColors } from './shared';

export type OverlayActionKind = 'primary' | 'secondary' | 'danger' | 'ghost';

interface OverlayButtonProps {
  label: string;
  onPress: () => void;
  kind?: OverlayActionKind;
  /** 'lg' is at least 56 high, like Button size 'lg'. Default: 'md'. */
  size?: 'md' | 'lg';
  colors: OverlayColors;
  minHit: number;
  borderWidth?: number;
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Action button shared by the overlays, styled like Button. */
export default function OverlayButton({
  label,
  onPress,
  kind = 'secondary',
  size = 'md',
  colors,
  minHit,
  borderWidth = 1,
  accessibilityLabel,
  disabled,
  style,
}: OverlayButtonProps) {
  const look = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.surfaceAlt, fg: colors.text, border: colors.border },
    danger: { bg: colors.danger, fg: colors.onDanger, border: colors.danger },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
  }[kind];
  const height = size === 'lg' ? Math.max(LARGE_HIT_SIZE, minHit) : minHit;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={(state) => [
        styles.button,
        {
          minHeight: height,
          minWidth: minHit,
          backgroundColor: look.bg,
          borderColor: look.border,
          borderWidth,
        },
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        style,
        focusRingStyle(state, colors.focus),
      ]}
    >
      <Text style={[styles.label, { color: look.fg, fontSize: size === 'lg' ? 18 : FONT_SIZES.medium }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
    maxWidth: '100%',
  },
  label: { fontWeight: '600', textAlign: 'center' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
