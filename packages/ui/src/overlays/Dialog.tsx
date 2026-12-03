import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { SHADOW } from '../createBaseStyles';
import OverlayButton, { type OverlayActionKind } from './OverlayButton';
import { BACKDROP_COLOR, useOverlayTheme, webFixedFill, webModalLabel } from './shared';

export type DialogActionKind = OverlayActionKind;

export interface DialogAction {
  label: string;
  /** Default: 'secondary'. */
  kind?: DialogActionKind;
  onPress: () => void;
  accessibilityLabel?: string;
}

export interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  children?: React.ReactNode;
  /** Shown left to right in a row; stacked with the last action on top on narrow screens. */
  actions: DialogAction[];
  /** Called on backdrop press, Android back and Escape on the web, unless dismissable is false. */
  onRequestClose: () => void;
  /** Default: true. */
  dismissable?: boolean;
  minHitSize?: number;
  testID?: string;
}

const STACK_BELOW = 480;
const ORIENTATIONS = ['portrait', 'landscape'] as const;

/**
 * Modal dialog themed from the palette, unlike Alert.alert which does nothing on the web and is white on native.
 * On the web react-native-web's Modal traps focus and calls onRequestClose on Escape.
 */
export default function Dialog({
  visible,
  title,
  message,
  children,
  actions,
  onRequestClose,
  dismissable = true,
  minHitSize,
  testID,
}: DialogProps) {
  const { colors, minHit, borderWidth } = useOverlayTheme(minHitSize);
  const { width } = useWindowDimensions();
  const stacked = width < STACK_BELOW;
  const requestClose = () => {
    if (dismissable) onRequestClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={requestClose}
      statusBarTranslucent
      supportedOrientations={[...ORIENTATIONS]}
      {...webModalLabel(title)}
    >
      <View style={styles.overlay}>
        {/* A responder View, not a Pressable: the web focus trap would give a focusable backdrop the initial focus. */}
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderRelease={requestClose}
          accessible={false}
          importantForAccessibility="no"
        />
        <View
          testID={testID}
          accessibilityViewIsModal
          style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth }]}
        >
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          {(message || children) && (
            <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
              {message ? <Text style={[styles.message, { color: colors.text }]}>{message}</Text> : null}
              {children}
            </ScrollView>
          )}
          {actions.length > 0 && (
            <View style={stacked ? styles.actionsStacked : styles.actionsRow}>
              {actions.map((action, i) => (
                <OverlayButton
                  key={`${i}-${action.label}`}
                  label={action.label}
                  kind={action.kind}
                  size="lg"
                  accessibilityLabel={action.accessibilityLabel}
                  onPress={action.onPress}
                  colors={colors}
                  minHit={minHit}
                  borderWidth={borderWidth}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: BACKDROP_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    ...webFixedFill,
  },
  panel: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOW.md,
  },
  title: { fontSize: FONT_SIZES.large, fontWeight: '700' },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { gap: SPACING.md },
  message: { fontSize: FONT_SIZES.medium, lineHeight: 22 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: SPACING.sm },
  actionsStacked: { flexDirection: 'column-reverse', alignItems: 'stretch', gap: SPACING.sm },
});
