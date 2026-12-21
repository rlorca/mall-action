import type { Sprite } from '../core/sprite';
import { SPECIAL, THEMES } from './fixtures';
import { MALL_PEOPLE, STORE_PEOPLE } from './people';
import { DISPLAY, ITEMS, PROPS } from './props';

const fixtures: Record<string, Sprite[]> = {};
for (const [name, t] of Object.entries(THEMES)) {
  t.fixtures.forEach(([a, b], i) => (fixtures[`${name}Fixture${i ? 'B' : 'A'}`] = [a, b]));
  fixtures[name + 'Counter'] = [t.counter];
}
for (const [name, s] of Object.entries(SPECIAL)) fixtures[name] = [s];

/** Every sprite in the game by group: the gallery shows them, the tests check them. */
export const GROUPS: Record<string, Record<string, Sprite[]>> = {
  'MALL PEOPLE 16X24': MALL_PEOPLE,
  'STORE PEOPLE 16X16': STORE_PEOPLE,
  ITEMS,
  PROPS,
  'WINDOW DISPLAYS': DISPLAY,
  FIXTURES: fixtures,
};
export const SPRITES: Record<string, Sprite[]> = Object.assign({}, ...Object.values(GROUPS)) as Record<string, Sprite[]>;
/** A frame of a named sprite; frames wrap, so callers can pass a running counter. */
export function spr(name: string, frame = 0): Sprite {
  const f = SPRITES[name];
  if (!f) throw new Error('no such sprite: ' + name);
  return f[((Math.floor(frame) % f.length) + f.length) % f.length]!;
}
