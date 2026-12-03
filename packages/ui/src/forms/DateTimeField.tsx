import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native';
import { TextField } from './TextField';
import { FieldButton, FieldButtonText, useFormTheme } from './shared';
import { dateTimePattern, formatDateTime, parseDateTime, type DateTimeMode } from './format';

export interface DateTimeFieldProps {
  label: string;
  value: Date | null;
  /** Called with null when the field is emptied; invalid text does not call it. */
  onChange: (value: Date | null) => void;
  /** Default: 'datetime'. */
  mode?: DateTimeMode;
  /**
   * Picks the date order: 'tr-TR' uses dd.MM.yyyy HH:mm, 'en-US' MM/dd/yyyy, other English
   * locales dd/MM/yyyy and no locale ISO yyyy-MM-dd. A leading four-digit year is always read as ISO.
   */
  locale?: string;
  /** Shows a button that sets the current time. */
  nowLabel?: string;
  /** Shown after the field loses focus while its text cannot be parsed. */
  invalidLabel: string;
  error?: string;
  helper?: string;
  required?: boolean;
  /** Default: the expected pattern, e.g. dd.MM.yyyy HH:mm. */
  placeholder?: string;
  disabled?: boolean;
  minHitSize?: number;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// Android has no numeric keyboard with ':' and '.', so it keeps the default one.
const keyboardType = Platform.select<KeyboardTypeOptions>({ ios: 'numbers-and-punctuation', default: 'default' });

const sameTime = (a: Date | null | undefined, b: Date | null) =>
  a === b || (a instanceof Date && b instanceof Date && a.getTime() === b.getTime());

export function DateTimeField({
  label,
  value,
  onChange,
  mode = 'datetime',
  locale,
  nowLabel,
  invalidLabel,
  error,
  helper,
  required,
  placeholder,
  disabled = false,
  minHitSize,
  containerStyle,
  testID,
}: DateTimeFieldProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const [text, setText] = useState(() => formatDateTime(value, mode, locale));
  const [focused, setFocused] = useState(false);
  const parse = (t: string) => parseDateTime(t, mode, locale, value);

  // Only an outside change of value rewrites the text, so partial input survives.
  useEffect(() => {
    if (!sameTime(parse(text), value)) setText(formatDateTime(value, mode, locale));
  }, [value, mode, locale]);

  const handleChange = (next: string) => {
    setText(next);
    const parsed = parse(next);
    if (parsed !== undefined && !sameTime(parsed, value)) onChange(parsed);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parse(text);
    if (parsed !== undefined) setText(formatDateTime(parsed, mode, locale));
  };

  const setNow = () => {
    const now = new Date();
    now.setSeconds(0, 0);
    if (mode === 'date') now.setHours(0, 0);
    setText(formatDateTime(now, mode, locale));
    onChange(now);
  };

  const invalid = !focused && parse(text) === undefined;

  return (
    <TextField
      label={label}
      value={text}
      onChangeText={handleChange}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      error={error ?? (invalid ? invalidLabel : undefined)}
      helper={helper}
      required={required}
      placeholder={placeholder ?? dateTimePattern(mode, locale)}
      editable={!disabled}
      keyboardType={keyboardType}
      autoCorrect={false}
      autoCapitalize="none"
      minHitSize={minHitSize}
      containerStyle={containerStyle}
      testID={testID}
      style={styles.input}
      trailing={
        nowLabel ? (
          <FieldButton
            accessibilityLabel={nowLabel}
            onPress={setNow}
            disabled={disabled}
            size={minTouchSize}
            focusColor={focusColor}
            style={styles.nowButton}
            testID={testID ? `${testID}-now` : undefined}
          >
            <FieldButtonText color={colors.primary}>{nowLabel}</FieldButtonText>
          </FieldButton>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  input: { fontVariant: ['tabular-nums'], minWidth: 120 },
  nowButton: { flexShrink: 1, maxWidth: '50%' },
});
