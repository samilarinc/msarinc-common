import { countDecimals, roundTo } from './format';

function precisionOf(step: number, min?: number, max?: number) {
  return Math.max(countDecimals(step), countDecimals(min ?? 0), countDecimals(max ?? 0));
}

function clamp(value: number, min?: number, max?: number) {
  return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));
}

/**
 * Snaps `value` to the nearest multiple of `step` counted from `min` (or 0 without a min) and clamps
 * it to [min, max], rounding away float noise. A non-positive step only clamps.
 */
export function clampStep(value: number, step: number, min?: number, max?: number): number {
  const decimals = precisionOf(step, min, max);
  const clamped = clamp(value, min, max);
  if (!(step > 0) || !Number.isFinite(clamped)) return clamped;
  const anchor = Number.isFinite(min) ? (min as number) : 0;
  let snapped = roundTo(anchor + Math.round((clamped - anchor) / step) * step, decimals);
  if (max !== undefined && snapped > max) snapped = roundTo(snapped - step, decimals);
  return clamp(snapped, min, max);
}

/**
 * The next grid value (see clampStep) above (`direction` 1) or below (-1) `value`, clamped. An
 * off-grid value moves to the neighbouring grid line instead of by a whole step.
 */
export function stepValue(value: number, direction: 1 | -1, step: number, min?: number, max?: number): number {
  if (!(step > 0)) return clamp(value, min, max);
  const decimals = precisionOf(step, min, max);
  const anchor = Number.isFinite(min) ? (min as number) : 0;
  const k = roundTo((value - anchor) / step, 9);
  const nextK = direction > 0 ? Math.floor(k) + 1 : Math.ceil(k) - 1;
  return clamp(roundTo(anchor + nextK * step, decimals), min, max);
}
