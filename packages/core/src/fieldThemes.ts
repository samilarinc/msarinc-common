import type { Palette, ThemeName } from './palettes';

/** An opt-in theme on top of a built-in one: `base` drives the light/dark scheme and status colours. */
export type ThemeDefinition = {
  palette: Palette;
  base: ThemeName;
  /** Border width for components that draw borders. Default: 1. */
  borderWidth?: number;
};

export type SemanticColors = Required<
  Pick<Palette, 'surfaceAlt' | 'onPrimary' | 'onDanger' | 'success' | 'warning' | 'info' | 'focus'>
>;

// Every text colour reaches at least 7:1 against the white surfaces (WCAG AAA) for use in sunlight.
export const HIGH_CONTRAST_PALETTE: Palette = {
  background: '#ffffff',
  text: '#000000',
  textMuted: '#333333',
  primary: '#0033cc',
  primaryHover: '#002699',
  surface: '#ffffff',
  border: '#000000',
  header: '#ffffff',
  danger: '#a00000',
  white: '#ffffff',
  surfaceAlt: '#f0f0f0',
  onPrimary: '#ffffff',
  onDanger: '#ffffff',
  success: '#005a00',
  warning: '#7a4000',
  info: '#0033cc',
  focus: '#000000',
};

// Red channel only (no green or blue light) so dark-adapted eyes stay adapted. Even `white` is red,
// and filled controls carry black text because red on red cannot reach a readable contrast.
export const NIGHT_RED_PALETTE: Palette = {
  background: '#000000',
  text: '#e60000',
  textMuted: '#b80000',
  primary: '#cc0000',
  primaryHover: '#a30000',
  surface: '#0d0000',
  border: '#5c0000',
  header: 'rgba(0, 0, 0, 0.9)',
  danger: '#ff0000',
  white: '#ff0000',
  surfaceAlt: '#1a0000',
  onPrimary: '#000000',
  onDanger: '#000000',
  success: '#cc0000',
  warning: '#e60000',
  info: '#b80000',
  focus: '#ff0000',
};

export const EXTRA_THEMES: { 'high-contrast': ThemeDefinition; night: ThemeDefinition } = {
  'high-contrast': { palette: HIGH_CONTRAST_PALETTE, base: 'light', borderWidth: 2 },
  night: { palette: NIGHT_RED_PALETTE, base: 'lights-out' },
};

export type ExtraThemeName = keyof typeof EXTRA_THEMES;

const STATUS_DEFAULTS = {
  light: { success: '#2e7d32', warning: '#a15c00', info: '#1565c0' },
  dark: { success: '#66bb6a', warning: '#ffb74d', info: '#64b5f6' },
} as const;

/** Fills the optional palette colours that a palette leaves out. */
export function resolveSemanticColors(p: Palette, base: ThemeName): SemanticColors {
  const status = STATUS_DEFAULTS[base === 'light' ? 'light' : 'dark'];
  return {
    surfaceAlt: p.surfaceAlt ?? p.background,
    onPrimary: p.onPrimary ?? p.white,
    onDanger: p.onDanger ?? p.white,
    success: p.success ?? status.success,
    warning: p.warning ?? status.warning,
    info: p.info ?? status.info,
    focus: p.focus ?? p.primary,
  };
}
