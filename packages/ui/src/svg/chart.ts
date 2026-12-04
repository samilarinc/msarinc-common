/**
 * Index of the data point nearest to `x` on a chart `width` wide whose `count` points are spread
 * evenly from 0 to width. Positions outside the chart give the first or last index; -1 when count is 0.
 */
export function scrubIndex(x: number, width: number, count: number): number {
  if (!(count > 0)) return -1;
  if (count === 1 || !(width > 0) || !Number.isFinite(x)) return 0;
  return Math.min(count - 1, Math.max(0, Math.round((x / width) * (count - 1))));
}

/** Lowest and highest of `values` widened to include `min`/`max` when given; a flat series gets a span of 1. */
export function chartRange(values: number[], min?: number, max?: number): { min: number; max: number } {
  const finite = values.filter(Number.isFinite);
  let lo = min ?? (finite.length ? Math.min(...finite) : 0);
  let hi = max ?? (finite.length ? Math.max(...finite) : 1);
  if (hi < lo) [lo, hi] = [hi, lo];
  if (hi === lo) {
    lo -= 0.5;
    hi += 0.5;
  }
  return { min: lo, max: hi };
}
