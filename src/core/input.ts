// The virtual NES pad. Hardware events are queued in order and consumed by the
// simulation, so quick taps between two steps are never lost.

export const BUTTONS = ['up', 'down', 'left', 'right', 'a', 'b', 'select', 'start'] as const;
export type Button = (typeof BUTTONS)[number];
export type ButtonSet = Record<Button, boolean>;

export interface Pad {
  held: ButtonSet;
  /** True only on the step where the button went down. */
  pressed: ButtonSet;
}

export const noButtons = (): ButtonSet => ({
  up: false, down: false, left: false, right: false, a: false, b: false, select: false, start: false,
});

export const emptyPad = (): Pad => ({ held: noButtons(), pressed: noButtons() });

/** Build a pad from lists of buttons (tests and the debug stepper). */
export function makePad(held: readonly Button[], previous?: Pad): Pad {
  const pad = emptyPad();
  for (const b of held) {
    pad.held[b] = true;
    pad.pressed[b] = !previous?.held[b];
  }
  return pad;
}

export const anyPressed = (pad: Pad): boolean => BUTTONS.some((b) => pad.pressed[b]);

interface Transition {
  button: Button;
  down: boolean;
}

const BACKLOG_LIMIT = 24;

export class InputQueue {
  /** Which button each physical source (key code, gamepad control) is holding. */
  private sources = new Map<string, Button>();
  private counts: Record<Button, number> = {
    up: 0, down: 0, left: 0, right: 0, a: 0, b: 0, select: 0, start: 0,
  };
  private queue: Transition[] = [];
  private current = noButtons();

  press(source: string, button: Button): void {
    // Auto-repeat, or a source already holding something: ignore.
    if (this.sources.has(source)) return;
    this.sources.set(source, button);
    if (this.counts[button]++ === 0) this.queue.push({ button, down: true });
  }

  /** Release whatever this exact source pressed, even if its meaning changed. */
  release(source: string): void {
    const button = this.sources.get(source);
    if (button === undefined) return;
    this.sources.delete(source);
    if (--this.counts[button] === 0) this.queue.push({ button, down: false });
  }

  has(source: string): boolean {
    return this.sources.has(source);
  }

  releaseAll(): void {
    for (const source of [...this.sources.keys()]) this.release(source);
  }

  /** Drop all pending and held input (used when the window loses focus). */
  clear(): void {
    this.sources.clear();
    this.queue = [];
    this.current = noButtons();
    for (const b of BUTTONS) this.counts[b] = 0;
  }

  /**
   * Consume transitions for one simulation step: at most one new press per step
   * (preserving order) and never both edges of the same button at once.
   */
  step(): Pad {
    const pressed = noButtons();
    const changed = new Set<Button>();
    let newPress = false;
    while (this.queue.length) {
      const t = this.queue[0];
      if (changed.has(t.button)) break;
      if (t.down && newPress && this.queue.length < BACKLOG_LIMIT) break;
      this.queue.shift();
      changed.add(t.button);
      if (t.down) {
        newPress = true;
        if (!this.current[t.button]) pressed[t.button] = true;
      }
      this.current[t.button] = t.down;
    }
    return { held: { ...this.current }, pressed };
  }
}
