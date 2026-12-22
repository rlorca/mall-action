import { BUTTONS, type Button, type Buttons } from './input';

export const KONAMI: readonly Button[] = [
  'up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a',
];

/**
 * Feed this step's presses into the history. Matching the last N entries means
 * extra leading presses of Up never break the code.
 */
export function pushKonami(history: Button[], pressed: Buttons): boolean {
  for (const b of BUTTONS) {
    if (!pressed[b]) continue;
    history.push(b);
    if (history.length > KONAMI.length) history.shift();
    if (history.length === KONAMI.length && KONAMI.every((k, i) => history[i] === k)) {
      history.length = 0;
      return true;
    }
  }
  return false;
}
