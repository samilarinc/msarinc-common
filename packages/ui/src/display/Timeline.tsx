import React, { type ReactNode } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type FlatListProps,
  type ListRenderItemInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SPACING } from '@msarinc/theme-core';
import { type BadgeTone } from './Badge';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme } from './shared';

export interface TimelineProps<T> {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  /** Already formatted time, e.g. "14:05". */
  time: (item: T) => string;
  title: (item: T) => string;
  body?: (item: T) => string | ReactNode;
  /** Color of the item's dot. Default: 'neutral'. */
  tone?: (item: T) => BadgeTone | undefined;
  onItemPress?: (item: T) => void;
  empty?: ReactNode;
  /** Minimum height of a pressable item. Default: the theme's touch size (48). */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Extra FlatList props such as inverted, onEndReached or ListHeaderComponent. */
  listProps?: Partial<Omit<FlatListProps<T>, 'data' | 'renderItem' | 'keyExtractor' | 'ListEmptyComponent'>>;
}

const RAIL = 24;
const DOT = 12;
const DOT_TOP = SPACING.sm + 8;

/** Vertical event list: a rule on the leading edge with one colored dot per item. */
export default function Timeline<T>({
  items,
  keyExtractor,
  time,
  title,
  body,
  tone,
  onItemPress,
  empty,
  minHitSize,
  style,
  testID,
  listProps,
}: TimelineProps<T>) {
  const { colors, tones, min, focus } = useDisplayTheme(minHitSize);

  const renderItem = ({ item, index }: ListRenderItemInfo<T>) => {
    const first = index === 0;
    const last = index === items.length - 1;
    const dotColor = tones[tone?.(item) ?? 'neutral'];
    const t = time(item);
    const heading = title(item);
    const content = body?.(item);
    const text = typeof content === 'string' || typeof content === 'number' ? String(content) : undefined;
    const label = [t, heading, text].filter(Boolean).join(', ');

    const inner = (
      <>
        <View style={styles.rail} importantForAccessibility="no-hide-descendants">
          <View
            style={[
              styles.rule,
              { backgroundColor: colors.border, top: first ? DOT_TOP : 0, bottom: last ? undefined : 0 },
              last && { height: DOT_TOP },
              first && last && styles.hidden,
            ]}
          />
          <View style={[styles.dot, { backgroundColor: dotColor }]} />
        </View>
        <View style={styles.main}>
          <Text style={[styles.time, { color: colors.textMuted }]}>{t}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{heading}</Text>
          {content == null || content === '' ? null : text !== undefined ? (
            <Text style={[styles.body, { color: colors.textMuted }]}>{text}</Text>
          ) : (
            content
          )}
        </View>
      </>
    );

    if (!onItemPress) {
      return (
        <View accessible accessibilityLabel={label} style={styles.item}>
          {inner}
        </View>
      );
    }
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => onItemPress(item)}
        style={(state) => [
          styles.item,
          { minHeight: min },
          state.pressed && { backgroundColor: tones.surfaceAlt },
          focusRingStyle(state, focus),
        ]}
      >
        {inner}
      </Pressable>
    );
  };

  return (
    <FlatList
      {...listProps}
      data={items}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      extraData={[colors, min, listProps?.extraData]}
      ListEmptyComponent={
        // A View, not a Fragment: VirtualizedList clones the empty element with an onLayout prop.
        typeof empty === 'string' ? <Text style={[styles.empty, { color: colors.textMuted }]}>{empty}</Text> : <View>{empty}</View>
      }
      style={[style, listProps?.style]}
      testID={testID}
    />
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', paddingHorizontal: SPACING.md },
  rail: { width: RAIL, alignItems: 'center' },
  rule: { position: 'absolute', width: 2 },
  hidden: { opacity: 0 },
  dot: { marginTop: DOT_TOP - DOT / 2, width: DOT, height: DOT, borderRadius: DOT / 2 },
  main: { flex: 1, paddingLeft: SPACING.sm, paddingVertical: SPACING.sm, gap: 2 },
  time: { fontSize: 13, fontVariant: ['tabular-nums'] },
  title: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 20 },
  empty: { fontSize: 15, textAlign: 'center', padding: SPACING.lg },
});
