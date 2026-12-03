import React, { useEffect, useMemo, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type AccessibilityState,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { FONT_SIZES, RADIUS, SPACING, type Palette } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';

export const DEFAULT_MIN_TOUCH_SIZE = 48;
export const FIELD_BORDER = 2;

export interface FormColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
  danger: string;
}

type ThemeWithTouchSize = ReturnType<typeof useTheme> & { minTouchSize?: number };

export function useFormTheme(minHitSize?: number) {
  const theme = useTheme() as ThemeWithTouchSize;
  // onPrimary is an optional palette field; older palettes only have white.
  const palette = theme.colors as Palette & { onPrimary?: string };
  const colors = useMemo<FormColors>(
    () => ({
      background: palette.background,
      surface: palette.surface,
      text: palette.text,
      textMuted: palette.textMuted,
      primary: palette.primary,
      onPrimary: palette.onPrimary ?? palette.white,
      border: palette.border,
      danger: palette.danger,
    }),
    [palette],
  );
  return { colors, minTouchSize: minHitSize ?? theme.minTouchSize ?? DEFAULT_MIN_TOUCH_SIZE };
}

// react-native-web 0.21 ignores accessibilityState, so the state is also passed as aria-* props.
export function a11yState(state: { checked?: boolean; selected?: boolean; disabled?: boolean }) {
  const accessibilityState: AccessibilityState = {};
  const aria: { 'aria-checked'?: boolean; 'aria-selected'?: boolean; 'aria-disabled'?: boolean } = {};
  if (state.checked !== undefined) {
    accessibilityState.checked = state.checked;
    aria['aria-checked'] = state.checked;
  }
  if (state.selected !== undefined) {
    accessibilityState.selected = state.selected;
    // ARIA roles that take aria-checked (radio, checkbox, switch) do not allow aria-selected.
    if (state.checked === undefined) aria['aria-selected'] = state.selected;
  }
  if (state.disabled) {
    accessibilityState.disabled = true;
    aria['aria-disabled'] = true;
  }
  return { accessibilityState, ...aria };
}

// accessibilityLiveRegion covers Android and the web; VoiceOver needs an explicit announcement.
export function useAnnounce(message: string | undefined) {
  useEffect(() => {
    if (message && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
}

export const webNoOutline = Platform.select<TextStyle>({
  web: { outlineStyle: 'none' as TextStyle['outlineStyle'] },
  default: {},
});

export interface FieldButtonProps {
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  size: number;
  children: ReactNode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function FieldButton({ accessibilityLabel, onPress, disabled, size, children, testID, style }: FieldButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...a11yState({ disabled })}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.fieldButton,
        { minWidth: size, minHeight: size },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function FieldButtonText({ color, children }: { color: string; children: ReactNode }) {
  return <Text style={[styles.fieldButtonText, { color }]}>{children}</Text>;
}

// Drawn with Views so it does not depend on an icon font or package.
export function CrossGlyph({ color, size = 16 }: { color: string; size?: number }) {
  const bar: ViewStyle = { position: 'absolute', width: size, height: 2, borderRadius: 1, backgroundColor: color };
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[bar, { transform: [{ rotate: '45deg' }] }]} />
      <View style={[bar, { transform: [{ rotate: '-45deg' }] }]} />
    </View>
  );
}

export function CheckGlyph({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <View
      style={{
        width: size * 0.45,
        height: size * 0.8,
        marginTop: -size * 0.15,
        borderRightWidth: 2.5,
        borderBottomWidth: 2.5,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      }}
    />
  );
}

export const formStyles = StyleSheet.create({
  label: { fontSize: FONT_SIZES.medium - 2, fontWeight: '600', marginBottom: SPACING.xs },
  helper: { fontSize: FONT_SIZES.small + 1, marginTop: SPACING.xs },
  optionLabel: { fontSize: FONT_SIZES.medium },
  optionDescription: { fontSize: FONT_SIZES.small + 1, marginTop: 2 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
  radius: { borderRadius: RADIUS.sm },
});

const styles = StyleSheet.create({
  // Overlaps the field border so a button of the full touch size fits a field of the same height.
  fieldButton: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.sm, marginVertical: -FIELD_BORDER },
  fieldButtonText: { fontSize: FONT_SIZES.medium, fontWeight: '700' },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
