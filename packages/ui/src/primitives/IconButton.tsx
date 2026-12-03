import React from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { Touchable } from './Touchable';

export interface IconButtonProps {
  /** A text glyph, an element, or a function receiving the foreground colour and size. */
  icon: React.ReactNode | ((color: string, size: number) => React.ReactNode);
  accessibilityLabel: string;
  onPress: () => void;
  onLongPress?: () => void;
  /** Filled with the primary colour, and reported as selected to assistive technology. */
  active?: boolean;
  /** Width and height in px. Default: minTouchSize from ThemeProvider (48). */
  size?: number;
  /** Foreground colour override. */
  tint?: string;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  onLongPress,
  active,
  size,
  tint,
  disabled = false,
  accessibilityHint,
  style,
  testID,
}: IconButtonProps) {
  const { colors, semantic, minTouchSize, borderWidth } = useTheme();
  const side = size ?? minTouchSize;
  const fg = tint ?? (active ? semantic.onPrimary : colors.text);
  const glyphSize = Math.round(side * 0.45);
  const content =
    typeof icon === 'function' ? icon(fg, glyphSize) : typeof icon === 'string' || typeof icon === 'number' ? (
      <Text style={{ color: fg, fontSize: glyphSize }}>{icon}</Text>
    ) : (
      icon
    );

  return (
    <Touchable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      minHitSize={side}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, selected: active }}
      style={[
        styles.button,
        {
          width: side,
          height: side,
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
          borderWidth,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.sm },
  disabled: { opacity: 0.45 },
});
