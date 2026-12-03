import { Platform, type ViewStyle } from 'react-native';
import { TOUCH, type Palette, type SemanticColors } from '@msarinc/theme-core';
import { useTheme } from '../BaseThemeProvider';
import type { DisplayTone } from '../display/shared';

/** The display components' BadgeTone under another name, so a tone can be passed from one to the other. */
export type FeedbackTone = DisplayTone;

/** Height of large actions, as Button size 'lg'. */
export const LARGE_HIT_SIZE = TOUCH.primary;

// Dims the page behind dialogs and sheets; the only fixed color these components use besides shadows.
export const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.5)';

export const NARROW_BREAKPOINT = 640;

// react-native-web renders Modal children inline, so overlays must pin themselves to the viewport.
export const webFixedFill = Platform.select<ViewStyle>({
  web: { position: 'fixed' as ViewStyle['position'], top: 0, left: 0, right: 0, bottom: 0 },
  default: {},
});

export const useNativeDriver = Platform.OS !== 'web';

/** Names a Modal's role=dialog element on the web, where react-native-web passes unknown Modal props to it. */
export const webModalLabel = (label: string | undefined) =>
  Platform.OS === 'web' && label ? { 'aria-label': label } : {};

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
  focus: string;
  tone: Record<FeedbackTone, string>;
}

export function resolveOverlayColors(palette: Palette, semantic: SemanticColors): OverlayColors {
  const p = palette;
  return {
    background: p.background,
    surface: p.surface,
    surfaceAlt: semantic.surfaceAlt,
    text: p.text,
    textMuted: p.textMuted,
    border: p.border,
    primary: p.primary,
    onPrimary: semantic.onPrimary,
    danger: p.danger,
    onDanger: semantic.onDanger,
    focus: semantic.focus,
    tone: {
      neutral: p.textMuted,
      primary: p.primary,
      info: semantic.info,
      success: semantic.success,
      warning: semantic.warning,
      danger: p.danger,
    },
  };
}

/** Theme colors plus the minimum hit size: the prop wins, then the provider's minTouchSize (48 by default). */
export function useOverlayTheme(minHitSize?: number) {
  const { colors, semantic, minTouchSize, borderWidth } = useTheme();
  return {
    colors: resolveOverlayColors(colors, semantic),
    minHit: minHitSize ?? minTouchSize,
    borderWidth,
  };
}
