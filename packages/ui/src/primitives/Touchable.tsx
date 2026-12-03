import React from 'react';
import { Platform, Pressable, View, type AccessibilityState, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../BaseThemeProvider';
import { useFocusRing } from './useFocusRing';

export interface TouchableProps extends PressableProps {
  /** Minimum width and height in px. Default: minTouchSize from ThemeProvider (48). */
  minHitSize?: number;
  /** Opacity while pressed. Default: 0.7. */
  pressedOpacity?: number;
}

// react-native-web 0.21 ignores accessibilityState; disabled reaches the DOM through Pressable itself.
function webAria(state: AccessibilityState, role: string | undefined) {
  if (Platform.OS !== 'web') return {};
  const aria: Record<string, boolean> = {};
  if (state.busy !== undefined) aria['aria-busy'] = state.busy;
  if (state.expanded !== undefined) aria['aria-expanded'] = state.expanded;
  if (typeof state.checked === 'boolean') aria['aria-checked'] = state.checked;
  if (state.selected !== undefined) aria[role === 'button' ? 'aria-pressed' : 'aria-selected'] = state.selected;
  return aria;
}

/** Pressable with a guaranteed visible touch target, pressed feedback and a web keyboard focus ring. */
export const Touchable = React.forwardRef<View, TouchableProps>(function Touchable(
  { minHitSize, pressedOpacity = 0.7, style, onFocus, onBlur, accessibilityRole = 'button', disabled, ...rest },
  ref,
) {
  const { minTouchSize, semantic } = useTheme();
  const size = minHitSize ?? minTouchSize;
  const { handlers, ringStyle } = useFocusRing(semantic.focus);
  const accessibilityState = { disabled: !!disabled, ...rest.accessibilityState };

  return (
    <Pressable
      ref={ref}
      accessibilityRole={accessibilityRole}
      disabled={disabled}
      {...rest}
      accessibilityState={accessibilityState}
      {...webAria(accessibilityState, accessibilityRole ?? undefined)}
      onFocus={(e) => {
        handlers.onFocus?.();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        handlers.onBlur?.();
        onBlur?.(e);
      }}
      style={(state): StyleProp<ViewStyle> => [
        { minWidth: size, minHeight: size },
        typeof style === 'function' ? style(state) : style,
        state.pressed && !disabled && { opacity: pressedOpacity },
        ringStyle,
      ]}
    />
  );
});
