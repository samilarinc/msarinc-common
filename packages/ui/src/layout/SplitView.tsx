import React, { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { RADIUS } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import { useFocusRing, webOutlineNone } from '../primitives/useFocusRing';

export interface SplitViewProps {
  primary: ReactNode;
  secondary: ReactNode;
  /** Where the secondary pane sits. Default: 'end'. */
  side?: 'end' | 'start';
  /** Controlled width of the secondary pane in px. */
  size?: number;
  /** Initial width of the secondary pane when `size` is not controlled. Default: 400. */
  defaultSize?: number;
  /** Default: 280. */
  minSize?: number;
  /** Default: 720. */
  maxSize?: number;
  onSizeChange?: (px: number) => void;
  /** Controlled collapsed state; uncontrolled when omitted. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Accessibility label of the drag handle. */
  handleLabel: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const BAR = 12;
const BAR_COLLAPSED = 24;
const STEP = 16;
const BIG_STEP = 64;

const insetRing = { outlineOffset: -2 } as unknown as ViewStyle;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

type WebKeyEvent = { key?: string; shiftKey?: boolean; nativeEvent?: { key?: string; shiftKey?: boolean }; preventDefault?: () => void };

/**
 * A row with a flexible primary pane and a fixed-width secondary pane, separated by a handle that can be
 * dragged, or moved with the arrow keys on the web. Enter or Space on the handle collapses and reopens the
 * secondary pane; a collapsed pane is not rendered and the handle stays as a rail to reopen it.
 */
export function SplitView({
  primary,
  secondary,
  side = 'end',
  size: sizeProp,
  defaultSize = 400,
  minSize = 280,
  maxSize = 720,
  onSizeChange,
  collapsed: collapsedProp,
  onCollapsedChange,
  handleLabel,
  style,
  testID,
}: SplitViewProps) {
  const { colors, semantic, minTouchSize } = useTheme();
  const [innerSize, setInnerSize] = useState(defaultSize);
  const [innerCollapsed, setInnerCollapsed] = useState(false);
  const [width, setWidth] = useState(0);
  const { handlers: focusHandlers, ringStyle } = useFocusRing(semantic.focus);

  const collapsed = collapsedProp ?? innerCollapsed;
  // Keep at least a touch target of primary pane visible next to the handle.
  const max = width > 0 ? Math.max(minSize, Math.min(maxSize, width - BAR - minTouchSize)) : maxSize;
  const size = clamp(sizeProp ?? innerSize, minSize, max);

  const latest = useRef({ size, collapsed, min: minSize, max, side, onSizeChange, onCollapsedChange });
  latest.current = { size, collapsed, min: minSize, max, side, onSizeChange, onCollapsedChange };

  const setSize = (next: number) => {
    const { min, max: hi, size: current } = latest.current;
    const value = Math.round(clamp(next, min, hi));
    if (value === current) return;
    setInnerSize(value);
    latest.current.size = value;
    latest.current.onSizeChange?.(value);
  };
  const setCollapsed = (next: boolean) => {
    if (next === latest.current.collapsed) return;
    setInnerCollapsed(next);
    latest.current.collapsed = next;
    latest.current.onCollapsedChange?.(next);
  };

  const drag = useRef({ start: 0, moved: false });
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          drag.current = { start: latest.current.collapsed ? 0 : latest.current.size, moved: false };
        },
        onPanResponderMove: (_, g) => {
          if (Math.abs(g.dx) > 3) drag.current.moved = true;
          if (!drag.current.moved) return;
          const raw = drag.current.start + (latest.current.side === 'end' ? -g.dx : g.dx);
          // Dragging well below the minimum folds the pane away; dragging back out reopens it.
          if (raw < latest.current.min / 2) {
            setCollapsed(true);
            return;
          }
          setCollapsed(false);
          setSize(raw);
        },
        onPanResponderRelease: () => {
          if (!drag.current.moved && latest.current.collapsed) setCollapsed(false);
        },
      }),
    [],
  );

  const onKeyDown = (e: WebKeyEvent) => {
    const key = e.key ?? e.nativeEvent?.key;
    const shift = e.shiftKey ?? e.nativeEvent?.shiftKey;
    const step = shift ? BIG_STEP : STEP;
    // Arrows move the handle in their direction, so the growing direction depends on the side.
    const grow = side === 'end' ? 'ArrowLeft' : 'ArrowRight';
    const shrink = side === 'end' ? 'ArrowRight' : 'ArrowLeft';
    if (key === 'Enter' || key === ' ' || key === 'Spacebar') setCollapsed(!collapsed);
    else if (collapsed) return;
    else if (key === grow || key === 'ArrowUp') setSize(size + step);
    else if (key === shrink || key === 'ArrowDown') setSize(size - step);
    else if (key === 'Home') setSize(minSize);
    else if (key === 'End') setSize(max);
    else return;
    e.preventDefault?.();
  };

  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    const action = e.nativeEvent.actionName;
    if (action === 'activate') setCollapsed(!collapsed);
    else if (collapsed) return;
    else if (action === 'increment') setSize(size + BIG_STEP);
    else if (action === 'decrement') setSize(size - BIG_STEP);
  };

  const web = Platform.OS === 'web';
  const webProps = (
    web
      ? {
          role: 'separator',
          tabIndex: 0,
          'aria-label': handleLabel,
          'aria-orientation': 'vertical',
          'aria-valuenow': collapsed ? 0 : size,
          'aria-valuemin': minSize,
          'aria-valuemax': max,
          'aria-expanded': !collapsed,
          onKeyDown,
          ...focusHandlers,
        }
      : {}
  ) as ViewProps;

  // The handle is a full touch target wide but only BAR is visible; the rest overlaps the panes.
  const handleWidth = Math.max(minTouchSize, collapsed ? BAR_COLLAPSED : BAR);
  const bar = collapsed ? BAR_COLLAPSED : BAR;
  const primaryOverlap = collapsed ? handleWidth - bar : (handleWidth - bar) / 2;
  const secondaryOverlap = collapsed ? 0 : (handleWidth - bar) / 2;
  const startMargin = side === 'end' ? primaryOverlap : secondaryOverlap;
  const endMargin = side === 'end' ? secondaryOverlap : primaryOverlap;

  const handle = (
    <View
      key="handle"
      {...responder.panHandlers}
      accessible
      accessibilityRole={web ? undefined : 'adjustable'}
      accessibilityLabel={handleLabel}
      accessibilityState={{ expanded: !collapsed }}
      accessibilityValue={collapsed ? undefined : { min: minSize, max, now: size }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
      onAccessibilityAction={onAccessibilityAction}
      {...webProps}
      testID={testID ? `${testID}-handle` : undefined}
      style={[
        styles.handle,
        {
          width: handleWidth,
          marginLeft: -startMargin,
          marginRight: -endMargin,
          alignItems: collapsed ? (side === 'end' ? 'flex-end' : 'flex-start') : 'center',
        },
        web && [styles.webHandle, webOutlineNone],
      ]}
    >
      <View
        style={[
          styles.bar,
          { width: bar, backgroundColor: semantic.surfaceAlt, borderColor: colors.border },
          // Inset, as the pane edges and the container clip anything outside the bar.
          ringStyle && [ringStyle, insetRing],
        ]}
      >
        {collapsed ? (
          <Text style={[styles.chevron, { color: colors.text }]} accessibilityElementsHidden importantForAccessibility="no">
            {side === 'end' ? '‹' : '›'}
          </Text>
        ) : (
          <View style={[styles.grip, { backgroundColor: colors.textMuted }]} />
        )}
      </View>
    </View>
  );

  const primaryPane = (
    <View key="primary" style={styles.primary}>
      {primary}
    </View>
  );
  const secondaryPane = collapsed ? null : (
    <View key="secondary" style={[styles.secondary, { width: size }]}>
      {secondary}
    </View>
  );

  return (
    <View
      testID={testID}
      style={[styles.row, style]}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {side === 'end' ? [primaryPane, handle, secondaryPane] : [secondaryPane, handle, primaryPane]}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'stretch', overflow: 'hidden' },
  primary: { flex: 1, minWidth: 0, overflow: 'hidden' },
  secondary: { flexShrink: 0, overflow: 'hidden' },
  handle: { zIndex: 1 },
  webHandle: { cursor: 'col-resize' } as unknown as ViewStyle,
  bar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRadius: RADIUS.sm / 2,
  },
  grip: { width: 4, height: 32, borderRadius: 2 },
  chevron: { fontSize: 20, fontWeight: '700' },
});
