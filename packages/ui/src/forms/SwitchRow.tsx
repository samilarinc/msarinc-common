import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SPACING } from '@msarinc/theme-core';
import { SwitchTrack } from './Switch';
import { focusRingStyle } from '../primitives/useFocusRing';
import { webSpaceKey } from '../primitives/keyboard';
import { a11yState, formStyles, useFormTheme } from './shared';

export interface SwitchRowProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  /** Minimum row height. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SwitchRow({ title, subtitle, value, onValueChange, disabled = false, minHitSize, style, testID }: SwitchRowProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const toggle = () => onValueChange(!value);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      {...a11yState({ checked: value, disabled })}
      disabled={disabled}
      onPress={toggle}
      {...webSpaceKey(toggle, disabled)}
      testID={testID}
      style={(state) => [
        styles.row,
        { minHeight: minTouchSize },
        state.pressed && formStyles.pressed,
        disabled && formStyles.disabled,
        style,
        focusRingStyle(state, focusColor),
      ]}
    >
      <View style={styles.text}>
        <Text style={[formStyles.optionLabel, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[formStyles.optionDescription, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      <SwitchTrack value={value} colors={colors} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  text: { flex: 1 },
});
