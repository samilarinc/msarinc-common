import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import OverlayButton from './OverlayButton';
import { focusRingStyle } from '../primitives/useFocusRing';
import { NARROW_BREAKPOINT, useOverlayTheme, type FeedbackTone } from './shared';

export interface BannerProps {
  message: string;
  /** Default: 'info'. Danger banners are announced as alerts. */
  tone?: FeedbackTone;
  title?: string;
  /** Shown before the text. */
  icon?: React.ReactNode;
  action?: { label: string; onPress: () => void };
  /** Shows a dismiss button when set. */
  onDismiss?: () => void;
  /** Accessibility label of the dismiss button. */
  dismissLabel?: string;
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Inline status message, e.g. offline, sync or load errors. */
export default function Banner({
  message,
  tone = 'info',
  title,
  icon,
  action,
  onDismiss,
  dismissLabel,
  minHitSize,
  style,
  testID,
}: BannerProps) {
  const { colors, minHit, borderWidth } = useOverlayTheme(minHitSize);
  const { width } = useWindowDimensions();
  const accent = colors.tone[tone];
  // On narrow screens a long action label would squeeze the message, so the action gets its own line.
  const stacked = !!action && width < NARROW_BREAKPOINT;

  const dismiss = onDismiss && (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dismissLabel}
      onPress={onDismiss}
      hitSlop={4}
      style={(state) => [
        styles.dismiss,
        { width: minHit, height: minHit },
        state.pressed && styles.pressed,
        focusRingStyle(state, colors.focus),
      ]}
    >
      <Text style={[styles.dismissGlyph, { color: colors.textMuted }]}>✕</Text>
    </Pressable>
  );
  const actionButton = action && (
    <OverlayButton
      label={action.label}
      kind="ghost"
      colors={colors}
      minHit={minHit}
      onPress={action.onPress}
      style={stacked ? styles.stackedAction : styles.inlineAction}
    />
  );

  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      accessibilityLiveRegion={tone === 'danger' ? 'assertive' : 'polite'}
      style={[
        styles.banner,
        stacked && styles.bannerStacked,
        { minHeight: minHit, backgroundColor: colors.surface, borderColor: accent, borderWidth, borderLeftWidth: 6 },
        style,
      ]}
    >
      <View style={styles.main}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <View style={styles.text}>
          {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
          <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
        </View>
        {!stacked && actionButton}
        {dismiss}
      </View>
      {stacked && actionButton}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'column',
    borderRadius: RADIUS.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  bannerStacked: { paddingBottom: SPACING.xs },
  main: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexGrow: 1 },
  inlineAction: { maxWidth: '45%' },
  stackedAction: { alignSelf: 'flex-start', marginLeft: -SPACING.sm },
  icon: { alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2, paddingVertical: SPACING.xs },
  title: { fontSize: FONT_SIZES.medium, fontWeight: '700' },
  message: { fontSize: FONT_SIZES.medium },
  dismiss: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.md },
  dismissGlyph: { fontSize: FONT_SIZES.large, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
