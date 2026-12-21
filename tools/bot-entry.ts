/** Browser side of the playtest: the autopilot presses real (synthetic) keys against the running game, in real time. */
import { BTN } from '../src/core/input';
import type { Game } from '../src/game/game';
import { Autopilot } from './autopilot';

const KEYS: readonly [number, string, string][] = [
  [BTN.UP, 'ArrowUp', 'ArrowUp'], [BTN.DOWN, 'ArrowDown', 'ArrowDown'], [BTN.LEFT, 'ArrowLeft', 'ArrowLeft'], [BTN.RIGHT, 'ArrowRight', 'ArrowRight'],
  [BTN.A, 'KeyZ', 'z'], [BTN.B, 'KeyX', 'x'], [BTN.START, 'Enter', 'Enter'], [BTN.SELECT, 'ShiftLeft', 'Shift'],
];
export function attach(game: Game): () => void {
  const bot = new Autopilot(game);
  let held = 0;
  let on = true;
  const send = (mask: number): void => {
    for (const [b, code, key] of KEYS) if ((mask ^ held) & b) window.dispatchEvent(new KeyboardEvent(mask & b ? 'keydown' : 'keyup', { code, key, bubbles: true, cancelable: true }));
    held = mask;
  };
  const tick = (): void => {
    send(on ? bot.next().held : 0);
    if (on) requestAnimationFrame(tick);
  };
  tick();
  return () => {
    on = false;
    send(0);
  };
}
Object.assign(window, { attachBot: attach });
