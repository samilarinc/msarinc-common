import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { webSpaceKey } from '../primitives/keyboard';
import { a11yState, CheckGlyph, formStyles, useFormTheme } from './shared';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  /** Minimum row height. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const BOX = 24;

export function Checkbox({ checked, onChange, label, description, disabled = false, minHitSize, style, testID }: CheckboxProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const toggle = () => onChange(!checked);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityHint={description}
      {...a11yState({ checked, disabled })}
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
      <View
        style={[
          styles.box,
          {
            borderColor: checked ? colors.primary : colors.textMuted,
            backgroundColor: checked ? colors.primary : colors.surface,
          },
        ]}
      >
        {checked ? <CheckGlyph color={colors.onPrimary} /> : null}
      </View>
      <View style={styles.text}>
        <Text style={[formStyles.optionLabel, { color: colors.text }]}>{label}</Text>
        {description ? (
          <Text style={[formStyles.optionDescription, { color: colors.textMuted }]}>{description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.xs },
  box: {
    width: BOX,
    height: BOX,
    borderRadius: RADIUS.sm / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
});
