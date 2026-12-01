import type { Button } from './input';

export const KONAMI: readonly Button[] = [
  'up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a',
];

/**
 * Record a press and report whether the last presses complete the code. Matching
 * on the tail means extra leading Ups (or any earlier noise) do not matter.
 */
export function pushKonami(history: Button[], button: Button): boolean {
  history.push(button);
  while (history.length > KONAMI.length) history.shift();
  return history.length === KONAMI.length && KONAMI.every((k, i) => history[i] === k);
}
