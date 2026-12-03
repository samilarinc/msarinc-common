import React, { forwardRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { FIELD_BORDER, formStyles, useAnnounce, useFormTheme, webNoOutline } from './shared';

export interface TextFieldProps extends TextInputProps {
  /** Shown above the input and used as its accessibility label. */
  label: string;
  helper?: string;
  /** Replaces the helper, turns the border red and is announced to screen readers. */
  error?: string;
  /** Adds a red asterisk to the visible label. */
  required?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Minimum height of the input row. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  {
    label,
    helper,
    error,
    required,
    leading,
    trailing,
    minHitSize,
    containerStyle,
    style,
    editable = true,
    multiline,
    accessibilityLabel,
    accessibilityHint,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { colors, minTouchSize } = useFormTheme(minHitSize);
  const [focused, setFocused] = useState(false);
  useAnnounce(error);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={containerStyle}>
      <Text
        style={[formStyles.label, { color: colors.text }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <View
        style={[
          styles.row,
          { minHeight: minTouchSize, borderColor, backgroundColor: colors.surface },
          multiline && styles.rowMultiline,
          !editable && formStyles.disabled,
        ]}
      >
        {leading}
        <TextInput
          ref={ref}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint ?? error ?? helper}
          editable={editable}
          multiline={multiline}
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
        {trailing}
      </View>
      <View accessibilityLiveRegion="polite">
        {error ? <Text style={[formStyles.helper, { color: colors.danger }]}>{error}</Text> : null}
      </View>
      {!error && helper ? <Text style={[formStyles.helper, { color: colors.textMuted }]}>{helper}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: FIELD_BORDER,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.xs,
  },
  rowMultiline: { alignItems: 'flex-start' },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: FONT_SIZES.medium,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
});
