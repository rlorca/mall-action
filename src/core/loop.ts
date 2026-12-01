// Fixed 60 Hz simulation, decoupled from rendering.

export const STEP_MS = 1000 / 60;
export const MAX_CATCHUP_STEPS = 5;

export interface Stepper {
  /** Feed elapsed wall time, get the number of simulation steps to run. */
  advance(elapsedMs: number): number;
  reset(): void;
}

export function createStepper(maxSteps = MAX_CATCHUP_STEPS): Stepper {
  let acc = 0;
  return {
    advance(elapsedMs) {
      if (!(elapsedMs > 0)) return 0;
      // Absorb vsync jitter so a 60 Hz display runs exactly one step a frame.
      const dt = Math.abs(elapsedMs - STEP_MS) < 0.8 ? STEP_MS : elapsedMs;
      acc += dt;
      let steps = Math.floor(acc / STEP_MS + 1e-6);
      if (steps > maxSteps) {
        // Too far behind (tab hidden, slow machine): drop the backlog.
        steps = maxSteps;
        acc = 0;
      } else {
        acc = Math.max(0, acc - steps * STEP_MS);
      }
      return steps;
    },
    reset() {
      acc = 0;
    },
  };
}
