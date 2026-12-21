import { C } from '../core/palette';
import { makeSprite, type Sprite } from '../core/sprite';
import type { Theme } from '../game/layout';
import { paint, type Paint } from './paint';

export interface ThemeArt {
  /** Pairs of [closed, opened] looks; rooms alternate between them. */
  fixtures: [Sprite, Sprite][];
  counter: Sprite;
  floor: 'check' | 'grid' | 'wood' | 'dots' | 'tile';
  floorColors: readonly [number, number];
  wall: number;
  trim: number;
}
const mk = (c: readonly number[]) => (p: Paint): Sprite => makeSprite(p.rows(), c);
const P = (): Paint => paint(16, 16);
const pair = (c: readonly number[], a: Paint, b: Paint): [Sprite, Sprite] => [mk(c)(a), mk(c)(b)];
/** Shop counter: a lit top, a panelled front, and a till on it. */
const counter = (dark: number, front: number, top: number): Sprite =>
  mk([dark, front, top])(P().r('1', 0, 3, 16, 13).r('3', 0, 3, 16, 5).r('2', 0, 9, 16, 6).r('1', 7, 9, 1, 6).r('1', 15, 9, 1, 6).r('1', 4, 0, 7, 6).r('2', 5, 1, 5, 2).r('3', 5, 4, 5, 1));

const hanger = (p: Paint, x: number): Paint => p.r('1', x + 1, 3, 1, 1).l('1', x, 5, x + 1, 4).l('1', x + 1, 4, x + 3, 5);
const shelf = (p: Paint): Paint => p.r('1', 0, 0, 16, 16).r('2', 1, 1, 14, 6).r('2', 1, 9, 14, 6);

