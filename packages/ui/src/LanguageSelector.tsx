import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { useTheme } from './BaseThemeProvider';
import { shadow } from './shadow';

export interface LanguageOption {
  code: string;
  label: string;
}

export interface LanguageSelectorProps {
  value: string;
  languages: LanguageOption[];
  onChange: (code: string) => void;
  /** Chosen from the window width when omitted (see breakpoint). */
  compact?: boolean;
  /** Width in px below which compact is used automatically. Default: 640. */
  breakpoint?: number;
  /** Height of each option, e.g. minTouchSize (48) for gloved use. Default: 32 (36 when compact). */
  buttonSize?: number;
}

export default function LanguageSelector({
  value,
  languages,
  onChange,
  compact,
  breakpoint = 640,
  buttonSize,
}: LanguageSelectorProps) {
  const sized = buttonSize ? { minWidth: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 } : undefined;
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = compact ?? width < breakpoint;

  if (isCompact) {
    const currentIndex = Math.max(
      languages.findIndex((l) => l.code === value),
      0,
    );
    const current = languages[currentIndex];
    const next = languages[(currentIndex + 1) % languages.length];

    return (
      <TouchableOpacity
        accessibilityLabel={`Language: ${current.label}. Tap to switch to ${next.label}`}
        onPress={() => onChange(next.code)}
        style={[styles.compactButton, { backgroundColor: colors.surface, borderColor: colors.border }, sized]}
      >
        <Text style={[styles.code, { color: colors.text }]}>{current.code.toUpperCase()}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {languages.map((lang) => {
        const active = lang.code === value;
        return (
          <TouchableOpacity
            key={lang.code}
            accessibilityLabel={lang.label}
            onPress={() => onChange(lang.code)}
            style={[styles.button, sized, active && { backgroundColor: colors.background }]}
          >
            <Text style={[styles.code, { color: active ? colors.primary : colors.textMuted }]}>
              {lang.code.toUpperCase()}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  button: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow({ opacity: 0.12, radius: 6, offset: { width: 0, height: 2 }, elevation: 2 }),
  },
  compactButton: {
    minWidth: 36,
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: { fontWeight: '600', fontSize: 12 },
});
