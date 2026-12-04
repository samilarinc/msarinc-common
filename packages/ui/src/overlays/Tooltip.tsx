import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { useOverlayTheme } from './shared';

export interface TooltipProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
  /** Default: 'top'. Flips when there is no room. */
  placement?: 'top' | 'bottom';
  /** Style of the wrapper, which shrinks to its content by default. */
  style?: StyleProp<ViewStyle>;
}

const GAP = 6;
const EDGE = 8;
const LONG_PRESS_MS = 500;
const NATIVE_HIDE_MS = 1500;
const HOVER_DELAY_MS = 300;

type Rect = { x: number; y: number; width: number; height: number };
type KeyTarget = {
  addEventListener(type: 'keydown', listener: (e: { key?: string }) => void): void;
  removeEventListener(type: 'keydown', listener: (e: { key?: string }) => void): void;
};

const fixed = 'fixed' as ViewStyle['position'];

/**
 * A short text label for the wrapped control. Web: shown on hover and on keyboard focus inside the wrapper,
 * also over disabled controls, and hidden with Escape. Native: shown on a long press. The label is also the
 * wrapper's accessibilityHint.
 */
export function Tooltip({ label, children, disabled = false, placement = 'top', style }: TooltipProps) {
  const { colors } = useOverlayTheme();
  const viewport = useWindowDimensions();
  const wrapper = useRef<View>(null);
  const [visible, setVisible] = useState(false);
  const [anchor, setAnchor] = useState<Rect | null>(null);
  const [bubble, setBubble] = useState<{ width: number; height: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const web = Platform.OS === 'web';

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const show = () => {
    if (disabled) return;
    clearTimer();
    const node = wrapper.current;
    if (web && node) node.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));
    setVisible(true);
  };
  const hide = () => {
    clearTimer();
    setVisible(false);
  };
  const showLater = (ms: number) => {
    clearTimer();
    timer.current = setTimeout(show, ms);
  };

  useEffect(() => clearTimer, []);
  useEffect(() => {
    if (disabled) hide();
  }, [disabled]);

  useEffect(() => {
    if (!web || !visible) return;
    const win = (globalThis as { window?: KeyTarget }).window;
    if (!win) return;
    const onKey = (e: { key?: string }) => {
      if (e.key === 'Escape') hide();
    };
    win.addEventListener('keydown', onKey);
    return () => win.removeEventListener('keydown', onKey);
  }, [web, visible]);

  const handlers = web
    ? {
        onPointerEnter: () => showLater(HOVER_DELAY_MS),
        onPointerLeave: hide,
        // React focus events bubble, so focus on any control inside the wrapper shows the tooltip.
        onFocus: show,
        onBlur: hide,
      }
    : {
        onTouchStart: () => showLater(LONG_PRESS_MS),
        onTouchMove: clearTimer,
        onTouchEnd: () => {
          if (timer.current) clearTimer();
          else if (visible) timer.current = setTimeout(() => setVisible(false), NATIVE_HIDE_MS);
        },
        onTouchCancel: hide,
      };

  let bubbleStyle: ViewStyle;
  if (web) {
    const a = anchor ?? { x: 0, y: 0, width: 0, height: 0 };
    const b = bubble ?? { width: 0, height: 0 };
    const above = a.y - GAP - b.height;
    const below = a.y + a.height + GAP;
    const top = placement === 'top' ? (above >= EDGE ? above : below) : below + b.height <= viewport.height - EDGE ? below : above;
    const left = Math.max(EDGE, Math.min(a.x + (a.width - b.width) / 2, viewport.width - EDGE - b.width));
    bubbleStyle = { position: fixed, top, left, opacity: anchor && bubble ? 1 : 0 };
  } else {
    bubbleStyle = placement === 'top' ? { bottom: '100%', marginBottom: GAP } : { top: '100%', marginTop: GAP };
  }

  const onBubbleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (!bubble || bubble.width !== width || bubble.height !== height) setBubble({ width, height });
  };

  return (
    <View
      ref={wrapper}
      accessibilityHint={label}
      {...handlers}
      style={[styles.wrapper, style, visible && styles.raised]}
    >
      {children}
      {visible ? (
        <View
          pointerEvents="none"
          onLayout={onBubbleLayout}
          // Native reads the label from the wrapper's hint; the web exposes the bubble as a tooltip.
          {...(web ? { role: 'tooltip' as const } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })}
          style={[
            styles.bubble,
            !web && styles.nativeBubble,
            { backgroundColor: colors.text, maxWidth: Math.min(320, viewport.width - 2 * EDGE) },
            bubbleStyle,
          ]}
        >
          <Text style={[styles.text, { color: colors.background }]}>{label}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignSelf: 'flex-start' },
  raised: { zIndex: 1000 },
  bubble: {
    position: 'absolute',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    zIndex: 1000,
    elevation: 6,
  },
  nativeBubble: { alignSelf: 'center', width: 'auto' },
  text: { fontSize: FONT_SIZES.small + 1, fontWeight: '600' },
});
