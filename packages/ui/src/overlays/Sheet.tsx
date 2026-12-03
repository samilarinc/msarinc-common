import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { SHADOW } from '../createBaseStyles';
import OverlayButton from './OverlayButton';
import { BACKDROP_COLOR, NARROW_BREAKPOINT, useNativeDriver, useOverlayTheme, webFixedFill, webModalLabel } from './shared';

export interface SheetProps {
  visible: boolean;
  /** Called on backdrop press, the close button, Android back and Escape on the web. */
  onRequestClose: () => void;
  title?: string;
  children: React.ReactNode;
  closeLabel: string;
  /** Show closeLabel as a button in the header. Turn off when the content has its own close action. Default: true. */
  showCloseButton?: boolean;
  /** 'auto' (default): a bottom sheet below 640px, a centered panel above. */
  side?: 'bottom' | 'auto';
  /** Wrap children in a ScrollView. Turn off when they scroll on their own, e.g. a FlatList. Default: true. */
  scrollable?: boolean;
  /** Extra bottom padding of the bottom sheet, e.g. the safe area inset. Default: 16. */
  bottomInset?: number;
  /** Called once the close animation has finished and the sheet is gone. */
  onClosed?: () => void;
  minHitSize?: number;
  testID?: string;
}

const ORIENTATIONS = ['portrait', 'landscape'] as const;

/** Sliding sheet built on Modal and Animated only, so it needs no gesture handler or reanimated. */
export default function Sheet({
  visible,
  onRequestClose,
  title,
  children,
  closeLabel,
  showCloseButton = true,
  side = 'auto',
  scrollable = true,
  bottomInset = SPACING.md,
  onClosed,
  minHitSize,
  testID,
}: SheetProps) {
  const { colors, minHit, borderWidth } = useOverlayTheme(minHitSize);
  const { width, height } = useWindowDimensions();
  const asPanel = side === 'auto' && width >= NARROW_BREAKPOINT;
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const wasMounted = useRef(false);

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;
    if (visible) {
      Animated.timing(progress, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }).start();
    } else {
      Animated.timing(progress, { toValue: 0, duration: 180, useNativeDriver }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [mounted, visible, progress]);

  useEffect(() => {
    if (wasMounted.current && !mounted) onClosedRef.current?.();
    wasMounted.current = mounted;
  }, [mounted]);

  const motion = asPanel
    ? {
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      }
    : { transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] };

  const Body = scrollable ? ScrollView : View;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onRequestClose}
      statusBarTranslucent
      supportedOrientations={[...ORIENTATIONS]}
      {...webModalLabel(title)}
    >
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: BACKDROP_COLOR, opacity: progress }]}>
          {/* A responder View, not a Pressable: the web focus trap would give a focusable backdrop the initial focus. */}
          <View
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onResponderRelease={onRequestClose}
            accessible={false}
            importantForAccessibility="no"
          />
        </Animated.View>
        <KeyboardAvoidingView
          // KeyboardAvoidingView only pads by the part of the keyboard that actually covers it, so this is
          // also safe where Android already resizes the window.
          behavior={Platform.OS === 'web' ? undefined : 'padding'}
          style={asPanel ? styles.panelArea : styles.bottomArea}
        >
          <Animated.View
            testID={testID}
            accessibilityViewIsModal
            style={[
              styles.sheet,
              asPanel ? styles.panel : [styles.bottom, { paddingBottom: bottomInset }],
              { backgroundColor: colors.surface, borderColor: colors.border, borderWidth },
              !asPanel && styles.noBottomBorder,
              motion,
            ]}
          >
            {(title || showCloseButton) && (
              <View style={[styles.header, { borderBottomColor: colors.border }]}>
                {title ? (
                  <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                    {title}
                  </Text>
                ) : (
                  <View style={styles.title} />
                )}
                {showCloseButton && (
                  <OverlayButton
                    label={closeLabel}
                    kind="ghost"
                    colors={colors}
                    minHit={minHit}
                    onPress={onRequestClose}
                  />
                )}
              </View>
            )}
            <Body
              style={styles.body}
              {...(scrollable ? { contentContainerStyle: styles.bodyContent, keyboardShouldPersistTaps: 'handled' } : {})}
            >
              {children}
            </Body>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, ...webFixedFill },
  bottomArea: { flex: 1, justifyContent: 'flex-end', pointerEvents: 'box-none' },
  panelArea: { flex: 1, justifyContent: 'center', padding: SPACING.lg, pointerEvents: 'box-none' },
  sheet: { width: '100%', maxHeight: '85%', alignSelf: 'center', ...SHADOW.md },
  bottom: { maxWidth: 720, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl },
  noBottomBorder: { borderBottomWidth: 0 },
  panel: { maxWidth: 560, borderRadius: RADIUS.lg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.sm,
    paddingVertical: SPACING.xs,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { flex: 1, fontSize: FONT_SIZES.large, fontWeight: '700' },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { padding: SPACING.md },
});
