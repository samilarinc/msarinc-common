import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { a11yState, formStyles, useFormTheme } from './shared';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  accessibilityLabel?: string;
  testID?: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  /** 'lg' adds 8px to the height and uses a larger font. Default: 'md'. */
  size?: 'md' | 'lg';
  /** Label of the control as a whole. */
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Minimum segment height. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
  accessibilityLabel,
  disabled = false,
  minHitSize,
  style,
}: SegmentedControlProps<T>) {
  const { colors, minTouchSize } = useFormTheme(minHitSize);
  const height = size === 'lg' ? minTouchSize + 8 : minTouchSize;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.container, { borderColor: colors.border, backgroundColor: colors.surface }, disabled && formStyles.disabled, style]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            {...a11yState({ checked: selected, selected, disabled })}
            disabled={disabled}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            testID={option.testID}
            style={({ pressed }) => [
              styles.segment,
              { minHeight: height, minWidth: minTouchSize },
              selected && { backgroundColor: colors.primary },
              pressed && !selected && formStyles.pressed,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                size === 'lg' && styles.labelLarge,
                { color: selected ? colors.onPrimary : colors.text },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', borderWidth: 2, borderRadius: RADIUS.sm, padding: 2, gap: 2 },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm - 2,
  },
  label: { fontSize: FONT_SIZES.medium - 1, fontWeight: '600' },
  labelLarge: { fontSize: FONT_SIZES.large - 2 },
});
