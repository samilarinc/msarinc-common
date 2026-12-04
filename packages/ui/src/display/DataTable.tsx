import React, { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type FlatListProps,
  type LayoutChangeEvent,
  type ListRenderItemInfo,
  type StyleProp,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { RADIUS, SPACING } from '@msarinc/theme-core';
import { focusRingStyle } from '../primitives/useFocusRing';
import { useDisplayTheme, withAlpha } from './shared';

export type DataTableSortDir = 'asc' | 'desc';

export interface DataTableSort {
  key: string;
  dir: DataTableSortDir;
}

export interface DataTableColumn<R> {
  key: string;
  title: string;
  /** Share of the free width. Default: 1. */
  flex?: number;
  /** Default: 80. The table scrolls horizontally when the sum of the minimum widths does not fit. */
  minWidth?: number;
  /** Default: 'right' for numeric columns, otherwise 'left'. */
  align?: 'left' | 'right' | 'center';
  /** Renders digits with tabular figures so values line up. */
  numeric?: boolean;
  /** Cell content. Default: the row's `key` field when it is a string, number or boolean. */
  render?: (row: R) => ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: R) => string | number;
}

export interface DataTableLabels {
  /** Accessibility label of a sortable header, e.g. (col) => `Sort by ${col}`. */
  sortBy: (column: string) => string;
  sortedAsc: string;
  sortedDesc: string;
}

export type DataTableRowTone = 'danger' | 'warning' | undefined;

export interface DataTableProps<R> {
  data: readonly R[];
  keyExtractor: (row: R) => string;
  columns: DataTableColumn<R>[];
  /** Controlled sort. Without it the table keeps its own sort state, starting from `defaultSort`. */
  sort?: DataTableSort;
  defaultSort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  onRowPress?: (row: R) => void;
  onRowLongPress?: (row: R) => void;
  selectedKey?: string;
  rowTone?: (row: R) => DataTableRowTone;
  /** Default: true. */
  stickyHeader?: boolean;
  empty?: ReactNode;
  labels: DataTableLabels;
  /** Below this width rows render as stacked label/value cards. Default: 640. */
  compactBreakpoint?: number;
  /** Locale used to compare string sort values. Default: the runtime locale. */
  locale?: string;
  /** Minimum row and header height. Default: the theme's touch size (48). */
  minHitSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Extra FlatList props such as onEndReached or refreshControl. */
  listProps?: Partial<
    Omit<
      FlatListProps<R>,
      'data' | 'renderItem' | 'keyExtractor' | 'ListHeaderComponent' | 'ListEmptyComponent' | 'stickyHeaderIndices'
    >
  >;
}

const DEFAULT_MIN_WIDTH = 80;
const TONE_EDGE = 3;

type Primitive = string | number;

function rawValue<R>(column: DataTableColumn<R>, row: R): Primitive | null {
  const value = (row as unknown as Record<string, unknown>)?.[column.key];
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (typeof value === 'boolean') return String(value);
  return null;
}

function cellContent<R>(column: DataTableColumn<R>, row: R): ReactNode {
  return column.render ? column.render(row) : rawValue(column, row);
}

function cellText<R>(column: DataTableColumn<R>, row: R): string | null {
  const content = cellContent(column, row);
  if (typeof content === 'string' || typeof content === 'number') return String(content);
  return null;
}

function alignOf<R>(column: DataTableColumn<R>) {
  return column.align ?? (column.numeric ? 'right' : 'left');
}

const FLEX_ALIGN = { left: 'flex-start', right: 'flex-end', center: 'center' } as const;

