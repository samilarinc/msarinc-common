import React from 'react';
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../BaseThemeProvider';
import { useFocusRing } from './useFocusRing';

export interface TouchableProps extends PressableProps {
  /** Minimum width and height in px. Default: minTouchSize from ThemeProvider (48). */
  minHitSize?: number;
  /** Opacity while pressed. Default: 0.7. */
  pressedOpacity?: number;
}

/** Pressable with a guaranteed visible touch target, pressed feedback and a web keyboard focus ring. */
export const Touchable = React.forwardRef<View, TouchableProps>(function Touchable(
  { minHitSize, pressedOpacity = 0.7, style, onFocus, onBlur, accessibilityRole = 'button', disabled, ...rest },
  ref,
) {
  const { minTouchSize, semantic } = useTheme();
  const size = minHitSize ?? minTouchSize;
  const { handlers, ringStyle } = useFocusRing(semantic.focus);

  return (
    <Pressable
      ref={ref}
      accessibilityRole={accessibilityRole}
      disabled={disabled}
      {...rest}
      accessibilityState={{ disabled: !!disabled, ...rest.accessibilityState }}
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
