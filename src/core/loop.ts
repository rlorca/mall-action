/** Fixed 60 Hz simulation step with decoupled rendering and capped catch-up. */
export const STEP_MS = 1000 / 60;
export const MAX_CATCHUP_STEPS = 5;

export class FixedStep {
  private acc = 0;
  private last: number | null = null;
  totalSteps = 0;

  /**
   * Advance by wall-clock time `now` (ms). Calls `step` zero or more times (at most MAX_CATCHUP_STEPS);
   * if the browser fell further behind, the excess time is dropped. Returns the number of steps run.
   */
  advance(now: number, step: () => void): number {
    if (this.last === null) {
      this.last = now;
      return 0;
    }
    let dt = now - this.last;
    this.last = now;
    if (dt < 0) dt = 0;
    this.acc += dt;
    let n = 0;
    while (this.acc >= STEP_MS && n < MAX_CATCHUP_STEPS) {
      step();
      this.acc -= STEP_MS;
      n++;
    }
    if (n === MAX_CATCHUP_STEPS && this.acc >= STEP_MS) this.acc = 0; // drop backlog
    this.totalSteps += n;
    return n;
  }

  reset(): void {
    this.acc = 0;
    this.last = null;
  }
}
