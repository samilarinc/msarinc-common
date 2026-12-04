import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SPACING, readableTextColor } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useRovingGroup } from '../primitives/keyboard';
import { a11yState, CheckGlyph, formStyles, useFormTheme } from './shared';

export interface ColorSwatch {
  /** #rrggbb */
  value: string;
  label: string;
}

/** Okabe–Ito colours, distinguishable with the common forms of colour blindness, plus neutrals. */
export const COLOR_SWATCHES: readonly ColorSwatch[] = [
  { value: '#e69f00', label: 'Orange' },
  { value: '#56b4e9', label: 'Sky blue' },
  { value: '#009e73', label: 'Bluish green' },
  { value: '#f0e442', label: 'Yellow' },
  { value: '#0072b2', label: 'Blue' },
  { value: '#d55e00', label: 'Vermilion' },
  { value: '#cc79a7', label: 'Reddish purple' },
  { value: '#000000', label: 'Black' },
  { value: '#999999', label: 'Grey' },
  { value: '#ffffff', label: 'White' },
];

export interface ColorSwatchPickerProps {
  value?: string;
  onChange: (color: string) => void;
  /** Default: COLOR_SWATCHES. */
  colors?: readonly ColorSwatch[];
  accessibilityLabel: string;
  disabled?: boolean;
  /** Swatch size. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const same = (a: string | undefined, b: string) => !!a && a.toLowerCase() === b.toLowerCase();

/** A wrapping row of colour swatches with radio group semantics. */
export function ColorSwatchPicker({
  value,
  onChange,
  colors: swatches = COLOR_SWATCHES,
  accessibilityLabel,
  disabled = false,
  minHitSize,
  style,
  testID,
}: ColorSwatchPickerProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const select = (index: number) => {
    const next = swatches[index];
    if (next && !same(value, next.value)) onChange(next.value);
  };
  const roving = useRovingGroup({
    count: swatches.length,
    selectedIndex: swatches.findIndex((s) => same(value, s.value)),
    isDisabled: () => disabled,
    onSelect: select,
  });

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.row, disabled && formStyles.disabled, style]}
    >
      {swatches.map((swatch, index) => {
        const selected = same(value, swatch.value);
        return (
          <Pressable
            key={swatch.value}
            accessibilityRole="radio"
            accessibilityLabel={swatch.label}
            {...a11yState({ checked: selected, selected, disabled })}
            disabled={disabled}
            onPress={() => select(index)}
            {...roving(index)}
            testID={testID ? `${testID}-${swatch.value.replace('#', '')}` : undefined}
            style={(state) => [
              styles.swatch,
              {
                width: minTouchSize,
                height: minTouchSize,
                borderRadius: minTouchSize / 2,
                backgroundColor: swatch.value,
                // A thick ring in the text colour marks the selection besides the check mark.
                borderColor: selected ? colors.text : colors.border,
                borderWidth: selected ? 3 : 1,
              },
              state.pressed && formStyles.pressed,
              focusRingStyle(state, focusColor),
            ]}
          >
            {selected ? <CheckGlyph color={readableTextColor(swatch.value, '#ffffff', 3)} size={18} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  swatch: { alignItems: 'center', justifyContent: 'center' },
});
