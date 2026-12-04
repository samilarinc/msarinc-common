import React from 'react';
import { StyleSheet, Text, View, type AccessibilityActionEvent, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, SPACING, TOUCH } from '@msarinc/theme-core';
import { IconButton } from '../primitives/IconButton';
import { ChipGroup, type ChipOption } from './ChipGroup';
import { formStyles, useFormTheme } from './shared';
import { stepValue } from './stepper';

export type StepperPreset = number | { value: number; label: string };

export interface StepperFieldProps {
  label: string;
  value: number;
  /** Always called with a value inside [min, max]. */
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Default: 1. */
  step?: number;
  unit?: string;
  /** Quick-pick chips under the stepper; a number is shown through formatValue. Presets are clamped, not snapped. */
  presets?: StepperPreset[];
  /** Accessibility label of the preset chip group. */
  presetsLabel?: string;
  /** Accessibility label of the − button, e.g. "Decrease". */
  decrementLabel: string;
  /** Accessibility label of the + button, e.g. "Increase". */
  incrementLabel: string;
  /** Default: String(value). */
  formatValue?: (value: number) => string;
  helper?: string;
  /** 'lg' makes the −/+ buttons at least TOUCH.primary (56). Default: 'lg'. */
  size?: 'md' | 'lg';
  disabled?: boolean;
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function Glyph({ color, size, plus }: { color: string; size: number; plus: boolean }) {
  const bar: ViewStyle = { position: 'absolute', backgroundColor: color, borderRadius: 2 };
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[bar, { width: size, height: 3 }]} />
      {plus ? <View style={[bar, { width: 3, height: size }]} /> : null}
    </View>
  );
}

/** Large −/+ stepper with a big value and optional preset chips; the value is kept on the step grid within min..max. */
export function StepperField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  presets,
  presetsLabel,
  decrementLabel,
  incrementLabel,
  formatValue = String,
  helper,
  size = 'lg',
  disabled = false,
  minHitSize,
  style,
  testID,
}: StepperFieldProps) {
  const { colors, minTouchSize } = useFormTheme(minHitSize);
  const buttonSize = size === 'lg' ? Math.max(TOUCH.primary, minTouchSize) : minTouchSize;
  const atMin = min !== undefined && value <= min;
  const atMax = max !== undefined && value >= max;
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const text = formatValue(value);

  const move = (direction: 1 | -1) => {
    const next = stepValue(value, direction, step, min, max);
    if (next !== value) onChange(next);
  };

  const handleAction = (e: AccessibilityActionEvent) => {
    if (disabled) return;
    if (e.nativeEvent.actionName === 'increment') move(1);
    else if (e.nativeEvent.actionName === 'decrement') move(-1);
  };

  const options: ChipOption<string>[] = (presets ?? []).map((p) => {
    const v = typeof p === 'number' ? p : p.value;
    const shown = typeof p === 'number' ? formatValue(p) : p.label;
    return {
      value: String(v),
      label: unit && typeof p === 'number' ? `${shown} ${unit}` : shown,
      disabled: disabled || clamp(v) !== v,
      testID: testID ? `${testID}-preset-${v}` : undefined,
    };
  });

  return (
    <View style={[styles.container, disabled && formStyles.disabled, style]} testID={testID}>
      <Text style={[formStyles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.row}>
        <IconButton
          icon={(color) => <Glyph color={color} size={Math.round(buttonSize * 0.4)} plus={false} />}
          accessibilityLabel={decrementLabel}
          onPress={() => move(-1)}
          disabled={disabled || atMin}
          size={buttonSize}
          tint={colors.primary}
          testID={testID ? `${testID}-decrement` : undefined}
        />
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min, max, now: value, text: unit ? `${text} ${unit}` : text }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={handleAction}
          style={[styles.value, { minHeight: buttonSize }]}
        >
          <Text style={[styles.valueText, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
            {text}
          </Text>
          {unit ? <Text style={[styles.unit, { color: colors.textMuted }]}>{unit}</Text> : null}
        </View>
        <IconButton
          icon={(color) => <Glyph color={color} size={Math.round(buttonSize * 0.4)} plus />}
          accessibilityLabel={incrementLabel}
          onPress={() => move(1)}
          disabled={disabled || atMax}
          size={buttonSize}
          tint={colors.primary}
          testID={testID ? `${testID}-increment` : undefined}
        />
      </View>
      {options.length > 0 ? (
        <ChipGroup
          mode="single"
          options={options}
          value={options.find((o) => Number(o.value) === value)?.value ?? null}
          onChange={(v) => v !== null && onChange(clamp(Number(v)))}
          accessibilityLabel={presetsLabel}
          minHitSize={minHitSize}
        />
      ) : null}
      {helper ? <Text style={[formStyles.helper, { color: colors.textMuted }]}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  value: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.xs },
  valueText: { fontSize: FONT_SIZES.xxlarge, fontWeight: '700', fontVariant: ['tabular-nums'], flexShrink: 1 },
  unit: { fontSize: FONT_SIZES.medium, fontWeight: '600' },
});
