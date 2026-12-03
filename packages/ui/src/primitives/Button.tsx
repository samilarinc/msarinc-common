import React, { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING, TOUCH } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { Touchable } from './Touchable';

export type ButtonKind = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'lg';

/** Either a ready element or a function that receives the button's foreground colour. */
export type IconSlot = ReactNode | ((color: string) => ReactNode);

export interface ButtonProps {
  label: string;
  onPress: () => void;
  /** Default: 'secondary'. */
  kind?: ButtonKind;
  /** 'md' is minTouchSize high, 'lg' at least TOUCH.primary (56). Default: 'md'. */
  size?: ButtonSize;
  /** Shows a spinner in place of the icon and ignores presses. */
  busy?: boolean;
  disabled?: boolean;
  icon?: IconSlot;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
  /** Default: label. */
  accessibilityLabel?: string;
  minHitSize?: number;
}

export function Button({
  label,
  onPress,
  kind = 'secondary',
  size = 'md',
  busy = false,
  disabled = false,
  icon,
  fullWidth = false,
  style,
  testID,
  accessibilityHint,
  accessibilityLabel,
  minHitSize,
}: ButtonProps) {
  const { colors, semantic, minTouchSize, borderWidth } = useTheme();
  const base = minHitSize ?? minTouchSize;
  const height = size === 'lg' ? Math.max(TOUCH.primary, base) : base;

  const palette = {
    primary: { bg: colors.primary, fg: semantic.onPrimary, border: colors.primary },
    secondary: { bg: semantic.surfaceAlt, fg: colors.text, border: colors.border },
    danger: { bg: colors.danger, fg: semantic.onDanger, border: colors.danger },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
  }[kind];
  const inactive = disabled || busy;
  const iconNode = typeof icon === 'function' ? icon(palette.fg) : icon;
  const fontSize = size === 'lg' ? 18 : FONT_SIZES.medium;

  return (
    <Touchable
      onPress={onPress}
      disabled={inactive}
      minHitSize={height}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy }}
      style={[
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth,
          paddingHorizontal: size === 'lg' ? SPACING.lg : SPACING.md,
        },
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : typeof iconNode === 'string' || typeof iconNode === 'number' ? (
        <Text style={{ color: palette.fg, fontSize }}>{iconNode}</Text>
      ) : (
        iconNode
      )}
      <Text style={[styles.label, { color: palette.fg, fontSize }]} numberOfLines={2}>
        {label}
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.sm,
    flexShrink: 1,
    maxWidth: '100%',
  },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.45 },
  label: { fontWeight: '600', textAlign: 'center', flexShrink: 1 },
});
