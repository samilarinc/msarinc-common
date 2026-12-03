import React, { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { useDisplayTheme } from './shared';

export interface SectionProps {
  title?: string;
  footer?: string;
  children: ReactNode;
  /** Locale for uppercasing the title, e.g. 'tr' so "i" becomes "İ". Default: the runtime locale. */
  locale?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Grouped list block: an uppercased header, a bordered card with dividers between children, and a footer. */
export default function Section({ title, footer, children, locale, style, testID }: SectionProps) {
  const { colors, borderWidth } = useDisplayTheme();
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <View style={[styles.section, style]} testID={testID}>
      {title ? (
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textMuted }]}>
          {title.toLocaleUpperCase(locale)}
        </Text>
      ) : null}
      {items.length > 0 ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth }]}>
          {items.map((child, i) => (
            <Fragment key={child.key ?? i}>
              {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
              {child}
            </Fragment>
          ))}
        </View>
      ) : null}
      {footer ? <Text style={[styles.footer, { color: colors.textMuted }]}>{footer}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: SPACING.md },
  title: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingHorizontal: SPACING.md,
    paddingBottom: 6,
  },
  card: { borderRadius: RADIUS.md, borderWidth: 1, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: SPACING.md },
  footer: { fontSize: 13, lineHeight: 18, paddingHorizontal: SPACING.md, paddingTop: 6 },
});
