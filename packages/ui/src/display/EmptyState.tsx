import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme } from './shared';

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
}

export interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: ReactNode;
  action?: EmptyStateAction;
  /** Minimum height of the action button. Default: the theme's touch size (48). */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function EmptyState({ title, message, icon, action, minHitSize, style, testID }: EmptyStateProps) {
  const { colors, tones, min, focus } = useDisplayTheme(minHitSize);
  const { onPrimary } = tones;

  return (
    <View style={[styles.container, style]} testID={testID}>
      {icon ? (
        <View style={styles.icon} importantForAccessibility="no-hide-descendants">
          {icon}
        </View>
      ) : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={(state) => [
            styles.action,
            { minHeight: min, backgroundColor: colors.primary, opacity: state.pressed ? 0.8 : 1 },
            focusRingStyle(state, focus),
          ]}
        >
          <Text style={[styles.actionText, { color: onPrimary }]}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  icon: { marginBottom: SPACING.xs },
  title: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  message: { fontSize: 15, lineHeight: 21, textAlign: 'center', maxWidth: 420 },
  action: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { fontSize: 16, fontWeight: '600' },
});
