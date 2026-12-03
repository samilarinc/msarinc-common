import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme } from './shared';

export interface ScreenHeaderProps {
  title: string;
  /** Shows a back button when set. */
  onBack?: () => void;
  /** Accessibility label of the back button, e.g. a translated "Back". */
  backLabel?: string;
  /** Replaces the default "‹" glyph. */
  backIcon?: ReactNode;
  /** Actions rendered at the trailing edge. */
  right?: ReactNode;
  /** Header height and back button size. Default: the theme's primary touch size (56). */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Presentational screen header; navigation and safe-area insets stay with the app. */
export default function ScreenHeader({
  title,
  onBack,
  backLabel,
  backIcon,
  right,
  minHitSize,
  style,
  testID,
}: ScreenHeaderProps) {
  const { colors, tones, borderWidth, primary, focus } = useDisplayTheme(minHitSize);

  return (
    <View
      style={[
        styles.header,
        { minHeight: primary, backgroundColor: colors.surface, borderColor: colors.border, borderBottomWidth: borderWidth },
        !onBack && styles.noBack,
        style,
      ]}
      testID={testID}
    >
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          onPress={onBack}
          style={(state) => [
            styles.back,
            { width: primary, height: primary, backgroundColor: state.pressed ? tones.surfaceAlt : 'transparent' },
            focusRingStyle(state, focus),
          ]}
          testID={testID ? `${testID}-back` : undefined}
        >
          {backIcon ?? <Text style={[styles.backGlyph, { color: colors.text }]}>‹</Text>}
        </Pressable>
      ) : null}
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  noBack: { paddingLeft: SPACING.md },
  back: { alignItems: 'center', justifyContent: 'center' },
  backGlyph: { fontSize: 36, lineHeight: 40 },
  title: { flex: 1, fontSize: 19, fontWeight: '700' },
  right: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, paddingHorizontal: SPACING.sm },
});