/** Virtualised table for wide screens that turns into a list of cards on narrow ones. */
export default function DataTable<R>({
  data,
  keyExtractor,
  columns,
  sort,
  defaultSort,
  onSortChange,
  onRowPress,
  onRowLongPress,
  selectedKey,
  rowTone,
  stickyHeader = true,
  empty,
  labels,
  compactBreakpoint = 640,
  locale,
  minHitSize,
  style,
  testID,
  listProps,
}: DataTableProps<R>) {
  const { colors, tones, min, focus } = useDisplayTheme(minHitSize);
  const { width: windowWidth } = useWindowDimensions();
  const [measured, setMeasured] = useState<number | null>(null);
  const [ownSort, setOwnSort] = useState<DataTableSort | undefined>(defaultSort);
  const activeSort = sort ?? ownSort;

  const width = measured ?? windowWidth;
  const compact = width < compactBreakpoint;
  const totalMinWidth = columns.reduce((sum, c) => sum + (c.minWidth ?? DEFAULT_MIN_WIDTH), TONE_EDGE);
  const overflow = !compact && totalMinWidth > width;

  const compare = useMemo(() => {
    let collator: Intl.Collator | null = null;
    try {
      collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
    } catch {
      collator = null;
    }
    return (a: Primitive, b: Primitive) => {
      if (typeof a === 'number' && typeof b === 'number') return a - b;
      const sa = String(a);
      const sb = String(b);
      if (collator) return collator.compare(sa, sb);
      return sa < sb ? -1 : sa > sb ? 1 : 0;
    };
  }, [locale]);

  const rows = useMemo(() => {
    const column = activeSort && columns.find((c) => c.key === activeSort.key);
    if (!activeSort || !column?.sortValue) return data as R[];
    const getValue = column.sortValue;
    const factor = activeSort.dir === 'desc' ? -1 : 1;
    return [...data].sort((a, b) => factor * compare(getValue(a), getValue(b)));
  }, [data, columns, activeSort, compare]);

  const toggleSort = useCallback(
    (key: string) => {
      const next: DataTableSort =
        activeSort?.key === key ? { key, dir: activeSort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' };
      setOwnSort(next);
      onSortChange?.(next);
    },
    [activeSort, onSortChange],
  );

  const onLayout = useCallback((e: LayoutChangeEvent) => setMeasured(e.nativeEvent.layout.width), []);

  // Table roles on the web only: on native they would replace the button role that makes rows actionable.
  const tableRoles = Platform.OS === 'web' && !compact;
  const role = (name: string) => (tableRoles ? { role: name as ViewProps['role'] } : {});

  const sortProps = (column: DataTableColumn<R>) => {
    const sorted = activeSort?.key === column.key ? activeSort.dir : undefined;
    const state = sorted === 'asc' ? labels.sortedAsc : sorted === 'desc' ? labels.sortedDesc : undefined;
    return {
      sorted,
      arrow: sorted === 'asc' ? ' ▲' : sorted === 'desc' ? ' ▼' : '',
      accessibilityLabel: [labels.sortBy(column.title), state].filter(Boolean).join(', '),
    };
  };

  const toneColor = (row: R) => {
    const tone = rowTone?.(row);
    return tone ? tones[tone] : undefined;
  };

  const rowBackground = (key: string, tone: string | undefined, pressed: boolean) => {
    if (pressed) return tones.surfaceAlt;
    if (key === selectedKey) return withAlpha(colors.primary, 0.16, tones.surfaceAlt);
    if (tone) return withAlpha(tone, 0.1, colors.surface);
    return colors.surface;
  };

  const rowLabel = (row: R) =>
    columns
      .map((c) => {
        const text = cellText(c, row);
        return text ? `${c.title}: ${text}` : null;
      })
      .filter(Boolean)
      .join(', ');

  const textStyle = (column: DataTableColumn<R>): StyleProp<TextStyle> => [
    styles.cellText,
    { color: colors.text, textAlign: alignOf(column) },
    column.numeric && styles.numeric,
  ];

  const renderCellBody = (column: DataTableColumn<R>, row: R, compactCell: boolean) => {
    const content = cellContent(column, row);
    if (typeof content === 'string' || typeof content === 'number') {
      return <Text style={[textStyle(column), compactCell && styles.compactValueText]}>{content}</Text>;
    }
    return content;
  };

  const header = (
    <View
      {...role('row')}
      style={[
        styles.headerRow,
        { minHeight: min, backgroundColor: colors.surface, borderBottomColor: colors.border },
      ]}
    >
      {columns.map((column) => {
        const cellStyle = [
          styles.cell,
          { flex: column.flex ?? 1, minWidth: column.minWidth ?? DEFAULT_MIN_WIDTH, alignItems: FLEX_ALIGN[alignOf(column)] },
        ];
        const title = (arrow = '') => (
          <Text
            style={[styles.headerText, { color: colors.textMuted, textAlign: alignOf(column) }]}
            numberOfLines={2}
          >
            {column.title}
            {arrow}
          </Text>
        );
        if (!column.sortValue) {
          return (
            <View key={column.key} {...role('columnheader')} style={cellStyle}>
              {title()}
            </View>
          );
        }
        const s = sortProps(column);
        return (
          <Pressable
            key={column.key}
            accessibilityRole="button"
            accessibilityLabel={s.accessibilityLabel}
            {...role('columnheader')}
            {...(tableRoles ? { 'aria-sort': s.sorted === 'asc' ? 'ascending' : s.sorted === 'desc' ? 'descending' : 'none' } : {})}
            onPress={() => toggleSort(column.key)}
            style={(state) => [
              cellStyle,
              { minHeight: min },
              state.pressed && { backgroundColor: tones.surfaceAlt },
              focusRingStyle(state, focus),
            ]}
          >
            {title(s.arrow)}
          </Pressable>
        );
      })}
    </View>
  );

  const sortBar = columns.some((c) => c.sortValue) ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.sortBar}
      style={{ backgroundColor: colors.background }}
    >
      {columns
        .filter((c) => c.sortValue)
        .map((column) => {
          const s = sortProps(column);
          return (
            <Pressable
              key={column.key}
              accessibilityRole="button"
              accessibilityLabel={s.accessibilityLabel}
              accessibilityState={{ selected: !!s.sorted }}
              onPress={() => toggleSort(column.key)}
              style={(state) => [
                styles.chip,
                {
                  minHeight: min,
                  borderColor: s.sorted ? colors.primary : colors.border,
                  backgroundColor: state.pressed ? tones.surfaceAlt : colors.surface,
                },
                focusRingStyle(state, focus),
              ]}
            >
              <Text style={[styles.chipText, { color: s.sorted ? colors.primary : colors.text }]}>
                {column.title}
                {s.arrow}
              </Text>
            </Pressable>
          );
        })}
    </ScrollView>
  ) : null;

  const renderRow = ({ item }: ListRenderItemInfo<R>) => {
    const key = keyExtractor(item);
    const tone = toneColor(item);
    const pressable = !!(onRowPress || onRowLongPress);
    const selected = key === selectedKey;

    const body = compact ? (
      columns.map((column) => (
        <View key={column.key} style={styles.compactLine}>
          <Text style={[styles.compactLabel, { color: colors.textMuted }]}>{column.title}</Text>
          <View style={styles.compactValue}>{renderCellBody(column, item, true)}</View>
        </View>
      ))
    ) : (
      columns.map((column) => (
        <View
          key={column.key}
          {...role('cell')}
          style={[
            styles.cell,
            {
              flex: column.flex ?? 1,
              minWidth: column.minWidth ?? DEFAULT_MIN_WIDTH,
              alignItems: FLEX_ALIGN[alignOf(column)],
            },
          ]}
        >
          {renderCellBody(column, item, false)}
        </View>
      ))
    );

    const frame = (pressed: boolean): StyleProp<ViewStyle> => [
      compact ? styles.compactCard : styles.row,
      compact
        ? { borderColor: selected ? colors.primary : colors.border }
        : { borderBottomColor: colors.border },
      { minHeight: min, borderLeftColor: tone ?? (compact && selected ? colors.primary : 'transparent') },
      { backgroundColor: rowBackground(key, tone, pressed) },
    ];

    if (!pressable) {
      return (
        <View
          {...(tableRoles ? role('row') : { accessible: true, accessibilityLabel: rowLabel(item) })}
          style={frame(false)}
        >
          {body}
        </View>
      );
    }
    return (
      <Pressable
        {...(tableRoles
          ? { ...role('row'), 'aria-selected': selected }
          : { accessibilityRole: 'button' as const, accessibilityLabel: rowLabel(item), accessibilityState: { selected } })}
        onPress={onRowPress ? () => onRowPress(item) : undefined}
        onLongPress={onRowLongPress ? () => onRowLongPress(item) : undefined}
        style={(state) => [frame(state.pressed), focusRingStyle(state, focus)]}
      >
        {body}
      </Pressable>
    );
  };

  const list = (
    <FlatList
      {...listProps}
      data={rows}
      keyExtractor={keyExtractor}
      renderItem={renderRow}
      extraData={[selectedKey, activeSort, compact, colors, min]}
      ListHeaderComponent={compact ? sortBar : header}
      stickyHeaderIndices={stickyHeader && (compact ? sortBar : header) ? [0] : undefined}
      ListEmptyComponent={
        // A View, not a Fragment: VirtualizedList clones the empty element with an onLayout prop.
        typeof empty === 'string' ? <Text style={[styles.empty, { color: colors.textMuted }]}>{empty}</Text> : <View>{empty}</View>
      }
      contentContainerStyle={[compact && styles.compactContent, listProps?.contentContainerStyle]}
      style={[overflow && { width: totalMinWidth }, listProps?.style]}
    />
  );

  return (
    <View {...role('table')} style={[styles.container, style]} onLayout={onLayout} testID={testID}>
      {overflow ? (
        <ScrollView horizontal contentContainerStyle={{ width: totalMinWidth }}>
          {list}
        </ScrollView>
      ) : (
        list
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, flexShrink: 1 },
  empty: { fontSize: 15, textAlign: 'center', padding: SPACING.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: 1,
    borderLeftWidth: TONE_EDGE,
    borderLeftColor: 'transparent',
  },
  headerText: { fontSize: 13, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: TONE_EDGE,
  },
  cell: { justifyContent: 'center', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs },
  cellText: { fontSize: 15 },
  numeric: { fontVariant: ['tabular-nums'] },
  sortBar: { flexDirection: 'row', gap: SPACING.sm, paddingVertical: SPACING.sm },
  chip: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  compactContent: { gap: SPACING.sm, paddingBottom: SPACING.sm },
  compactCard: {
    borderWidth: 1,
    borderLeftWidth: TONE_EDGE + 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xs,
    justifyContent: 'center',
  },
  compactLine: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  compactLabel: { fontSize: 13, fontWeight: '600', width: '38%' },
  compactValue: { flex: 1, alignItems: 'flex-end' },
  compactValueText: { textAlign: 'right' },
});
