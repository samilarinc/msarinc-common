import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useRovingGroup } from '../primitives/keyboard';
import { a11yState, formStyles, useFormTheme } from './shared';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
  testID?: string;
}

export interface ChoiceListProps<T extends string> {
  value: T;
  options: ChoiceOption<T>[];
  onChange: (value: T) => void;
  /** Label of the radio group as a whole. */
  accessibilityLabel?: string;
  /** Draws a divider between rows. Default: true. */
  dividers?: boolean;
  /** Minimum row height. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
}

const RADIO = 22;

export function ChoiceList<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  dividers = true,
  minHitSize,
  style,
}: ChoiceListProps<T>) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const select = (index: number) => {
    const next = options[index];
    if (next && !next.disabled && next.value !== value) onChange(next.value);
  };
  const roving = useRovingGroup({
    count: options.length,
    selectedIndex: options.findIndex((o) => o.value === value),
    isDisabled: (i) => !!options[i]?.disabled,
    onSelect: select,
  });
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={style}>
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityHint={option.description}
            {...a11yState({ checked: selected, selected, disabled: option.disabled })}
            disabled={option.disabled}
            onPress={() => select(index)}
            {...roving(index)}
            testID={option.testID}
            style={(state) => [
              styles.row,
              { minHeight: minTouchSize },
              dividers && index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
              state.pressed && formStyles.pressed,
              option.disabled && formStyles.disabled,
              focusRingStyle(state, focusColor),
            ]}
          >
            <View style={styles.text}>
              <Text style={[formStyles.optionLabel, { color: colors.text }, selected && styles.selectedLabel]}>
                {option.label}
              </Text>
              {option.description ? (
                <Text style={[formStyles.optionDescription, { color: colors.textMuted }]}>{option.description}</Text>
              ) : null}
            </View>
            <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.textMuted }]}>
              {selected ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  text: { flex: 1 },
  selectedLabel: { fontWeight: '600' },
  radio: {
    width: RADIO,
    height: RADIO,
    borderRadius: RADIO / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: RADIO / 2, height: RADIO / 2, borderRadius: RADIO / 4 },
});
