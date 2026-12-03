export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const FONT_SIZES = {
  small: 12,
  medium: 16,
  large: 20,
  xlarge: 24,
  xxlarge: 32,
} as const;

/** Minimum touch targets in px: 48 for gloved hands (Android 48dp), 56 for primary actions. */
export const TOUCH = {
  min: 48,
  primary: 56,
  gap: 8,
} as const;

export const DEFAULT_MIN_TOUCH_SIZE = 48;
