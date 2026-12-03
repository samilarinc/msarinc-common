import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { SHADOW } from '../createBaseStyles';
import OverlayButton from './OverlayButton';
import { useNativeDriver, useOverlayTheme, type FeedbackTone, type OverlayColors } from './shared';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastOptions {
  message: string;
  /** Default: 'neutral'. Danger toasts are announced assertively. */
  tone?: FeedbackTone;
  /** Default: 4000, or 6000 with an action. */
  durationMs?: number;
  action?: ToastAction;
}

export interface ToastApi {
  show: (options: ToastOptions) => void;
}

export interface ToastProviderProps {
  children: React.ReactNode;
  /** Default: 'bottom'. */
  placement?: 'top' | 'bottom';
  /** Distance from the screen edge, e.g. to clear a tab bar or a safe area inset. Default: 16. */
  offset?: number;
  /** Older toasts are dropped beyond this count. Default: 3. */
  maxVisible?: number;
  minHitSize?: number;
}

type ToastEntry = ToastOptions & { id: number };

const ToastContext = createContext<ToastApi | undefined>(undefined);

/** Hosts toasts above its children. OverlayProvider already includes one. */
export function ToastProvider({
  children,
  placement = 'bottom',
  offset = SPACING.md,
  maxVisible = 3,
  minHitSize,
}: ToastProviderProps) {
  const { colors, minHit, borderWidth } = useOverlayTheme(minHitSize);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev, { ...options, id }].slice(-maxVisible));
      timers.current.set(id, setTimeout(() => dismiss(id), options.durationMs ?? (options.action ? 6000 : 4000)));
      // Android and the web announce through the live regions below; iOS has no live regions.
      if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(options.message);
    },
    [dismiss, maxVisible],
  );

  const api = useMemo<ToastApi>(() => ({ show }), [show]);

  const renderToast = (toast: ToastEntry) => (
    <ToastItem
      key={toast.id}
      toast={toast}
      colors={colors}
      minHit={minHit}
      borderWidth={borderWidth}
      onDismiss={() => dismiss(toast.id)}
    />
  );
  const urgent = toasts.filter((t) => t.tone === 'danger');
  const polite = toasts.filter((t) => t.tone !== 'danger');

  return (
    <ToastContext.Provider value={api}>
      <View style={styles.root}>
        {children}
        <View
          style={[
            styles.host,
            placement === 'top' ? { top: offset } : { bottom: offset },
            Platform.OS === 'web' && webHost,
          ]}
        >
          <View accessibilityLiveRegion="assertive" style={styles.region}>
            {urgent.map(renderToast)}
          </View>
          <View accessibilityLiveRegion="polite" style={styles.region}>
            {polite.map(renderToast)}
          </View>
        </View>
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within an OverlayProvider or ToastProvider');
  return ctx;
}

function ToastItem({
  toast,
  colors,
  minHit,
  borderWidth,
  onDismiss,
}: {
  toast: ToastEntry;
  colors: OverlayColors;
  minHit: number;
  borderWidth: number;
  onDismiss: () => void;
}) {
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 160, useNativeDriver }).start();
  }, [appear]);

  const accent = colors.tone[toast.tone ?? 'neutral'];
  return (
    <Animated.View
      style={[
        styles.toast,
        { minHeight: minHit, backgroundColor: colors.surface, borderColor: colors.border, borderWidth, opacity: appear },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <Text style={[styles.message, { color: colors.text }]}>{toast.message}</Text>
      {toast.action && (
        <OverlayButton
          label={toast.action.label}
          kind="ghost"
          colors={colors}
          minHit={minHit}
          onPress={() => {
            onDismiss();
            toast.action?.onPress();
          }}
        />
      )}
    </Animated.View>
  );
}

// Fixed on the web so toasts stay in view while the page scrolls.
const webHost = { position: 'fixed' } as unknown as ViewStyle;

const styles = StyleSheet.create({
  root: { flex: 1 },
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    pointerEvents: 'box-none',
    zIndex: 1000,
  },
  region: { width: '100%', maxWidth: 560, gap: SPACING.sm, pointerEvents: 'box-none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    paddingRight: SPACING.xs,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  accent: { alignSelf: 'stretch', width: 6 },
  message: {
    flex: 1,
    fontSize: FONT_SIZES.medium,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
});
