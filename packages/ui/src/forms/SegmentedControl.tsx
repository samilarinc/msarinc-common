import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useRovingGroup } from '../primitives/keyboard';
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
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const height = size === 'lg' ? minTouchSize + 8 : minTouchSize;
  const select = (index: number) => {
    const next = options[index];
    if (next && next.value !== value) onChange(next.value);
  };
  const roving = useRovingGroup({
    count: options.length,
    selectedIndex: options.findIndex((o) => o.value === value),
    isDisabled: () => disabled,
    onSelect: select,
  });
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.container, { borderColor: colors.border, backgroundColor: colors.surface }, disabled && formStyles.disabled, style]}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            {...a11yState({ checked: selected, selected, disabled })}
            disabled={disabled}
            onPress={() => select(index)}
            {...roving(index)}
            testID={option.testID}
            style={(state) => [
              styles.segment,
              { minHeight: height, minWidth: minTouchSize },
              selected && { backgroundColor: colors.primary },
              state.pressed && !selected && formStyles.pressed,
              focusRingStyle(state, focusColor),
            ]}
          >
            <Text
              numberOfLines={2}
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
  label: { fontSize: FONT_SIZES.medium - 1, fontWeight: '600', textAlign: 'center' },
  labelLarge: { fontSize: FONT_SIZES.large - 2 },
});
