import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import OverlayButton from './OverlayButton';
import { useOverlayTheme, type FeedbackTone } from './shared';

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
  const accent = colors.tone[tone];

  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      accessibilityLiveRegion={tone === 'danger' ? 'assertive' : 'polite'}
      style={[styles.banner, { minHeight: minHit, backgroundColor: colors.surface, borderColor: accent, borderWidth, borderLeftWidth: 6 }, style]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <View style={styles.text}>
        {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
        <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
      </View>
      {action && (
        <OverlayButton label={action.label} kind="ghost" colors={colors} minHit={minHit} onPress={action.onPress} />
      )}
      {onDismiss && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          onPress={onDismiss}
          hitSlop={4}
          style={({ pressed }) => [styles.dismiss, { width: minHit, height: minHit }, pressed && styles.pressed]}
        >
          <Text style={[styles.dismissGlyph, { color: colors.textMuted }]}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  icon: { alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2, paddingVertical: SPACING.xs },
  title: { fontSize: FONT_SIZES.medium, fontWeight: '700' },
  message: { fontSize: FONT_SIZES.medium },
  dismiss: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.md },
  dismissGlyph: { fontSize: FONT_SIZES.large, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
