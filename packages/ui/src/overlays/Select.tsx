import React, { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FONT_SIZES, RADIUS, SPACING } from '@msarinc/theme-core';
import Sheet from './Sheet';
import { focusRingStyle, webOutlineNone } from '../primitives/useFocusRing';
import { webSpaceKey } from '../primitives/keyboard';
import { useOverlayTheme } from './shared';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps<T extends string> {
  label: string;
  value: T | null;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Label of the sheet's close button. */
  closeLabel: string;
  /** Shown in the field while nothing is selected. */
  placeholder?: string;
  /** Adds a filter field above the options. */
  searchable?: boolean;
  /** Placeholder and accessibility label of the filter field. */
  searchLabel?: string;
  /** Shown when the filter matches nothing. */
  emptyLabel?: string;
  error?: string;
  helper?: string;
  required?: boolean;
  disabled?: boolean;
  side?: 'bottom' | 'auto';
  minHitSize?: number;
  testID?: string;
}

// Case and accent insensitive, with Turkish dotted/dotless i folded together.
const fold = (text: string) => {
  const lower = text.toLocaleLowerCase();
  const plain = typeof lower.normalize === 'function' ? lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : lower;
  return plain.replace(/\u0131/g, 'i');
};

/** A field that looks like a text input and opens a Sheet listing the options. */
export default function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  closeLabel,
  placeholder,
  searchable,
  searchLabel,
  emptyLabel,
  error,
  helper,
  required,
  disabled,
  side,
  minHitSize,
  testID,
}: SelectProps<T>) {
  const { colors, minHit } = useOverlayTheme(minHitSize);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const selected = options.find((o) => o.value === value);
  const shownValue = selected?.label ?? placeholder ?? '';

  const visibleOptions = useMemo(() => {
    const q = fold(query.trim());
    if (!searchable || !q) return options;
    return options.filter((o) => fold(o.label).includes(q) || (o.description && fold(o.description).includes(q)));
  }, [options, query, searchable]);

  const close = () => setOpen(false);
  const choose = (option: SelectOption<T>) => {
    onChange(option.value);
    close();
  };

  const borderColor = error ? colors.danger : colors.border;

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        // The web ignores accessibilityValue, so the value goes into the label there.
        accessibilityLabel={Platform.OS === 'web' && shownValue ? `${label}, ${shownValue}` : label}
        accessibilityValue={{ text: shownValue }}
        accessibilityHint={error}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        aria-expanded={open}
        disabled={disabled}
        onPress={() => {
          setQuery('');
          setOpen(true);
        }}
        style={(state) => [
          styles.trigger,
          { minHeight: minHit, borderColor, backgroundColor: colors.surface },
          state.pressed && styles.pressed,
          disabled && styles.disabled,
          focusRingStyle(state, colors.focus),
        ]}
      >
        <Text
          numberOfLines={1}
          style={[styles.value, { color: selected ? colors.text : colors.textMuted }]}
        >
          {shownValue}
        </Text>
        <Text style={[styles.chevron, { color: colors.textMuted }]} accessibilityElementsHidden importantForAccessibility="no">
          ▾
        </Text>
      </Pressable>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.note, { color: colors.danger }]}>
          {error}
        </Text>
      ) : helper ? (
        <Text style={[styles.note, { color: colors.textMuted }]}>{helper}</Text>
      ) : null}

      <Sheet
        visible={open}
        onRequestClose={close}
        title={label}
        closeLabel={closeLabel}
        side={side}
        scrollable={false}
        minHitSize={minHitSize}
      >
        <View style={styles.sheetBody}>
          {searchable && (
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={searchLabel}
              accessibilityLabel={searchLabel}
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.primary}
              cursorColor={colors.primary}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              style={[
                styles.search,
                {
                  minHeight: minHit,
                  color: colors.text,
                  borderColor: searchFocused ? colors.focus : colors.border,
                  backgroundColor: colors.background,
                },
                webOutlineNone,
              ]}
            />
          )}
          <FlatList
            data={visibleOptions}
            keyExtractor={(o) => o.value}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              emptyLabel ? <Text style={[styles.empty, { color: colors.textMuted }]}>{emptyLabel}</Text> : null
            }
            renderItem={({ item }) => {
              const isSelected = item.value === value;
              return (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={item.description ? `${item.label}, ${item.description}` : item.label}
                  accessibilityState={{ checked: isSelected, disabled: !!item.disabled }}
                  aria-checked={isSelected}
                  disabled={item.disabled}
                  onPress={() => choose(item)}
                  {...webSpaceKey(() => choose(item), item.disabled)}
                  style={(state) => [
                    styles.option,
                    {
                      minHeight: minHit,
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: state.pressed ? colors.surfaceAlt : 'transparent',
                    },
                    item.disabled && styles.disabled,
                    focusRingStyle(state, colors.focus),
                  ]}
                >
                  <View style={styles.optionText}>
                    <Text style={[styles.optionLabel, { color: colors.text }]}>{item.label}</Text>
                    {item.description ? (
                      <Text style={[styles.optionDescription, { color: colors.textMuted }]}>{item.description}</Text>
                    ) : null}
                  </View>
                  <Text
                    style={[styles.check, { color: colors.primary }]}
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                  >
                    {isSelected ? '✓' : ''}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: SPACING.xs },
  label: { fontSize: 14, fontWeight: '600' },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  value: { flex: 1, fontSize: FONT_SIZES.medium },
  chevron: { fontSize: FONT_SIZES.medium },
  note: { fontSize: FONT_SIZES.small },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
  sheetBody: { flexShrink: 1, padding: SPACING.md, gap: SPACING.sm },
  search: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZES.medium,
  },
  list: { flexGrow: 0, flexShrink: 1 },
  listContent: { gap: SPACING.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  optionText: { flex: 1, gap: 2 },
  optionLabel: { fontSize: FONT_SIZES.medium, fontWeight: '500' },
  optionDescription: { fontSize: FONT_SIZES.small },
  check: { width: 24, textAlign: 'center', fontSize: FONT_SIZES.large, fontWeight: '700' },
  empty: { textAlign: 'center', paddingVertical: SPACING.md },
});
