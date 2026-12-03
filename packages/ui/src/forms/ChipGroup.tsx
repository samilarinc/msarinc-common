import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useRovingGroup, webSpaceKey } from '../primitives/keyboard';
import { a11yState, formStyles, useFormTheme } from './shared';

export interface ChipOption<T extends string> {
  value: T;
  /** Shown as text unless content or color is set; always used as the accessibility label. */
  label: string;
  /** Replaces the label text, e.g. with an icon. */
  content?: ReactNode;
  /** Without content, the chip shows only a swatch of this color. */
  color?: string;
  disabled?: boolean;
  testID?: string;
}

interface ChipGroupBaseProps<T extends string> {
  options: ChipOption<T>[];
  /** Label of the group as a whole. */
  accessibilityLabel?: string;
  /** Minimum chip size. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
}

export interface ChipGroupSingleProps<T extends string> extends ChipGroupBaseProps<T> {
  mode: 'single';
  value: T | null;
  onChange: (value: T | null) => void;
  /** Pressing the selected chip clears the selection. Default: false. */
  allowDeselect?: boolean;
}

export interface ChipGroupMultiProps<T extends string> extends ChipGroupBaseProps<T> {
  mode: 'multi';
  value: T[];
  onChange: (value: T[]) => void;
}

export type ChipGroupProps<T extends string> = ChipGroupSingleProps<T> | ChipGroupMultiProps<T>;

// Overloads instead of the union so T is inferred from value and options in JSX.
export function ChipGroup<T extends string>(props: ChipGroupSingleProps<T>): React.ReactElement;
export function ChipGroup<T extends string>(props: ChipGroupMultiProps<T>): React.ReactElement;
export function ChipGroup<T extends string>(props: ChipGroupProps<T>): React.ReactElement {
  const { options, accessibilityLabel, minHitSize, style } = props;
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const swatchSize = Math.round(minTouchSize * 0.5);

  const isSelected = (v: T) => (props.mode === 'multi' ? props.value.includes(v) : props.value === v);

  const toggle = (v: T) => {
    if (props.mode === 'multi') {
      props.onChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v]);
    } else if (props.value !== v) {
      props.onChange(v);
    } else if (props.allowDeselect) {
      props.onChange(null);
    }
  };

  const single = props.mode === 'single';
  const roving = useRovingGroup({
    count: options.length,
    selectedIndex: single ? options.findIndex((o) => o.value === props.value) : -1,
    isDisabled: (i) => !!options[i]?.disabled,
    onSelect: (i) => {
      const option = options[i];
      if (option) toggle(option.value);
    },
  });

  return (
    <View
      accessibilityRole={props.mode === 'single' ? 'radiogroup' : undefined}
      role={props.mode === 'multi' ? 'group' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.group, style]}
    >
      {options.map((option, index) => {
        const selected = isSelected(option.value);
        const swatchOnly = option.content === undefined && option.color !== undefined;
        return (
          <Pressable
            key={option.value}
            accessibilityRole={props.mode === 'single' ? 'radio' : 'checkbox'}
            accessibilityLabel={option.label}
            {...a11yState({ checked: selected, disabled: option.disabled })}
            disabled={option.disabled}
            onPress={() => toggle(option.value)}
            {...(single ? roving(index) : webSpaceKey(() => toggle(option.value), option.disabled))}
            testID={option.testID}
            style={(state) => [
              styles.chip,
              {
                minHeight: minTouchSize,
                minWidth: minTouchSize,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: colors.surface,
              },
              swatchOnly && styles.swatchChip,
              state.pressed && formStyles.pressed,
              option.disabled && formStyles.disabled,
              focusRingStyle(state, focusColor),
            ]}
          >
            {option.content !== undefined ? (
              option.content
            ) : swatchOnly ? (
              <View
                style={{
                  width: swatchSize,
                  height: swatchSize,
                  borderRadius: swatchSize / 2,
                  backgroundColor: option.color,
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.border,
                }}
              />
            ) : (
              <Text style={[styles.label, { color: selected ? colors.primary : colors.text }, selected && styles.labelSelected]}>
                {option.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
  },
  swatchChip: { paddingHorizontal: 0, borderRadius: RADIUS.md },
  label: { fontSize: FONT_SIZES.medium - 1, fontWeight: '500' },
  labelSelected: { fontWeight: '700' },
});
