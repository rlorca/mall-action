import type { Button } from './input';

export type KeyAction = Button | 'crt' | 'mute';

/** Letters are matched by what is printed on the key (QWERTZ, AZERTY...). */
const LETTERS: Record<string, KeyAction> = {
  w: 'up', a: 'left', s: 'down', d: 'right',
  z: 'a', j: 'a', x: 'b', k: 'b',
  c: 'crt', m: 'mute',
};

/** Everything else, and unmapped letters, match by physical position. */
const CODES: Record<string, KeyAction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right',
  KeyZ: 'a', KeyJ: 'a', KeyX: 'b', KeyK: 'b', Space: 'b',
  ShiftLeft: 'select', ShiftRight: 'select', Tab: 'select',
  Enter: 'start', NumpadEnter: 'start',
  KeyC: 'crt', KeyM: 'mute',
};

export function mapKey(key: string, code: string): KeyAction | null {
  if (/^[a-z]$/i.test(key)) {
    const byLetter = LETTERS[key.toLowerCase()];
    if (byLetter) return byLetter;
  }
  return CODES[code] ?? null;
}

export interface GamepadLike {
  buttons: ReadonlyArray<{ pressed: boolean }>;
  axes: ReadonlyArray<number>;
}

const PAD_BUTTONS: ReadonlyArray<[number, Button]> = [
  [0, 'a'], [1, 'b'], [8, 'select'], [9, 'start'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
];

export const STICK_THRESHOLD = 0.5;

/** The virtual buttons a standard-mapping gamepad is holding. */
export function gamepadButtons(gp: GamepadLike): Set<Button> {
  const out = new Set<Button>();
  for (const [i, button] of PAD_BUTTONS) if (gp.buttons[i]?.pressed) out.add(button);
  const x = gp.axes[0] ?? 0;
  const y = gp.axes[1] ?? 0;
  if (x <= -STICK_THRESHOLD) out.add('left');
  if (x >= STICK_THRESHOLD) out.add('right');
  if (y <= -STICK_THRESHOLD) out.add('up');
  if (y >= STICK_THRESHOLD) out.add('down');
  return out;
}
