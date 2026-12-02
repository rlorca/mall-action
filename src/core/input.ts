/**
 * Virtual NES pad. Keyboard + gamepad are merged into eight buttons.
 *
 * Mapping rules:
 *  - Letter keys match the PRINTED letter (KeyboardEvent.key), so QWERTZ / AZERTY work.
 *  - Unmapped letters, and all non-letter keys, match by PHYSICAL position (KeyboardEvent.code).
 *  - A key release clears exactly the button its press set (remembered per `code`), so keys never stick.
 *  - Presses are queued; each simulation step consumes at most one queued press per button, so fast
 *    taps are not lost even when several steps run in one frame (or a tap happens between steps).
 */
export const Btn = {
  Up: 1,
  Down: 2,
  Left: 4,
  Right: 8,
  A: 16,
  B: 32,
  Select: 64,
  Start: 128,
} as const;
export type Btn = (typeof Btn)[keyof typeof Btn];

export const ALL_BUTTONS: readonly Btn[] = [Btn.Up, Btn.Down, Btn.Left, Btn.Right, Btn.A, Btn.B, Btn.Select, Btn.Start];

/** Non-pad actions handled by the shell. */
export type MetaAction = 'crt' | 'mute';
export type KeyTarget = Btn | MetaAction;

/** Printed-letter mapping (lower-case). */
export const LETTER_MAP: Readonly<Record<string, KeyTarget>> = {
  w: Btn.Up,
  a: Btn.Left,
  s: Btn.Down,
  d: Btn.Right,
  z: Btn.A,
  j: Btn.A,
  x: Btn.B,
  k: Btn.B,
  c: 'crt',
  m: 'mute',
};

/** Physical-position mapping (KeyboardEvent.code). */
export const CODE_MAP: Readonly<Record<string, KeyTarget>> = {
  ArrowUp: Btn.Up,
  ArrowDown: Btn.Down,
  ArrowLeft: Btn.Left,
  ArrowRight: Btn.Right,
  KeyW: Btn.Up,
  KeyA: Btn.Left,
  KeyS: Btn.Down,
  KeyD: Btn.Right,
  KeyZ: Btn.A,
  KeyJ: Btn.A,
  KeyX: Btn.B,
  KeyK: Btn.B,
  Space: Btn.B,
  ShiftLeft: Btn.Select,
  ShiftRight: Btn.Select,
  Tab: Btn.Select,
  Enter: Btn.Start,
  NumpadEnter: Btn.Start,
  KeyC: 'crt',
  KeyM: 'mute',
};

/** Resolve a keyboard event (key + code) to a target, following the printed-letter-first rule. */
export function mapKey(key: string, code: string): KeyTarget | undefined {
  if (key && key.length === 1) {
    const l = key.toLowerCase();
    if (l >= 'a' && l <= 'z') {
      const t = LETTER_MAP[l];
      if (t !== undefined) return t;
      // Unmapped printed letter: fall back to physical position.
      return CODE_MAP[code];
    }
  }
  return CODE_MAP[code];
}

/** Snapshot of the pad for one simulation step. */
export interface PadFrame {
  held: number;
  pressed: number;
}

export const EMPTY_PAD: PadFrame = { held: 0, pressed: 0 };

export function isHeld(p: PadFrame, b: Btn): boolean {
  return (p.held & b) !== 0;
}
export function isPressed(p: PadFrame, b: Btn): boolean {
  return (p.pressed & b) !== 0;
}

/** Gamepad snapshot -> button mask (standard mapping). */
export function gamepadMask(buttons: readonly { pressed: boolean }[], axes: readonly number[]): number {
  let m = 0;
  const b = (i: number) => !!buttons[i]?.pressed;
  if (b(0)) m |= Btn.A;
  if (b(1)) m |= Btn.B;
  if (b(8)) m |= Btn.Select;
  if (b(9)) m |= Btn.Start;
  if (b(12) || (axes[1] ?? 0) < -0.5) m |= Btn.Up;
  if (b(13) || (axes[1] ?? 0) > 0.5) m |= Btn.Down;
  if (b(14) || (axes[0] ?? 0) < -0.5) m |= Btn.Left;
  if (b(15) || (axes[0] ?? 0) > 0.5) m |= Btn.Right;
  return m;
}

/**
 * Merges sources into per-step PadFrames. Pure (no DOM): the shell feeds it key events and gamepad masks.
 */
export class VirtualPad {
  /** code -> button assigned at keydown */
  private keyOwner = new Map<string, Btn>();
  /** count of keys currently holding each button */
  private keyHeld = new Map<Btn, number>();
  /** queued press counts per button */
  private queue = new Map<Btn, number>();
  private padMask = 0;
  /** buttons whose press was queued but released before being consumed: keep "held" for one step */
  private lingering = 0;
  meta: MetaAction[] = [];

  keyDown(key: string, code: string, repeat = false): boolean {
    const t = mapKey(key, code);
    if (t === undefined) return false;
    if (typeof t === 'string') {
      if (!repeat) this.meta.push(t);
      return true;
    }
    if (this.keyOwner.has(code)) return true; // auto-repeat or duplicate down
    this.keyOwner.set(code, t);
    this.keyHeld.set(t, (this.keyHeld.get(t) ?? 0) + 1);
    this.queue.set(t, (this.queue.get(t) ?? 0) + 1);
    return true;
  }

  keyUp(code: string): boolean {
    const t = this.keyOwner.get(code);
    if (t === undefined) return CODE_MAP[code] !== undefined;
    this.keyOwner.delete(code);
    const n = (this.keyHeld.get(t) ?? 1) - 1;
    if (n <= 0) this.keyHeld.delete(t);
    else this.keyHeld.set(t, n);
    if ((this.queue.get(t) ?? 0) > 0) this.lingering |= t;
    return true;
  }

  /** Release everything (window blur, visibility change). */
  releaseAll(): void {
    this.keyOwner.clear();
    this.keyHeld.clear();
    this.queue.clear();
    this.lingering = 0;
    this.padMask = 0;
  }

  /** Feed the merged gamepad mask once per animation frame; rising edges become queued presses. */
  setGamepad(mask: number): void {
    const rising = mask & ~this.padMask;
    for (const b of ALL_BUTTONS) if (rising & b) this.queue.set(b, (this.queue.get(b) ?? 0) + 1);
    this.padMask = mask;
  }

  /** Produce the pad state for one simulation step, consuming one queued press per button. */
  step(): PadFrame {
    let held = this.padMask;
    for (const [b, n] of this.keyHeld) if (n > 0) held |= b;
    let pressed = 0;
    for (const b of ALL_BUTTONS) {
      const q = this.queue.get(b) ?? 0;
      if (q > 0) {
        pressed |= b;
        held |= b;
        this.queue.set(b, q - 1);
      }
    }
    // a press released before it was consumed still counts as held for its own step only
    this.lingering &= ~pressed;
    for (const b of ALL_BUTTONS) if ((this.lingering & b) && !(this.queue.get(b) ?? 0)) this.lingering &= ~b;
    return { held, pressed };
  }

  takeMeta(): MetaAction[] {
    const m = this.meta;
    this.meta = [];
    return m;
  }

  isAnyHeld(): boolean {
    return this.keyHeld.size > 0 || this.padMask !== 0;
  }
}
