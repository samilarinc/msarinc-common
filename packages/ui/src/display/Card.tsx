import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { useDisplayTheme } from './shared';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** 'danger' and 'warning' draw a colored border with a thicker leading edge. Default: 'default'. */
  tone?: 'default' | 'danger' | 'warning';
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function Card({
  children,
  onPress,
  onLongPress,
  tone = 'default',
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: CardProps) {
  const { colors, tones, borderWidth } = useDisplayTheme();
  const borderColor = tone === 'default' ? colors.border : tones[tone];
  const base = [
    styles.card,
    { backgroundColor: colors.surface, borderColor, borderWidth },
    tone !== 'default' && { borderLeftWidth: borderWidth + 3 },
    disabled && styles.disabled,
  ];

  if (!onPress && !onLongPress) {
    return (
      <View style={[...base, style]} accessibilityLabel={accessibilityLabel} testID={testID}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [...base, pressed && !disabled && { backgroundColor: tones.surfaceAlt }, style]}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RADIUS.md, borderWidth: 1, padding: SPACING.md },
  disabled: { opacity: 0.45 },
});
