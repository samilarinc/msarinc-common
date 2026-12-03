import { Platform, type ViewStyle } from 'react-native';
import type { Palette } from '@msarinc/theme-core';
import { useTheme } from '../ThemeProvider';

/** Same values as the display components' BadgeTone, so a tone can be passed from one to the other. */
export type FeedbackTone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';

export const DEFAULT_MIN_HIT_SIZE = 48;
/** Height of large actions, as Button size 'lg'. */
export const LARGE_HIT_SIZE = 56;

// Dims the page behind dialogs and sheets; the only fixed color these components use besides shadows.
export const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.5)';

export const NARROW_BREAKPOINT = 640;

// react-native-web renders Modal children inline, so overlays must pin themselves to the viewport.
export const webFixedFill = Platform.select<ViewStyle>({
  web: { position: 'fixed' as ViewStyle['position'], top: 0, left: 0, right: 0, bottom: 0 },
  default: {},
});

export const useNativeDriver = Platform.OS !== 'web';

type SemanticField = 'surfaceAlt' | 'onPrimary' | 'onDanger' | 'success' | 'warning' | 'info';
// Palettes may carry these optional fields; newer ThemeProviders also resolve them into `semantic`.
type OptionalSemantic = Partial<Record<SemanticField, string>>;

export interface OverlayColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  danger: string;
  onDanger: string;
  tone: Record<FeedbackTone, string>;
}

const STATUS_DEFAULTS = {
  light: { success: '#2e7d32', warning: '#a15c00', info: '#1565c0' },
  dark: { success: '#66bb6a', warning: '#ffb74d', info: '#64b5f6' },
} as const;

export function resolveOverlayColors(
  palette: Palette,
  scheme: 'light' | 'dark' = 'light',
  semantic: OptionalSemantic = {},
): OverlayColors {
  const p = palette as Palette & OptionalSemantic;
  const status = STATUS_DEFAULTS[scheme];
  return {
    background: p.background,
    surface: p.surface,
    surfaceAlt: semantic.surfaceAlt ?? p.surfaceAlt ?? p.background,
    text: p.text,
    textMuted: p.textMuted,
    border: p.border,
    primary: p.primary,
    onPrimary: semantic.onPrimary ?? p.onPrimary ?? p.white,
    danger: p.danger,
    onDanger: semantic.onDanger ?? p.onDanger ?? p.white,
    tone: {
      neutral: p.textMuted,
      primary: p.primary,
      info: semantic.info ?? p.info ?? status.info,
      success: semantic.success ?? p.success ?? status.success,
      warning: semantic.warning ?? p.warning ?? status.warning,
      danger: p.danger,
    },
  };
}

type ThemeExtras = {
  minTouchSize?: number;
  semantic?: OptionalSemantic;
  borderWidth?: number;
  scheme?: 'light' | 'dark';
};

/** Theme colors plus the minimum hit size: the prop wins, then ThemeProvider's minTouchSize, then 48. */
export function useOverlayTheme(minHitSize?: number) {
  const theme = useTheme();
  const extras = theme as typeof theme & ThemeExtras;
  const scheme = extras.scheme ?? (theme.theme === 'light' ? 'light' : 'dark');
  return {
    colors: resolveOverlayColors(theme.colors, scheme, extras.semantic),
    minHit: minHitSize ?? extras.minTouchSize ?? DEFAULT_MIN_HIT_SIZE,
    borderWidth: extras.borderWidth ?? 1,
  };
}
