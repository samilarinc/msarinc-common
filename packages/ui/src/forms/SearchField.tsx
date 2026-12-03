import React, { forwardRef, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { CrossGlyph, FIELD_BORDER, FieldButton, useFormTheme, webNoOutline } from './shared';

export interface SearchFieldProps extends TextInputProps {
  accessibilityLabel: string;
  /** Accessibility label of the clear button. */
  clearLabel: string;
  /** Called by the clear button. Without it the field calls onChangeText(''). */
  onClear?: () => void;
  leading?: ReactNode;
  /** Replaces the drawn cross in the clear button. */
  clearIcon?: ReactNode;
  /** Minimum height of the field and size of the clear button. Default: minTouchSize, else 48. */
  minHitSize?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export const SearchField = forwardRef<TextInput, SearchFieldProps>(function SearchField(
  {
    accessibilityLabel,
    clearLabel,
    onClear,
    leading,
    clearIcon,
    minHitSize,
    containerStyle,
    style,
    value,
    defaultValue,
    onChangeText,
    editable = true,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const [focused, setFocused] = useState(false);
  const [uncontrolledText, setUncontrolledText] = useState(defaultValue ?? '');
  const inputRef = useRef<TextInput>(null);
  useImperativeHandle(ref, () => inputRef.current as TextInput);
  const text = value ?? uncontrolledText;

  const clear = () => {
    if (value === undefined) {
      setUncontrolledText('');
      inputRef.current?.clear();
    }
    if (onClear) onClear();
    else onChangeText?.('');
    inputRef.current?.focus();
  };

  return (
    <View
      accessibilityRole="search"
      style={[
        styles.row,
        {
          minHeight: minTouchSize,
          borderColor: focused ? colors.primary : colors.border,
          backgroundColor: colors.surface,
        },
        !editable && styles.disabled,
        containerStyle,
      ]}
    >
      {leading}
      <TextInput
        ref={inputRef}
        accessibilityLabel={accessibilityLabel}
        value={value}
        defaultValue={defaultValue}
        onChangeText={(next) => {
          if (value === undefined) setUncontrolledText(next);
          onChangeText?.(next);
        }}
        editable={editable}
        returnKeyType="search"
        autoCorrect={false}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, { color: colors.text, minHeight: minTouchSize, marginVertical: -FIELD_BORDER }, webNoOutline, style]}
        {...rest}
      />
      {text.length > 0 && editable ? (
        <FieldButton accessibilityLabel={clearLabel} onPress={clear} size={minTouchSize} focusColor={focusColor}>
          {clearIcon ?? <CrossGlyph color={colors.textMuted} />}
        </FieldButton>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: FIELD_BORDER,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: FONT_SIZES.medium,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  disabled: { opacity: 0.5 },
});
