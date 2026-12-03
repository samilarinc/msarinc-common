import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import Sheet from './Sheet';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useOverlayTheme } from './shared';

export interface ActionSheetAction {
  label: string;
  destructive?: boolean;
  disabled?: boolean;
  /** Shown before the label. */
  icon?: React.ReactNode;
  onPress: () => void;
}

export interface ActionSheetProps {
  visible: boolean;
  title?: string;
  actions: ActionSheetAction[];
  cancelLabel: string;
  /** Must hide the sheet; also called when an action is picked. */
  onRequestClose: () => void;
  side?: 'bottom' | 'auto';
  bottomInset?: number;
  minHitSize?: number;
  testID?: string;
}

/**
 * List of actions in a Sheet. A picked action runs after the sheet has closed, so it can safely open
 * another dialog (iOS cannot present a modal while another one is still on screen).
 */
export default function ActionSheet({
  visible,
  title,
  actions,
  cancelLabel,
  onRequestClose,
  side,
  bottomInset,
  minHitSize,
  testID,
}: ActionSheetProps) {
  const { colors, minHit } = useOverlayTheme(minHitSize);
  const pending = useRef<(() => void) | null>(null);

  const pick = (action: ActionSheetAction) => {
    pending.current = action.onPress;
    onRequestClose();
  };

  const runPending = () => {
    const run = pending.current;
    pending.current = null;
    run?.();
  };

  // Parents that unmount the sheet instead of hiding it never see onClosed.
  useEffect(() => () => runPending(), []);

  const row = (key: string, label: string, color: string, onPress: () => void, opts?: Partial<ActionSheetAction>) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!opts?.disabled }}
      disabled={opts?.disabled}
      onPress={onPress}
      style={(state) => [
        styles.row,
        { minHeight: minHit, borderColor: colors.border },
        state.pressed && { backgroundColor: colors.surfaceAlt },
        opts?.disabled && styles.disabled,
        focusRingStyle(state, colors.focus),
      ]}
    >
      {opts?.icon ? <View style={styles.icon}>{opts.icon}</View> : null}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );

  return (
    <Sheet
      visible={visible}
      onRequestClose={onRequestClose}
      onClosed={runPending}
      title={title}
      closeLabel={cancelLabel}
      showCloseButton={false}
      side={side}
      bottomInset={bottomInset}
      minHitSize={minHitSize}
      testID={testID}
    >
      <View style={styles.list}>
        {actions.map((action, i) =>
          row(`${i}-${action.label}`, action.label, action.destructive ? colors.danger : colors.text, () => pick(action), action),
        )}
        {row('cancel', cancelLabel, colors.primary, onRequestClose)}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACING.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  icon: { alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: FONT_SIZES.medium, fontWeight: '600' },
  disabled: { opacity: 0.5 },
});
