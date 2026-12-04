/** Fraction (0..1) of a hold of `durationMs` that `elapsedMs` covers; a non-positive duration counts as done. */
export function holdProgress(elapsedMs: number, durationMs: number): number {
  if (!(durationMs > 0)) return 1;
  return Math.min(1, Math.max(0, elapsedMs / durationMs));
}

export function holdProgressDone(elapsedMs: number, durationMs: number): boolean {
  return holdProgress(elapsedMs, durationMs) >= 1;
}

/**
 * - `holding`: a finger is down since `since`.
 * - `armed`: a screen reader activated once at `since`; a second activation within the window confirms.
 * - `confirmed`: terminal until `reset`.
 */
export type HoldPhase = 'idle' | 'holding' | 'armed' | 'confirmed';

export interface HoldState {
  phase: HoldPhase;
  /** Time (ms) the current hold or arming started. */
  since: number;
}

export type HoldEvent =
  | { type: 'pressIn'; at: number }
  | { type: 'pressOut'; at: number }
  | { type: 'tick'; at: number }
  | { type: 'activate'; at: number }
  | { type: 'reset' };

export interface HoldOptions {
  durationMs: number;
  /** How long an armed button waits for the second screen reader activation. */
  confirmWindowMs: number;
}

export const HOLD_IDLE: HoldState = { phase: 'idle', since: 0 };

/**
 * Pure state machine behind HoldButton. A hold confirms once it has lasted `durationMs`; releasing
 * earlier cancels. A screen reader activation arms, and a second one within `confirmWindowMs` confirms.
 */
export function holdReducer(state: HoldState, event: HoldEvent, { durationMs, confirmWindowMs }: HoldOptions): HoldState {
  if (event.type === 'reset') return HOLD_IDLE;
  if (state.phase === 'confirmed') return state;
  const confirmed: HoldState = { phase: 'confirmed', since: state.since };

  switch (event.type) {
    case 'pressIn':
      return state.phase === 'holding' ? state : { phase: 'holding', since: event.at };
    case 'pressOut':
      if (state.phase !== 'holding') return state;
      return holdProgressDone(event.at - state.since, durationMs) ? confirmed : HOLD_IDLE;
    case 'tick':
      if (state.phase === 'holding') return holdProgressDone(event.at - state.since, durationMs) ? confirmed : state;
      if (state.phase === 'armed') return event.at - state.since > confirmWindowMs ? HOLD_IDLE : state;
      return state;
    case 'activate':
      if (state.phase === 'armed' && event.at - state.since <= confirmWindowMs) return confirmed;
      if (state.phase === 'holding') return state;
      return { phase: 'armed', since: event.at };
  }
}
