/** Keyboard + gamepad merged into one virtual NES pad. Pure: no DOM types needed. */
export const BUTTONS = ['up', 'down', 'left', 'right', 'a', 'b', 'select', 'start'] as const;
export type Button = (typeof BUTTONS)[number];
export type Buttons = Record<Button, boolean>;
/** What the simulation sees for one step. */
export interface Pad {
  held: Buttons;
  pressed: Buttons;
}
export type KeyAction = Button | 'crt' | 'mute';

export function noButtons(): Buttons {
  return { up: false, down: false, left: false, right: false, a: false, b: false, select: false, start: false };
}

export function emptyPad(): Pad {
  return { held: noButtons(), pressed: noButtons() };
}

/** Letter keys match the printed letter, so QWERTZ and AZERTY work. */
const BY_LETTER: Record<string, KeyAction> = {
  w: 'up', a: 'left', s: 'down', d: 'right',
  z: 'a', j: 'a', x: 'b', k: 'b',
  c: 'crt', m: 'mute',
};

/** Everything else (and unmapped letters) matches by physical position. */
const BY_CODE: Record<string, KeyAction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Space: 'b', ShiftLeft: 'select', ShiftRight: 'select', Tab: 'select',
  Enter: 'start', NumpadEnter: 'start',
  KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right',
  KeyZ: 'a', KeyJ: 'a', KeyX: 'b', KeyK: 'b',
  KeyC: 'crt', KeyM: 'mute',
};

export function mapKey(key: string, code: string): KeyAction | null {
  if (key.length === 1) {
    const letter = key.toLowerCase();
    if (letter >= 'a' && letter <= 'z') {
      const hit = BY_LETTER[letter];
      if (hit) return hit;
    }
  }
  return BY_CODE[code] ?? null;
}

export interface GamepadLike {
  buttons: ReadonlyArray<{ pressed: boolean; value: number }>;
  axes: ReadonlyArray<number>;
}

const DEAD_ZONE = 0.5;

export function mapGamepad(gp: GamepadLike): Button[] {
  const down = (i: number) => !!gp.buttons[i] && (gp.buttons[i]!.pressed || gp.buttons[i]!.value > 0.5);
  const x = gp.axes[0] ?? 0;
  const y = gp.axes[1] ?? 0;
  const out: Button[] = [];
  if (down(12) || y < -DEAD_ZONE) out.push('up');
  if (down(13) || y > DEAD_ZONE) out.push('down');
  if (down(14) || x < -DEAD_ZONE) out.push('left');
  if (down(15) || x > DEAD_ZONE) out.push('right');
  if (down(0)) out.push('a');
  if (down(1)) out.push('b');
  if (down(8)) out.push('select');
  if (down(9)) out.push('start');
  return out;
}

/** Longest backlog of un-simulated presses/releases kept per button. */
const MAX_QUEUE = 8;

/**
 * Tracks which physical sources hold each button, and queues every change so a tap
 * that starts and ends between two simulation steps is still seen.
 */
export class InputState {
  private sources: Record<Button, Set<string>>;
  private queue: Record<Button, boolean[]>;
  private seen: Buttons = noButtons();
  /** Physical key code -> the button it pressed, so release always clears the same one. */
  private keys = new Map<string, Button>();

  constructor() {
    this.sources = {} as Record<Button, Set<string>>;
    this.queue = {} as Record<Button, boolean[]>;
    for (const b of BUTTONS) {
      this.sources[b] = new Set();
      this.queue[b] = [];
    }
  }

  private press(button: Button, source: string): void {
    const set = this.sources[button];
    const was = set.size > 0;
    set.add(source);
    if (!was) this.enqueue(button, true);
  }

  private release(button: Button, source: string): void {
    const set = this.sources[button];
    if (!set.delete(source)) return;
    if (set.size === 0) this.enqueue(button, false);
  }

  private enqueue(button: Button, value: boolean): void {
    const q = this.queue[button];
    q.push(value);
    // Drop whole tap pairs when someone mashes faster than we can simulate.
    while (q.length > MAX_QUEUE) q.splice(0, 2);
  }

  /** Returns the action for UI toggles (crt/mute) or the button pressed. */
  keyDown(key: string, code: string): KeyAction | null {
    const id = code || key;
    if (this.keys.has(id)) return null; // auto-repeat
    const action = mapKey(key, code);
    if (!action || action === 'crt' || action === 'mute') return action;
    this.keys.set(id, action);
    this.press(action, 'key:' + id);
    return action;
  }

  keyUp(key: string, code: string): void {
    const id = code || key;
    const button = this.keys.get(id);
    if (!button) return;
    this.keys.delete(id);
    this.release(button, 'key:' + id);
  }

  setGamepad(index: number, buttons: readonly Button[]): void {
    const source = 'pad:' + index;
    for (const b of BUTTONS) {
      if (buttons.includes(b)) this.press(b, source);
      else this.release(b, source);
    }
  }

  removeGamepad(index: number): void {
    this.setGamepad(index, []);
  }

  releaseAll(): void {
    this.keys.clear();
    for (const b of BUTTONS) {
      if (this.sources[b].size > 0) {
        this.sources[b].clear();
        this.enqueue(b, false);
      }
    }
  }

  /** The pad for the next simulation step: at most one change per button. */
  step(): Pad {
    const pressed = noButtons();
    for (const b of BUTTONS) {
      const q = this.queue[b];
      if (q.length === 0) continue;
      const value = q.shift()!;
      pressed[b] = value && !this.seen[b];
      this.seen[b] = value;
    }
    return { held: { ...this.seen }, pressed };
  }
}
