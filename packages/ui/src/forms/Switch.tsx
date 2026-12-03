import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { focusRingStyle } from '../primitives/useFocusRing';
import { webSpaceKey } from '../primitives/keyboard';
import { a11yState, formStyles, useFormTheme, type FormColors } from './shared';

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const THUMB = 24;
const INSET = (TRACK_HEIGHT - THUMB) / 2 - 2;

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
  /** Minimum size of the pressable area. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// The RN Switch thumb defaults to white, which breaks the red night theme, so it is drawn with Views.
export function SwitchTrack({ value, colors }: { value: boolean; colors: FormColors }) {
  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: value ? colors.primary : colors.surface,
          borderColor: value ? colors.primary : colors.textMuted,
          alignItems: value ? 'flex-end' : 'flex-start',
        },
      ]}
    >
      <View style={[styles.thumb, { backgroundColor: value ? colors.onPrimary : colors.textMuted }]} />
    </View>
  );
}

export function Switch({ value, onValueChange, accessibilityLabel, disabled = false, minHitSize, style, testID }: SwitchProps) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const toggle = () => onValueChange(!value);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      {...a11yState({ checked: value, disabled })}
      disabled={disabled}
      onPress={toggle}
      {...webSpaceKey(toggle, disabled)}
      testID={testID}
      style={(state) => [
        styles.hit,
        { minWidth: Math.max(minTouchSize, TRACK_WIDTH), minHeight: minTouchSize },
        disabled && formStyles.disabled,
        style,
        focusRingStyle(state, focusColor),
      ]}
    >
      <SwitchTrack value={value} colors={colors} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { alignItems: 'center', justifyContent: 'center' },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    borderWidth: 2,
    justifyContent: 'center',
    paddingHorizontal: INSET,
  },
  thumb: { width: THUMB, height: THUMB, borderRadius: THUMB / 2 },
});
