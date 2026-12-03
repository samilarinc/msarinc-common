import { type Palette, type ThemeName } from '@msarinc/theme-core';
import { useTheme } from '../ThemeProvider';

/** Touch target sizes in dp, matching theme-core's TOUCH: `min` for any control, `primary` for rows and headers. */
export const DISPLAY_TOUCH = { min: 48, primary: 56 } as const;

type SemanticKey = 'surfaceAlt' | 'onPrimary' | 'success' | 'warning' | 'info';
type Semantic = Record<SemanticKey, string>;

// Newer ThemeProvider versions add these fields; read them when present.
type ThemeExtras = { minTouchSize?: number; semantic?: Partial<Semantic>; borderWidth?: number };

const STATUS_DEFAULTS = {
  light: { success: '#2e7d32', warning: '#a15c00', info: '#1565c0' },
  dark: { success: '#66bb6a', warning: '#ffb74d', info: '#64b5f6' },
} as const;

/** Same fallbacks as theme-core's resolveSemanticColors, for palettes without the optional fields. */
function semanticColors(p: Palette, theme: ThemeName, fromContext?: Partial<Semantic>): Semantic {
  const extra = p as Palette & Partial<Semantic>;
  const status = STATUS_DEFAULTS[theme === 'light' ? 'light' : 'dark'];
  return {
    surfaceAlt: fromContext?.surfaceAlt ?? extra.surfaceAlt ?? p.background,
    onPrimary: fromContext?.onPrimary ?? extra.onPrimary ?? p.white,
    success: fromContext?.success ?? extra.success ?? status.success,
    warning: fromContext?.warning ?? extra.warning ?? status.warning,
    info: fromContext?.info ?? extra.info ?? status.info,
  };
}

export type DisplayTone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export type DisplayColors = Record<DisplayTone, string> & Pick<Semantic, 'onPrimary' | 'surfaceAlt'>;

/**
 * Palette, tone colours, border width and hit sizes for display components. An explicit `minHitSize`
 * wins, then ThemeProvider's `minTouchSize`, then 48 (FOG-07, Android 48dp); `primary` stays 8 above it.
 */
export function useDisplayTheme(minHitSize?: number) {
  const ctx = useTheme();
  const { colors, theme } = ctx;
  const extras = ctx as typeof ctx & ThemeExtras;
  const semantic = semanticColors(colors, theme, extras.semantic);
  const tones: DisplayColors = {
    neutral: colors.textMuted,
    primary: colors.primary,
    info: semantic.info,
    success: semantic.success,
    warning: semantic.warning,
    danger: colors.danger,
    onPrimary: semantic.onPrimary,
    surfaceAlt: semantic.surfaceAlt,
  };
  const min = minHitSize ?? extras.minTouchSize ?? DISPLAY_TOUCH.min;
  const primary = minHitSize ?? min + (DISPLAY_TOUCH.primary - DISPLAY_TOUCH.min);
  return { colors, tones, borderWidth: extras.borderWidth ?? 1, min, primary };
}

/** Adds alpha to a #rgb / #rrggbb colour; other formats give `fallback`. */
export function withAlpha(color: string, alpha: number, fallback = 'transparent'): string {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
  if (!hex) return fallback;
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${full}${a}`;
}