export const THEMES: Record<Theme, ThemeArt> = {
  fashion: {
    floor: 'check', floorColors: [C.lpink, C.skin], wall: C.pink, trim: C.crimson, counter: counter(C.maroon, C.hotpink, C.white),
    fixtures: [
      pair([C.ink, C.azure, C.red], P().r('1', 0, 1, 16, 1).r('1', 0, 1, 1, 15).r('1', 15, 1, 1, 15).r('2', 2, 2, 3, 10).r('3', 5, 2, 3, 11).r('2', 8, 2, 3, 9).r('3', 11, 2, 3, 10).r('1', 5, 3, 1, 8).r('1', 11, 3, 1, 8),
        hanger(hanger(hanger(P().r('1', 0, 1, 16, 1).r('1', 0, 1, 1, 15).r('1', 15, 1, 1, 15), 2), 7), 11).r('2', 2, 12, 6, 3).r('3', 7, 11, 6, 4).r('2', 9, 13, 5, 2)),
      pair([C.wood, C.violet, C.white], P().r('1', 0, 2, 16, 14).r('2', 1, 3, 6, 4).r('3', 9, 3, 6, 4).r('3', 1, 9, 6, 4).r('2', 9, 9, 6, 4).r('1', 1, 5, 6, 1).r('1', 9, 11, 6, 1),
        P().r('1', 0, 2, 16, 14).l('2', 2, 4, 8, 7).l('2', 2, 5, 8, 8).l('3', 13, 4, 7, 11).l('3', 12, 4, 6, 11).r('2', 10, 11, 4, 2)),
    ],
  },
  electronics: {
    floor: 'grid', floorColors: [C.dgrey, C.slate], wall: C.azure, trim: C.navy, counter: counter(C.ink, C.dgrey, C.sky),
    fixtures: [
      pair([C.ink, C.light, C.aqua], P().l('1', 5, 0, 7, 3).l('1', 11, 0, 8, 3).r('1', 0, 3, 16, 13).r('2', 1, 4, 14, 11).r('1', 2, 5, 9, 8).r('3', 3, 6, 7, 6).r('1', 12, 6, 2, 2).r('1', 12, 10, 2, 2),
        P().r('1', 0, 3, 16, 13).r('2', 1, 4, 14, 11).r('1', 2, 5, 11, 9).l('3', 3, 12, 6, 7).l('3', 6, 7, 8, 11).l('3', 8, 11, 12, 6).r('2', 5, 0, 3, 3)),
      pair([C.ink, C.silver, C.red], shelf(P()).r('1', 2, 3, 5, 4).r('3', 3, 4, 1, 1).r('1', 9, 2, 2, 5).r('1', 12, 3, 2, 4).r('1', 2, 10, 7, 5).r('3', 3, 11, 5, 2).r('1', 11, 11, 3, 4),
        shelf(P()).l('1', 2, 6, 6, 3).l('3', 8, 6, 12, 5).r('1', 9, 12, 5, 3).l('3', 2, 14, 7, 12)),
    ],
  },
  toys: {
    floor: 'check', floorColors: [C.lyellow, C.cream], wall: C.red, trim: C.yellow, counter: counter(C.maroon, C.red, C.yellow),
    fixtures: [
      pair([C.navy, C.azure, C.yellow], P().r('1', 0, 3, 16, 13).r('2', 1, 4, 14, 4).r('2', 1, 9, 14, 6).r('3', 7, 6, 2, 5).r('3', 5, 11, 6, 1).r('3', 6, 12, 4, 1).r('3', 5, 13, 2, 1).r('3', 9, 13, 2, 1),
        P().r('1', 0, 0, 16, 4).r('2', 1, 1, 14, 2).r('1', 0, 5, 16, 11).r('2', 1, 10, 14, 5).r('3', 3, 5, 3, 4).r('3', 10, 6, 2, 3).r('3', 6, 12, 4, 1)),
    ],
  },
  food: {
    floor: 'check', floorColors: [C.white, C.salmon], wall: C.yellow, trim: C.orange, counter: counter(C.maroon, C.red, C.cream),
    fixtures: [
      pair([C.maroon, C.orange, C.lyellow], P().d('1', 7.5, 8, 7.3).d('2', 7.5, 7, 6.6).r('3', 3, 5, 5, 4).r('1', 4, 6, 3, 1).r('3', 10, 4, 3, 5).r('1', 11, 2, 1, 2),
        P().d('1', 7.5, 8, 7.3).d('2', 7.5, 7, 6.6).p('3', 4, 5).p('3', 7, 9).p('3', 10, 5).r('1', 9, 8, 4, 2).r('3', 3, 8, 3, 1)),
      pair([C.ink, C.light, C.red], P().r('1', 0, 1, 16, 15).r('2', 1, 2, 14, 5).r('3', 2, 3, 3, 3).r('3', 7, 3, 3, 3).r('3', 11, 3, 3, 3).r('2', 1, 8, 14, 7).r('1', 3, 10, 10, 3).r('3', 4, 11, 8, 1),
        P().r('1', 0, 1, 16, 15).r('2', 1, 2, 14, 5).r('1', 2, 3, 12, 3).r('1', 1, 8, 14, 7).r('2', 1, 13, 14, 2).r('3', 10, 11, 3, 2)),
    ],
  },
  sports: {
    floor: 'wood', floorColors: [C.lorange, C.orange], wall: C.green, trim: C.white, counter: counter(C.dgreen, C.green, C.white),
    fixtures: [
      pair([C.ink, C.white, C.red], P().r('1', 0, 0, 16, 16).r('2', 1, 6, 14, 1).r('2', 1, 14, 14, 1).s(['3...', '333.', '3333', '2222'], 2, 2).s(['3...', '333.', '3333', '2222'], 9, 2).s(['3...', '333.', '3333', '2222'], 2, 10).s(['3...', '333.', '3333', '2222'], 9, 10),
        P().r('1', 0, 0, 16, 16).r('2', 1, 6, 14, 1).r('2', 1, 14, 14, 1).r('3', 3, 10, 6, 4).r('1', 4, 11, 4, 2).s(['.3..', '3333'], 10, 4)),
      pair([C.ink, C.orange, C.light], P().d('2', 4, 4, 3.4).d('2', 11, 4, 3.4).d('2', 7.5, 6, 3.4).r('1', 0, 7, 16, 9).r('3', 1, 8, 14, 1).r('3', 3, 9, 1, 6).r('3', 7, 9, 1, 6).r('3', 11, 9, 1, 6).l('1', 4, 1, 4, 6).l('1', 11, 1, 11, 6),
        P().r('1', 0, 5, 16, 11).r('3', 1, 5, 14, 1).r('3', 3, 9, 1, 6).r('3', 7, 9, 1, 6).r('3', 11, 9, 1, 6).d('2', 12, 12, 2.4)),
    ],
  },
  music: {
    floor: 'dots', floorColors: [C.plum, C.dviolet], wall: C.lviolet, trim: C.plum, counter: counter(C.ink, C.violet, C.orchid),
    fixtures: [
      pair([C.ink, C.yellow, C.aqua], P().r('1', 0, 2, 16, 14).r('2', 1, 3, 14, 1).r('3', 1, 5, 14, 1).r('2', 1, 7, 14, 1).r('3', 2, 9, 5, 5).r('2', 9, 9, 5, 5).d('1', 4, 11, 1).d('1', 11, 11, 1),
        P().r('1', 0, 5, 16, 11).r('2', 1, 14, 14, 1).d('1', 5, 5, 4.5).d('3', 5, 5, 1.2).l('2', 9, 7, 14, 2).l('2', 10, 8, 15, 3).r('3', 9, 11, 4, 3)),
    ],
  },
  gadgets: {
    floor: 'tile', floorColors: [C.silver, C.light], wall: C.teal, trim: C.dteal, counter: counter(C.dteal, C.teal, C.mint),
    fixtures: [
      pair([C.slate, C.white, C.hotpink], P().o('1', 2, 0, 12, 10).r('2', 3, 1, 10, 1).r('2', 3, 2, 1, 6).d('3', 8, 5, 2.4).r('1', 7, 5, 2, 1).r('1', 0, 9, 16, 7).r('2', 1, 10, 14, 2).r('2', 6, 13, 4, 2),
        P().r('1', 0, 9, 16, 7).r('2', 1, 10, 14, 2).r('2', 6, 13, 4, 2).o('1', 9, 2, 6, 7).r('2', 10, 3, 1, 4).p('3', 4, 8).p('3', 6, 7)),
      pair([C.slate, C.lsky, C.blue], P().r('1', 1, 0, 14, 16).r('2', 2, 1, 12, 8).l('3', 4, 7, 7, 3).l('3', 7, 3, 11, 6).r('2', 3, 11, 2, 2).r('3', 6, 11, 2, 2).r('2', 9, 11, 2, 2).r('3', 12, 11, 1, 2),
        P().r('1', 1, 0, 14, 16).r('3', 2, 1, 12, 8).l('1', 4, 1, 10, 9).l('1', 10, 1, 5, 9).r('2', 3, 11, 2, 2).r('2', 11, 13, 2, 2)),
    ],
  },
  novelty: {
    floor: 'dots', floorColors: [C.dviolet, C.violet], wall: C.purpleNight, trim: C.lime, counter: counter(C.purpleNight, C.plum, C.lime),
    fixtures: [
      pair([C.ink, C.lime, C.orchid], shelf(P()).r('1', 1, 1, 14, 6).r('1', 1, 9, 14, 6).r('2', 0, 7, 16, 1).r('2', 0, 15, 16, 1).r('3', 2, 2, 2, 5).r('2', 6, 3, 2, 4).r('3', 10, 2, 3, 3).r('3', 11, 5, 1, 2).r('2', 2, 10, 4, 5).r('3', 3, 11, 2, 2).r('3', 9, 10, 2, 5).r('2', 12, 11, 2, 4),
        P().r('1', 0, 0, 16, 16).r('2', 0, 7, 16, 1).r('2', 0, 15, 16, 1).p('3', 4, 6).p('2', 9, 5).r('3', 10, 13, 4, 2).l('2', 2, 14, 5, 11)),
    ],
  },
  games: {
    floor: 'grid', floorColors: [C.slate, C.dviolet], wall: C.blue, trim: C.yellow, counter: counter(C.ink, C.dgrey, C.lime),
    fixtures: [
      pair([C.ink, C.light, C.lime], P().r('1', 0, 0, 16, 16).r('2', 1, 2, 3, 5).r('3', 5, 2, 3, 5).r('2', 9, 2, 3, 5).r('3', 13, 2, 2, 5).r('3', 1, 10, 3, 5).r('2', 5, 10, 3, 5).r('3', 9, 10, 3, 5).r('2', 13, 10, 2, 5).r('1', 2, 3, 1, 2).r('1', 10, 3, 1, 2).r('1', 6, 11, 1, 2).r('2', 0, 8, 16, 1),
        P().r('1', 0, 0, 16, 16).r('2', 0, 8, 16, 1).r('2', 1, 2, 3, 5).l('3', 8, 6, 12, 4).l('3', 8, 5, 12, 3).r('3', 5, 12, 5, 3).r('2', 12, 10, 3, 5)),
    ],
  },
};
const cloth = [C.maroon, C.hotpink, C.lpink] as const;
const wood = [C.brown, C.lorange, C.lyellow] as const;
const TEDDY = ['3...3', '33333', '31313', '33333', '.333.'];
export const SPECIAL: Record<string, Sprite> = {
  fitting: mk(cloth)(P().r('1', 0, 0, 16, 16).r('3', 1, 0, 14, 1).r('2', 1, 2, 14, 12).r('3', 3, 2, 1, 12).r('3', 7, 2, 1, 12).r('3', 11, 2, 1, 12).r('1', 5, 3, 1, 11).r('1', 9, 3, 1, 11).r('1', 13, 3, 1, 11)),
  fittingOpen: mk(cloth)(P().r('1', 0, 0, 16, 16).r('3', 1, 0, 14, 1).r('2', 1, 2, 3, 12).r('2', 12, 2, 3, 12).r('3', 2, 2, 1, 12).r('3', 13, 2, 1, 12).r('3', 6, 11, 4, 1)),
  toyShelf: mk(wood)(P().r('1', 0, 0, 16, 16).r('2', 0, 7, 16, 1).r('2', 0, 14, 16, 2).r('2', 0, 0, 16, 1).s(TEDDY, 2, 2).s(TEDDY, 9, 2).s(TEDDY, 2, 9).s(TEDDY, 9, 9)),
  toyShelfGap: mk(wood)(P().r('1', 0, 0, 16, 16).r('2', 0, 7, 16, 1).r('2', 0, 14, 16, 2).r('2', 0, 0, 16, 1).s(TEDDY, 9, 2)),
  toyShelfOpen: mk(wood)(P().r('1', 0, 0, 16, 16).r('2', 0, 7, 16, 1).r('2', 0, 14, 16, 2).r('2', 0, 0, 16, 1).s(['33333', '3.3.3'], 5, 12)),
  demoTv: mk([C.ink, C.light, C.dgrey])(P().r('1', 0, 0, 16, 13).r('2', 1, 1, 14, 11).r('1', 2, 2, 12, 8).r('3', 3, 13, 10, 3)),
  pedestal: mk([C.dgrey, C.light, C.white])(P().r('1', 2, 8, 12, 8).r('2', 3, 9, 10, 6).r('3', 2, 8, 12, 2)),
};
