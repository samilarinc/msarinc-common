import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useRovingGroup } from '../primitives/keyboard';
import { a11yState, formStyles, useFormTheme } from './shared';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** A count shown next to the label; hidden when undefined. */
  badge?: number;
  /** Default: the label, followed by the badge count when there is one. */
  accessibilityLabel?: string;
  testID?: string;
}

export interface TabsProps<T extends string> {
  value: T;
  tabs: TabItem<T>[];
  onChange: (value: T) => void;
  /** Scrolls horizontally instead of sharing the width equally. Default: false. */
  scrollable?: boolean;
  accessibilityLabel?: string;
  /** Minimum tab height. Default: the ThemeProvider minTouchSize, else 48. */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** Renders only the tab bar; the caller renders the content of the selected tab. */
export function Tabs<T extends string>({
  value,
  tabs,
  onChange,
  scrollable = false,
  accessibilityLabel,
  minHitSize,
  style,
}: TabsProps<T>) {
  const { colors, minTouchSize, focusColor } = useFormTheme(minHitSize);
  const select = (index: number) => {
    const next = tabs[index];
    if (next && next.value !== value) onChange(next.value);
  };
  const roving = useRovingGroup({
    count: tabs.length,
    selectedIndex: tabs.findIndex((t) => t.value === value),
    onSelect: select,
  });

  const items = tabs.map((tab, index) => {
    const selected = tab.value === value;
    const hasBadge = tab.badge !== undefined;
    return (
      <Pressable
        key={tab.value}
        accessibilityRole="tab"
        accessibilityLabel={tab.accessibilityLabel ?? (hasBadge ? `${tab.label}, ${tab.badge}` : tab.label)}
        {...a11yState({ selected })}
        onPress={() => select(index)}
        {...roving(index)}
        testID={tab.testID}
        style={(state) => [
          styles.tab,
          { minHeight: minTouchSize, minWidth: minTouchSize },
          !scrollable && styles.tabFill,
          state.pressed && formStyles.pressed,
          focusRingStyle(state, focusColor),
        ]}
      >
        <View style={styles.tabContent}>
          <Text
            numberOfLines={1}
            style={[styles.label, { color: selected ? colors.primary : colors.textMuted }, selected && styles.labelSelected]}
          >
            {tab.label}
          </Text>
          {hasBadge ? (
            <View
              style={[
                styles.badge,
                selected
                  ? { backgroundColor: colors.primary, borderColor: colors.primary }
                  : { backgroundColor: colors.background, borderColor: colors.textMuted },
              ]}
            >
              <Text style={[styles.badgeText, { color: selected ? colors.onPrimary : colors.text }]}>{tab.badge}</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.underline, { backgroundColor: selected ? colors.primary : 'transparent' }]} />
      </Pressable>
    );
  });

  const barStyle = [styles.bar, { borderBottomColor: colors.border }, style];

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        accessibilityLabel={accessibilityLabel}
        style={barStyle}
        contentContainerStyle={styles.scrollContent}
      >
        {items}
      </ScrollView>
    );
  }

  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={[barStyle, styles.row]}>
      {items}
    </View>
  );
}

const UNDERLINE = 3;

const styles = StyleSheet.create({
  bar: { borderBottomWidth: StyleSheet.hairlineWidth, flexGrow: 0 },
  row: { flexDirection: 'row' },
  scrollContent: { flexDirection: 'row' },
  tab: { justifyContent: 'center', paddingHorizontal: SPACING.md, paddingTop: UNDERLINE },
  tabFill: { flex: 1 },
  tabContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.xs, flex: 1 },
  label: { fontSize: FONT_SIZES.medium - 1, fontWeight: '500' },
  labelSelected: { fontWeight: '700' },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: FONT_SIZES.small, fontWeight: '700', fontVariant: ['tabular-nums'] },
  underline: { height: UNDERLINE, borderRadius: UNDERLINE / 2 },
});
