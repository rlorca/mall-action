// Keyboard and gamepads, merged into the virtual pad's input queue.
import { BUTTONS, InputQueue } from '../core/input';
import { gamepadButtons, mapKey } from '../core/keymap';

export interface ControlHooks {
  /** Any key or button: unlocks audio and skips the splash. */
  activity(): void;
  toggle(which: 'crt' | 'mute'): void;
}

export function attachKeyboard(target: Window, queue: InputQueue, hooks: ControlHooks): void {
  target.addEventListener('keydown', (e) => {
    // Leave browser shortcuts alone.
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    hooks.activity();
    const action = mapKey(e.key, e.code);
    if (!action) return;
    e.preventDefault();
    if (e.repeat) return;
    // The physical key is the identity, so its release always matches.
    const source = `key:${e.code || e.key}`;
    if (action === 'crt' || action === 'mute') hooks.toggle(action);
    else queue.press(source, action);
  });
  target.addEventListener('keyup', (e) => {
    queue.release(`key:${e.code || e.key}`);
    // macOS swallows key releases while Command is held.
    if (e.key === 'Meta') queue.releaseAll();
    if (mapKey(e.key, e.code)) e.preventDefault();
  });
  const drop = (): void => queue.releaseAll();
  target.addEventListener('blur', drop);
  target.document.addEventListener('visibilitychange', () => {
    if (target.document.hidden) drop();
  });
  target.addEventListener('contextmenu', drop);
  target.addEventListener('pointerdown', () => hooks.activity());
}

/** Poll every connected pad; disconnecting one releases its buttons. */
export function pollGamepads(queue: InputQueue, hooks: ControlHooks, pads: ReadonlyArray<Gamepad | null>): void {
  const held = new Set<string>();
  for (const pad of pads) {
    if (!pad || !pad.connected) continue;
    for (const b of gamepadButtons(pad)) held.add(b);
  }
  for (const b of BUTTONS) {
    const source = `pad:${b}`;
    if (held.has(b) && !queue.has(source)) {
      hooks.activity();
      queue.press(source, b);
    } else if (!held.has(b) && queue.has(source)) {
      queue.release(source);
    }
  }
}

export function readGamepads(): Array<Gamepad | null> {
  try {
    return navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
  } catch {
    return [];
  }
}
