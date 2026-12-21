export const STEP_MS = 1000 / 60;

/** Fixed 60 Hz stepper. Rendering calls advance() whenever it likes. */
export class FixedLoop {
  private last = -1;
  private acc = 0;
  constructor(private readonly maxSteps = 5) {}

  /** Runs as many steps as real time asks for; drops the backlog beyond maxSteps. */
  advance(nowMs: number, step: () => void): number {
    if (this.last < 0) {
      this.last = nowMs;
      return 0;
    }
    const dt = nowMs - this.last;
    this.last = nowMs;
    if (!(dt > 0)) return 0;
    this.acc += dt;
    let n = 0;
    // The epsilon keeps a 60 Hz display from alternating 0 and 2 steps on timer jitter.
    while (this.acc >= STEP_MS - 0.5 && n < this.maxSteps) {
      step();
      this.acc -= STEP_MS;
      n++;
    }
    if (n === this.maxSteps && this.acc > STEP_MS) this.acc = 0;
    return n;
  }
  reset(): void {
    this.last = -1;
    this.acc = 0;
  }
}
