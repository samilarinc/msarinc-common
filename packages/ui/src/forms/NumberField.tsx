import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, SPACING } from '@msarinc/theme-core';
import { TextField } from './TextField';
import { FieldButton, FieldButtonText, useFormTheme } from './shared';
import { countDecimals, formatNumber, parseNumber, roundTo } from './format';

export interface NumberFieldProps {
  label: string;
  value: number | null;
  /** Called with null when the field is emptied. Out-of-range values are clamped on blur. */
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Stepper increment. Default: 1. */
  step?: number;
  /** Fixed number of decimals; the value is rounded to it on blur. */
  decimals?: number;
  unit?: string;
  /** Picks the decimal separator used to display the value ('tr-TR' shows a comma). Both are accepted when typing. */
  locale?: string;
  error?: string;
  helper?: string;
  /** Shown after the field loses focus while its text is not a number. */
  invalidLabel: string;
  /** Default: true. */
  showSteppers?: boolean;
  /** Default: '-'. */
  decrementLabel?: string;
  /** Default: '+'. */
  incrementLabel?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  minHitSize?: number;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  decimals,
  unit,
  locale,
  error,
  helper,
  invalidLabel,
  showSteppers = true,
  decrementLabel = '-',
  incrementLabel = '+',
  required,
  placeholder,
  disabled = false,
  minHitSize,
  containerStyle,
  testID,
}: NumberFieldProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const [text, setText] = useState(() => formatNumber(value, decimals, locale));
  const [focused, setFocused] = useState(false);

  // Only an outside change of value rewrites the text, so partial input such as '1,' survives.
  useEffect(() => {
    if (parseNumber(text) !== value) setText(formatNumber(value, decimals, locale));
  }, [value]);

  const precision = decimals ?? Math.max(countDecimals(step), countDecimals(min ?? 0), countDecimals(max ?? 0));
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const inRange = (n: number) => clamp(n) === n;
  const normalize = (n: number) => roundTo(clamp(n), decimals ?? Math.max(precision, countDecimals(n)));

  const commit = (n: number | null) => {
    setText(formatNumber(n, decimals, locale));
    if (n !== value) onChange(n);
  };

  const handleChange = (next: string) => {
    setText(next);
    const parsed = parseNumber(next);
    if (parsed === null) onChange(null);
    else if (parsed !== undefined && inRange(parsed)) onChange(parsed);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseNumber(text);
    if (parsed === undefined) return;
    commit(parsed === null ? null : normalize(parsed));
  };

  const stepBy = (direction: 1 | -1) => {
    const parsed = parseNumber(text);
    const base = typeof parsed === 'number' ? parsed : (value ?? min ?? 0);
    commit(roundTo(clamp(base + direction * step), precision));
  };

  const parsedText = parseNumber(text);
  const invalid = !focused && parsedText === undefined;
  const allowNegative = min === undefined || min < 0;
  const keyboardType: KeyboardTypeOptions = allowNegative
    ? (Platform.select<KeyboardTypeOptions>({ ios: 'numbers-and-punctuation', default: 'numeric' }) ?? 'numeric')
    : decimals === 0
      ? 'number-pad'
      : 'decimal-pad';

  const current = typeof parsedText === 'number' ? parsedText : value;

  return (
    <TextField
      label={label}
      accessibilityLabel={unit ? `${label}, ${unit}` : label}
      value={text}
      onChangeText={handleChange}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      error={error ?? (invalid ? invalidLabel : undefined)}
      helper={helper}
      required={required}
      placeholder={placeholder}
      editable={!disabled}
      keyboardType={keyboardType}
      minHitSize={minHitSize}
      containerStyle={containerStyle}
      testID={testID}
      style={styles.input}
      leading={
        showSteppers ? (
          <FieldButton
            focusColor={focusColor}
            accessibilityLabel={decrementLabel}
            onPress={() => stepBy(-1)}
            disabled={disabled || (min !== undefined && current !== null && current <= min)}
            size={minTouchSize}
            testID={testID ? `${testID}-decrement` : undefined}
          >
            <FieldButtonText color={colors.primary}>{'−'}</FieldButtonText>
          </FieldButton>
        ) : undefined
      }
      trailing={
        <>
          {unit ? <Text style={[styles.unit, { color: colors.textMuted }]}>{unit}</Text> : null}
          {showSteppers ? (
            <FieldButton
              focusColor={focusColor}
              accessibilityLabel={incrementLabel}
              onPress={() => stepBy(1)}
              disabled={disabled || (max !== undefined && current !== null && current >= max)}
              size={minTouchSize}
              testID={testID ? `${testID}-increment` : undefined}
            >
              <FieldButtonText color={colors.primary}>+</FieldButtonText>
            </FieldButton>
          ) : null}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  input: { fontVariant: ['tabular-nums'] },
  unit: { fontSize: FONT_SIZES.medium, paddingHorizontal: SPACING.xs },
});
