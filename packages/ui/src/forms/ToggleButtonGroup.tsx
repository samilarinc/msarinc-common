import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { Touchable } from '../primitives/Touchable';
import type { IconSlot } from '../primitives/Button';

export interface ToggleButtonItem {
  key: string;
  /** Accessibility label, also shown as text when there is no icon or `showLabel` is set. */
  label: string;
  /** An element, or a function that receives the foreground colour of the current state. */
  icon?: IconSlot;
  /** Show the label next to the icon. Default: only when there is no icon. */
  showLabel?: boolean;
  disabled?: boolean;
  testID?: string;
}

export interface ToggleButtonGroupProps {
  items: ToggleButtonItem[];
  selected: readonly string[];
  onChange: (next: string[]) => void;
  /** Default: true. False keeps at most one button pressed; pressing it again releases it. */
  multiple?: boolean;
  accessibilityLabel: string;
  /** 'lg' adds 8px to the height. Default: 'md'. */
  size?: 'md' | 'lg';
  disabled?: boolean;
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** A toolbar of toggle buttons (aria-pressed on the web). Pressed buttons are filled and bold, released ones outlined. */
export function ToggleButtonGroup({
  items,
  selected,
  onChange,
  multiple = true,
  accessibilityLabel,
  size = 'md',
  disabled = false,
  minHitSize,
  style,
  testID,
}: ToggleButtonGroupProps) {
  const { colors, semantic, minTouchSize } = useTheme();
  const base = minHitSize ?? minTouchSize;
  const height = size === 'lg' ? base + 8 : base;

  const toggle = (key: string) => {
    const pressed = selected.includes(key);
    if (multiple) onChange(pressed ? selected.filter((k) => k !== key) : [...selected, key]);
    else onChange(pressed ? [] : [key]);
  };

  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.row, style]}
    >
      {items.map((item) => {
        const pressed = selected.includes(item.key);
        const off = disabled || !!item.disabled;
        const fg = pressed ? semantic.onPrimary : colors.text;
        const icon = typeof item.icon === 'function' ? item.icon(fg) : item.icon;
        const showLabel = item.showLabel ?? !item.icon;
        return (
          <Touchable
            key={item.key}
            minHitSize={height}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            // Touchable turns `selected` on a button into aria-pressed on the web.
            accessibilityState={{ selected: pressed, disabled: off }}
            disabled={off}
            onPress={() => toggle(item.key)}
            testID={item.testID}
            style={[
              styles.button,
              {
                backgroundColor: pressed ? colors.primary : colors.surface,
                borderColor: pressed ? colors.primary : colors.border,
                paddingHorizontal: showLabel ? SPACING.md : SPACING.xs,
              },
              off && styles.disabled,
            ]}
          >
            {typeof icon === 'string' || typeof icon === 'number' ? (
              <Text style={{ color: fg, fontSize: FONT_SIZES.large }}>{icon}</Text>
            ) : (
              icon
            )}
            {showLabel ? (
              <Text
                numberOfLines={1}
                style={[styles.label, size === 'lg' && styles.labelLarge, { color: fg, fontWeight: pressed ? '700' : '500' }]}
              >
                {item.label}
              </Text>
            ) : null}
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    borderWidth: 2,
    borderRadius: RADIUS.sm,
  },
  label: { fontSize: FONT_SIZES.medium - 1 },
  labelLarge: { fontSize: FONT_SIZES.large - 2 },
  disabled: { opacity: 0.45 },
});
