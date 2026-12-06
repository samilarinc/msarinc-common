import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps } from 'react-native';
import { FONT_SIZES, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { CheckGlyph } from '../forms/shared';
import { Popover, type PopoverPlacement } from './Popover';
import { useOverlayTheme } from './shared';

export interface MenuItem {
  key: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  /** When defined the item is a checkbox (shows a check when true) and the menu stays open after it is toggled. */
  checked?: boolean;
  destructive?: boolean;
  icon?: ReactNode;
  testID?: string;
}

export interface MenuTriggerProps {
  onPress: () => void;
  ref: React.RefObject<View | null>;
  expanded: boolean;
}

export interface MenuProps {
  /** Renders the element that opens the menu; attach `ref` to it so the menu can be placed next to it. */
  trigger: (p: MenuTriggerProps) => ReactNode;
  items: MenuItem[];
  placement?: PopoverPlacement;
  accessibilityLabel: string;
  minHitSize?: number;
  testID?: string;
}

type Focusable = { focus?: () => void };
type KeyEvent = { key?: string; nativeEvent?: { key?: string }; preventDefault?: () => void };

const focus = (node: unknown) => (node as Focusable | null | undefined)?.focus?.();

/** A list of actions in a Popover next to its trigger. Arrow keys, Home and End move between items on the web. */
export function Menu({ trigger, items, placement, accessibilityLabel, minHitSize, testID }: MenuProps) {
  const { colors, minHit } = useOverlayTheme(minHitSize);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<View | null>(null);
  const nodes = useRef<unknown[]>([]);
  const web = Platform.OS === 'web';

  const enabled = items.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (!open || !web) return;
    // After the Modal's focus trap has placed the initial focus.
    const timer = setTimeout(() => focus(nodes.current[enabled[0] ?? -1]), 0);
    return () => clearTimeout(timer);
  }, [open]);

  const close = () => {
    setOpen(false);
    if (web) setTimeout(() => focus(triggerRef.current), 0);
  };

  const activate = (item: MenuItem) => {
    if (item.disabled) return;
    if (item.checked === undefined) close();
    item.onSelect();
  };

  const move = (index: number, key: string) => {
    if (!enabled.length) return false;
    const pos = enabled.indexOf(index);
    let target: number | undefined;
    if (key === 'ArrowDown') target = enabled[(pos + 1) % enabled.length];
    else if (key === 'ArrowUp') target = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (key === 'Home') target = enabled[0];
    else if (key === 'End') target = enabled[enabled.length - 1];
    else return false;
    focus(nodes.current[target]);
    return true;
  };

  const webItemProps = (item: MenuItem, index: number) =>
    (web
      ? {
          ref: (node: unknown) => {
            nodes.current[index] = node;
          },
          tabIndex: -1,
          role: item.checked === undefined ? 'menuitem' : 'menuitemcheckbox',
          ...(item.checked !== undefined ? { 'aria-checked': item.checked } : {}),
          ...(item.disabled ? { 'aria-disabled': true } : {}),
          onKeyDown: (e: KeyEvent) => {
            const key = e.key ?? e.nativeEvent?.key;
            if (!key) return;
            if (key === 'Tab') {
              close();
              return;
            }
            // Pressable only activates role=button and menuitem with Space.
            const handled = key === ' ' || key === 'Spacebar' ? (activate(item), true) : move(index, key);
            if (handled) e.preventDefault?.();
          },
        }
      : {}) as Partial<PressableProps>;

  return (
    <>
      {trigger({ onPress: () => setOpen(true), ref: triggerRef, expanded: open })}
      <Popover
        open={open}
        onClose={close}
        anchorRef={triggerRef}
        placement={placement}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        <ScrollView
          accessibilityRole="menu"
          accessibilityLabel={accessibilityLabel}
          contentContainerStyle={styles.list}
          style={styles.scroll}
        >
          {items.map((item, index) => {
            const color = item.destructive ? colors.danger : colors.text;
            const checkable = item.checked !== undefined;
            return (
              <Pressable
                key={item.key}
                accessibilityRole={checkable ? 'checkbox' : 'menuitem'}
                accessibilityLabel={item.label}
                accessibilityState={{ disabled: !!item.disabled, ...(checkable ? { checked: item.checked } : {}) }}
                disabled={item.disabled}
                onPress={() => activate(item)}
                testID={item.testID}
                {...webItemProps(item, index)}
                style={(state) => [
                  styles.item,
                  { minHeight: minHit, backgroundColor: state.pressed || (state as { hovered?: boolean }).hovered ? colors.surfaceAlt : 'transparent' },
                  item.disabled && styles.disabled,
                  focusRingStyle(state, colors.focus),
                ]}
              >
                {checkable ? (
                  <View style={styles.check} accessibilityElementsHidden importantForAccessibility="no">
                    {item.checked ? <CheckGlyph color={colors.primary} size={16} /> : null}
                  </View>
                ) : null}
                {item.icon ? (
                  <View style={styles.icon} accessibilityElementsHidden importantForAccessibility="no">
                    {item.icon}
                  </View>
                ) : null}
                <Text style={[styles.label, { color }, item.destructive && styles.destructive]} numberOfLines={2}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Popover>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
  list: { paddingVertical: SPACING.xs, minWidth: 200 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  check: { width: 20, alignItems: 'center', justifyContent: 'center' },
  icon: { minWidth: 20, alignItems: 'center', justifyContent: 'center' },
  label: { flexShrink: 1, fontSize: FONT_SIZES.medium },
  destructive: { fontWeight: '600' },
  disabled: { opacity: 0.45 },
});
