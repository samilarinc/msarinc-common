import React, { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { Button, type ButtonKind } from '../primitives/Button';
import { useReduceMotion } from '../primitives/useReduceMotion';
import { useNativeDriver, useOverlayTheme, webFixedFill, webModalLabel } from './shared';

export interface AttentionAction {
  label: string;
  onPress: () => void;
  /** Default: 'primary' for the first action, 'secondary' for the rest. */
  kind?: ButtonKind;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export interface AttentionOverlayProps {
  visible: boolean;
  title: string;
  message?: string;
  /** Body content under the message. */
  children?: ReactNode;
  /** Large full-width buttons, top to bottom. */
  actions: AttentionAction[];
  /** Android back and Escape on the web; ignored when dismissable is false. */
  onRequestClose?: () => void;
  /** False ignores back and Escape, so only an action closes the overlay. Default: true. */
  dismissable?: boolean;
  /** Colour of the title band and frame. Default: 'danger'. */
  tone?: 'danger' | 'primary';
  /** Pulses the frame; skipped while the OS reduce motion setting is on. Default: false. */
  blink?: boolean;
  /** One pulse (dim and back). Default: 1000; values below 1400 are raised to 1400 (WCAG 2.3.1). */
  blinkPeriodMs?: number;
  /** Shown before the title in the band. */
  icon?: ReactNode;
  minHitSize?: number;
  testID?: string;
}

const FRAME = 8;
const MIN_HALF_PERIOD_MS = 700;

/** Full-screen, high-priority alert with large actions; announced to screen readers when it opens. */
export default function AttentionOverlay({
  visible,
  title,
  message,
  children,
  actions,
  onRequestClose,
  dismissable = true,
  tone = 'danger',
  blink = false,
  blinkPeriodMs = 1000,
  icon,
  minHitSize,
  testID,
}: AttentionOverlayProps) {
  const { colors } = useOverlayTheme(minHitSize);
  const reduceMotion = useReduceMotion();
  const pulse = useRef(new Animated.Value(1)).current;
  const accent = tone === 'danger' ? colors.danger : colors.primary;
  const onAccent = tone === 'danger' ? colors.onDanger : colors.onPrimary;
  const animate = visible && blink && !reduceMotion;

  useEffect(() => {
    if (!animate) {
      pulse.setValue(1);
      return;
    }
    // At least 700 ms per half keeps the frame under 3 flashes per second (WCAG 2.3.1).
    const half = Math.max(MIN_HALF_PERIOD_MS, blinkPeriodMs / 2);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.2, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver }),
        Animated.timing(pulse, { toValue: 1, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, blinkPeriodMs, pulse]);

  useEffect(() => {
    if (visible && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(title);
  }, [visible, title]);

  const requestClose = () => {
    if (dismissable) onRequestClose?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={requestClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      {...webModalLabel(title)}
    >
      <View testID={testID} accessibilityViewIsModal style={[styles.screen, { backgroundColor: colors.background }]}>
        <Animated.View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={[StyleSheet.absoluteFill, styles.frame, { borderColor: accent, opacity: pulse }]}
        />
        <View style={[styles.band, { backgroundColor: accent }]}>
          {icon}
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="assertive"
            style={[styles.title, { color: onAccent }]}
          >
            {title}
          </Text>
        </View>
        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
          {message ? <Text style={[styles.message, { color: colors.text }]}>{message}</Text> : null}
          {children}
        </ScrollView>
        {actions.length > 0 ? (
          <View style={styles.actions}>
            {actions.map((action, i) => (
              <Button
                key={`${i}-${action.label}`}
                label={action.label}
                kind={action.kind ?? (i === 0 ? (tone === 'danger' ? 'danger' : 'primary') : 'secondary')}
                size="lg"
                fullWidth
                onPress={action.onPress}
                accessibilityLabel={action.accessibilityLabel}
                accessibilityHint={action.accessibilityHint}
                minHitSize={minHitSize}
                testID={action.testID}
              />
            ))}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: FRAME + SPACING.md, gap: SPACING.md, ...webFixedFill },
  frame: { borderWidth: FRAME },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginTop: SPACING.lg,
  },
  title: { flex: 1, fontSize: FONT_SIZES.xlarge, fontWeight: '800' },
  body: { flex: 1 },
  bodyContent: { gap: SPACING.md, paddingVertical: SPACING.sm },
  message: { fontSize: FONT_SIZES.large, lineHeight: 28 },
  actions: { gap: SPACING.sm, paddingBottom: SPACING.lg },
});
