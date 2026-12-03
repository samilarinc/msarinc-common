import { TOUCH, type SemanticColors } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';

export type DisplayTone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export type DisplayColors = Record<DisplayTone, string> & Pick<SemanticColors, 'onPrimary' | 'surfaceAlt'>;

/**
 * Palette, tone colours, border width and hit sizes for display components. An explicit `minHitSize`
 * wins, then the provider's `minTouchSize` (48 by default); `primary` stays 8 above it.
 */
export function useDisplayTheme(minHitSize?: number) {
  const { colors, semantic, minTouchSize, borderWidth } = useTheme();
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
  const min = minHitSize ?? minTouchSize;
  const primary = minHitSize ?? min + (TOUCH.primary - TOUCH.min);
  return { colors, tones, borderWidth, min, primary, focus: semantic.focus };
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
