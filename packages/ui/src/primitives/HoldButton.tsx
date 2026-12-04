import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { FONT_SIZES, RADIUS, SPACING, TOUCH } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { withAlpha } from '../display/shared';
import { Touchable } from './Touchable';
import { HOLD_IDLE, holdReducer, type HoldEvent, type HoldState } from './hold';
import type { IconSlot } from './Button';

export type HoldButtonKind = 'primary' | 'secondary' | 'danger';

export interface HoldButtonProps {
  /** Visible text (unless hideLabel) and default accessibility label. */
  label: string;
  /** Called once the hold lasted durationMs, or on the second screen reader activation. */
  onConfirm: () => void;
  /** Default: 2000. */
  durationMs?: number;
  /** A finger went down and the bar started filling, e.g. for a haptic tick. */
  onHoldStart?: () => void;
  /** The finger was lifted (or slid off) before the bar was full. */
  onHoldCancel?: () => void;
  /** Bar fill 0..1 while holding, and 0 when it resets. */
  onProgress?: (fraction: number) => void;
  /** A screen reader activated once; the next activation within confirmWindowMs confirms. */
  onArm?: () => void;
  /** Announced to screen readers when the button is armed, e.g. "Activate again to confirm". */
  armedAnnouncement?: string;
  /** Accessibility value read while the button is armed. Default: armedAnnouncement. */
  armedValueText?: string;
  /** Default: 4000. */
  confirmWindowMs?: number;
  /** Default: 'primary'. */
  kind?: HoldButtonKind;
  /** 'md' is minTouchSize, 'lg' at least TOUCH.primary (56); a number is the height in dp (never below minTouchSize). Default: 'lg'. */
  size?: 'md' | 'lg' | number;
  /** 'round' draws a circle as wide as it is high. Default: 'rect'. */
  shape?: 'rect' | 'round';
  icon?: IconSlot;
  /** Show only the icon; the label stays the accessibility label. */
  hideLabel?: boolean;
  /** E.g. "Press and hold to confirm". */
  accessibilityHint?: string;
  /** Default: label. */
  accessibilityLabel?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const BAR_HEIGHT = 6;
const RESET_MS = 150;
const useNativeDriver = Platform.OS !== 'web';

/**
 * Press and hold until the bar is full to confirm; releasing early cancels. Screen reader users
 * activate twice instead (the first activation arms, the second within confirmWindowMs confirms).
 */
export function HoldButton({
  label,
  onConfirm,
  durationMs = 2000,
  onHoldStart,
  onHoldCancel,
  onProgress,
  onArm,
  armedAnnouncement,
  armedValueText,
  confirmWindowMs = 4000,
  kind = 'primary',
  size = 'lg',
  shape = 'rect',
  icon,
  hideLabel = false,
  accessibilityHint,
  accessibilityLabel,
  disabled = false,
  fullWidth = false,
  style,
  testID,
}: HoldButtonProps) {
  const { colors, semantic, minTouchSize, borderWidth } = useTheme();
  const height =
    typeof size === 'number' ? Math.max(size, minTouchSize) : size === 'lg' ? Math.max(TOUCH.primary, minTouchSize) : minTouchSize;
  const round = shape === 'round';

  const look = {
    primary: { bg: colors.primary, fg: semantic.onPrimary },
    secondary: { bg: semantic.surfaceAlt, fg: colors.text },
    danger: { bg: colors.danger, fg: semantic.onDanger },
  }[kind];

  const progress = useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = useState(0);
  const [armed, setArmed] = useState(false);
  const state = useRef<HoldState>(HOLD_IDLE);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ onConfirm, onHoldStart, onHoldCancel, onProgress, onArm, armedAnnouncement });
  latest.current = { onConfirm, onHoldStart, onHoldCancel, onProgress, onArm, armedAnnouncement };
  const options = { durationMs, confirmWindowMs };

  useEffect(() => {
    if (!onProgress) return;
    const id = progress.addListener(({ value }) => latest.current.onProgress?.(value));
    return () => progress.removeListener(id);
  }, [progress, !!onProgress]);

  const clearTimers = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    if (armTimer.current) clearTimeout(armTimer.current);
    holdTimer.current = armTimer.current = null;
  };

  const resetBar = () => {
    progress.stopAnimation();
    Animated.timing(progress, { toValue: 0, duration: RESET_MS, easing: Easing.out(Easing.quad), useNativeDriver }).start();
  };

  const dispatch = (event: HoldEvent) => {
    const prev = state.current;
    const next = holdReducer(prev, event, options);
    state.current = next;
    if (next.phase === prev.phase && next.since === prev.since) return;

    setArmed(next.phase === 'armed');
    if (next.phase === 'confirmed') {
      clearTimers();
      state.current = HOLD_IDLE;
      progress.stopAnimation();
      progress.setValue(1);
      latest.current.onConfirm();
      resetBar();
    } else if (next.phase === 'holding') {
      if (armTimer.current) clearTimeout(armTimer.current);
      armTimer.current = null;
      latest.current.onHoldStart?.();
      progress.setValue(0);
      Animated.timing(progress, { toValue: 1, duration: durationMs, easing: Easing.linear, useNativeDriver }).start();
      holdTimer.current = setTimeout(() => dispatch({ type: 'tick', at: Date.now() }), durationMs);
    } else if (next.phase === 'armed') {
      if (armTimer.current) clearTimeout(armTimer.current);
      armTimer.current = setTimeout(() => dispatch({ type: 'tick', at: Date.now() }), confirmWindowMs + 1);
      latest.current.onArm?.();
      const message = latest.current.armedAnnouncement;
      if (message) AccessibilityInfo.announceForAccessibility(message);
    } else if (prev.phase === 'holding') {
      clearTimers();
      latest.current.onHoldCancel?.();
      resetBar();
    }
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    if (disabled && state.current.phase !== 'idle') {
      clearTimers();
      state.current = HOLD_IDLE;
      setArmed(false);
      progress.stopAnimation();
      progress.setValue(0);
    }
  }, [disabled]);

  const handleAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === 'activate' && !disabled) dispatch({ type: 'activate', at: Date.now() });
  };

  const iconNode = typeof icon === 'function' ? icon(look.fg) : icon;
  const fontSize = height >= TOUCH.primary ? 18 : FONT_SIZES.medium;
  const barInset = round ? height * 0.22 : SPACING.sm;
  const barBottom = round ? height * 0.14 : SPACING.xs;

  return (
    <Touchable
      onPressIn={() => dispatch({ type: 'pressIn', at: Date.now() })}
      onPressOut={() => dispatch({ type: 'pressOut', at: Date.now() })}
      disabled={disabled}
      minHitSize={height}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      accessibilityValue={armed && (armedValueText ?? armedAnnouncement) ? { text: armedValueText ?? armedAnnouncement } : undefined}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={handleAction}
      pressedOpacity={1}
      style={[
        styles.button,
        {
          minHeight: height,
          backgroundColor: look.bg,
          borderColor: armed ? semantic.focus : look.bg,
          borderWidth: armed ? Math.max(3, borderWidth) : borderWidth,
          paddingHorizontal: round ? SPACING.xs : SPACING.lg,
          paddingBottom: barBottom + BAR_HEIGHT,
          paddingTop: barBottom + BAR_HEIGHT,
        },
        round && { width: height, height, borderRadius: height / 2, flexDirection: 'column', gap: 2 },
        fullWidth && !round && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      {typeof iconNode === 'string' || typeof iconNode === 'number' ? (
        <Text style={{ color: look.fg, fontSize: round ? Math.round(height * 0.35) : fontSize }}>{iconNode}</Text>
      ) : (
        iconNode
      )}
      {hideLabel ? null : (
        <Text style={[styles.label, { color: look.fg, fontSize: round ? FONT_SIZES.small : fontSize }]} numberOfLines={2}>
          {label}
        </Text>
      )}
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
        style={[
          styles.track,
          { left: barInset, right: barInset, bottom: barBottom, backgroundColor: withAlpha(look.fg, 0.3, look.bg) },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              width: trackWidth,
              backgroundColor: look.fg,
              transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-trackWidth, 0] }) }],
            },
          ]}
        />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    flexShrink: 1,
    maxWidth: '100%',
  },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.45 },
  label: { fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  track: { position: 'absolute', height: BAR_HEIGHT, borderRadius: BAR_HEIGHT / 2, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: BAR_HEIGHT / 2 },
});

