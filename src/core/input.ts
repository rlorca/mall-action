/** Virtual NES pad: bit flags, plus the mapping from keyboards and gamepads. */
export const BTN = { UP: 1, DOWN: 2, LEFT: 4, RIGHT: 8, A: 16, B: 32, SELECT: 64, START: 128 } as const;
export const ALL_BUTTONS = [1, 2, 4, 8, 16, 32, 64, 128] as const;
export type ButtonName = keyof typeof BTN;
export type Toggle = 'crt' | 'mute';

export interface Pad {
  /** Buttons down during this step. */
  held: number;
  /** Buttons that went down on this step. */
  pressed: number;
}
export const NO_PAD: Pad = { held: 0, pressed: 0 };

type Action = number | Toggle;

const LETTERS: Record<string, Action> = {
  w: BTN.UP, a: BTN.LEFT, s: BTN.DOWN, d: BTN.RIGHT,
  z: BTN.A, j: BTN.A, x: BTN.B, k: BTN.B, c: 'crt', m: 'mute',
};
const CODES: Record<string, Action> = {
  ArrowUp: BTN.UP, ArrowDown: BTN.DOWN, ArrowLeft: BTN.LEFT, ArrowRight: BTN.RIGHT,
  Space: BTN.B, ShiftLeft: BTN.SELECT, ShiftRight: BTN.SELECT, Tab: BTN.SELECT,
  Enter: BTN.START, NumpadEnter: BTN.START,
};

/**
 * Printed letter first (QWERTZ and AZERTY work as labelled). A letter that means nothing to us, such as
 * Cyrillic or the AZERTY Q, falls back to the physical key. Everything else is matched by position.
 */
export function mapKey(code: string, key: string): Action | undefined {
  const byCode = CODES[code];
  if (byCode !== undefined) return byCode;
  if (key.length === 1) {
    const byLetter = LETTERS[key.toLowerCase()];
    if (byLetter !== undefined) return byLetter;
  }
  const m = /^Key([A-Z])$/.exec(code);
  return m ? LETTERS[m[1]!.toLowerCase()] : undefined;
}

export class VirtualPad {
  /** Physical key -> what it was mapped to when it went down, so its release always clears that. */
  private down = new Map<string, number>();
  private gamepad = 0;
  /** What the outside world currently holds. */
  private raw = 0;
  /** Button edges the simulation has not seen yet, per button. */
  private queue = new Map<number, boolean[]>();
  private sim = 0;
  toggles: Toggle[] = [];

  /** Returns true when the key belongs to the game (the caller should preventDefault). */
  keyDown(code: string, key: string, repeat = false): boolean {
    const id = code || key;
    const action = mapKey(code, key);
    if (action === undefined) return false;
    if (repeat || this.down.has(id)) return true;
    if (typeof action === 'string') this.toggles.push(action);
    else {
      this.down.set(id, action);
      this.sync();
    }
    return true;
  }
  keyUp(code: string, key: string): boolean {
    const id = code || key;
    if (!this.down.delete(id)) return mapKey(code, key) !== undefined;
    this.sync();
    return true;
  }
  /** Lost focus: nothing can be trusted to still be held. */
  releaseAll(): void {
    this.down.clear();
    this.gamepad = 0;
    this.sync();
  }
  setGamepad(mask: number): void {
    if (mask === this.gamepad) return;
    this.gamepad = mask;
    this.sync();
  }

  private sync(): void {
    let now = this.gamepad;
    for (const b of this.down.values()) now |= b;
    const diff = now ^ this.raw;
    this.raw = now;
    for (const b of ALL_BUTTONS) {
      if (!(diff & b)) continue;
      const q = this.queue.get(b) ?? [];
      q.push((now & b) !== 0);
      // Never lag far behind a masher: drop whole press/release pairs, the final state stays right.
      if (q.length > 8) q.splice(0, 2);
      this.queue.set(b, q);
    }
  }

  /** One simulation step: at most one edge per button, so taps faster than a frame still register. */
  step(): Pad {
    const before = this.sim;
    for (const [b, q] of this.queue) {
      const edge = q.shift();
      if (edge === undefined) continue;
      this.sim = edge ? this.sim | b : this.sim & ~b;
    }
    return { held: this.sim, pressed: this.sim & ~before };
  }
}

export interface GamepadLike {
  buttons: readonly { pressed: boolean }[];
  axes: readonly number[];
}
export function gamepadMask(pads: Iterable<GamepadLike | null>): number {
  let m = 0;
  for (const p of pads) {
    if (!p) continue;
    const on = (i: number): boolean => p.buttons[i]?.pressed ?? false;
    const ax = p.axes[0] ?? 0;
    const ay = p.axes[1] ?? 0;
    if (on(12) || ay < -0.5) m |= BTN.UP;
    if (on(13) || ay > 0.5) m |= BTN.DOWN;
    if (on(14) || ax < -0.5) m |= BTN.LEFT;
    if (on(15) || ax > 0.5) m |= BTN.RIGHT;
    if (on(0)) m |= BTN.A;
    if (on(1)) m |= BTN.B;
    if (on(8)) m |= BTN.SELECT;
    if (on(9)) m |= BTN.START;
  }
  return m;
}
