/** Fixed 60 Hz simulation: turns elapsed wall-clock time into a number of steps. */
export const STEP_MS = 1000 / 60;
/** If the browser falls behind, never run more than this many steps in one frame. */
export const MAX_CATCH_UP = 5;
/** Frame times this close to one step are treated as exactly one step (vsync jitter). */
const SNAP_MS = 0.5;

export interface FixedStep {
  acc: number;
}

export function createFixedStep(): FixedStep {
  return { acc: 0 };
}

export function advance(s: FixedStep, elapsedMs: number): number {
  if (!(elapsedMs > 0)) return 0;
  s.acc += Math.abs(elapsedMs - STEP_MS) < SNAP_MS ? STEP_MS : elapsedMs;
  let steps = Math.floor(s.acc / STEP_MS + 1e-6);
  if (steps > MAX_CATCH_UP) {
    // Drop the backlog instead of spiralling.
    s.acc = 0;
    return MAX_CATCH_UP;
  }
  s.acc = Math.max(0, s.acc - steps * STEP_MS);
  return steps;
}
