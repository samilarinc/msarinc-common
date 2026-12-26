const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** WCAG relative luminance (0 black .. 1 white) of a #rgb / #rrggbb colour; undefined for other formats. */
export function relativeLuminance(color: string): number | undefined {
  const hex = HEX.exec(color)?.[1];
  if (!hex) return undefined;
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two #rgb / #rrggbb colours; undefined for other formats. */
export function contrastRatio(a: string, b: string): number | undefined {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === undefined || lb === undefined) return undefined;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * `preferred` when it reaches `minRatio` against `background` (or cannot be measured), otherwise
 * black or white, whichever contrasts more.
 */
export function readableTextColor(background: string, preferred = '#ffffff', minRatio = 4.5): string {
  const ratio = contrastRatio(preferred, background);
  if (ratio === undefined || ratio >= minRatio) return preferred;
  const black = contrastRatio('#000000', background) ?? 0;
  const white = contrastRatio('#ffffff', background) ?? 0;
  return black >= white ? '#000000' : '#ffffff';
}
