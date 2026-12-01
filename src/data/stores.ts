// Hand-designed store interiors, 16 x 11 cells of one world unit. Row 0 is the
// back wall side; the last row is nearest the camera, with the door in the middle.
//
//   .  floor          #  wall or pillar        C  counter        D  decor
//   1 2  searchable fixtures (the theme's two fixture models)
//   F  fitting room (searchable)    Y  toy shelf (searchable and shootable)
//   V  demo TV        L  listening booth (walkable)
//   g  spy guard start              Security bots are listed separately.
import type { StoreId } from './mall';

export type ThemeId =
  | 'fashion' | 'electronics' | 'toys' | 'food' | 'sports' | 'music' | 'gadgets' | 'novelty' | 'games';

export type Cell = [column: number, row: number];

export interface BotBeat {
  from: Cell;
  to: Cell;
}

export interface CaveDef {
  /** Centre of the clerk and of the pedestal, in world units (x, z). */
  clerk: [number, number];
  pedestal: [number, number];
}

export interface StoreRoomDef {
  theme: ThemeId;
  layout: readonly string[];
  bots: readonly BotBeat[];
  cave?: CaveDef;
}

export const DOOR_COLUMNS = [7, 8] as const;

export const STORE_ROOMS: Partial<Record<StoreId, StoreRoomDef>> = {
  forever: {
    theme: 'fashion',
    layout: [
      'FFF..........222',
      '................',
      '.11..11..11..D..',
      '................',
      '.D..g......g..D.',
      '.11..11..11..11.',
      '................',
      '..2...CCC....2..',
      '................',
      '.1....D..D....1.',
      '................',
    ],
    bots: [],
  },
  radio: {
    theme: 'electronics',
    layout: [
      '1111..22..22.111',
      '................',
      '..111...g..111..',
      '................',
      '................',
      '..222..##..222..',
      '................',
      '..111......111..',
      '................',
      '2...CC....CC...2',
      '................',
    ],
    bots: [{ from: [1, 4], to: [14, 4] }],
  },
  kgb: {
    theme: 'toys',
    layout: [
      'YY..11..11..11YY',
      '................',
      '..YY..DD..DD..YY',
      '...g........g...',
      '.YY..11..11..YY.',
      '................',
      '..11..2222..11..',
      '................',
      '22....D..D....22',
      '................',
      '................',
    ],
    bots: [],
  },
  hotspy: {
    theme: 'food',
    layout: [
      '2222..2222..2222',
      '................',
      '.CCCCCC..CCCCCC.',
      '................',
      '..11....g...11..',
      '..11........11..',
      '......DD.DD.....',
      '.11..........11.',
      '......11..11....',
      '................',
      '................',
    ],
    bots: [],
  },
  footlock: {
    theme: 'sports',
    layout: [
      'D1111111..11111D',
      '1..............1',
      '...2.g....g.2...',
      '1..2..DDDD..2..1',
      '1..............1',
      '.....11..11.....',
      '1..11......11..1',
      '1.....2222.....1',
      '................',
      '1...DD....DD...1',
      '................',
    ],
    bots: [],
  },
  sambaddy: {
    theme: 'music',
    layout: [
      '222.222.2222.#L#',
      '................',
      '.111..111..111..',
      '................',
      '..g.........g...',
      '.111..111..111..',
      '................',
      '.111..CCCC..111.',
      '................',
      '2..............2',
      '................',
    ],
    bots: [],
  },
  crook: {
    theme: 'gadgets',
    layout: [
      '1.1.1.1..1.1.1.1',
      '................',
      '..22....g...22..',
      '................',
      '1...DD....DD...1',
      '................',
      '1.22........22.1',
      '......CCCC......',
      '1..............1',
      '...1........1...',
      '................',
    ],
    bots: [{ from: [2, 5], to: [13, 5] }],
  },
  sharper: {
    theme: 'gadgets',
    layout: [
      '1111...22...1111',
      '................',
      '.D..11....11..D.',
      '....11.g..11....',
      '................',
      '2..#...DD...#..2',
      '...#........#...',
      '...#..1111..#...',
      '2..............2',
      '..11........11..',
      '................',
    ],
    bots: [{ from: [5, 4], to: [10, 4] }],
  },
  spenders: {
    theme: 'novelty',
    layout: [
      '22.22.22.22.22.2',
      '................',
      '..11...##...11..',
      '..11...##...11..',
      '....g......g....',
      '22....1111....22',
      '................',
      '..1D........D1..',
      '......CCCC......',
      '2..............2',
      '................',
    ],
    bots: [],
  },
  gamestonk: {
    theme: 'games',
    layout: [
      'D111..2222..111D',
      '1..............1',
      '1....V....V....1',
      '..g.............',
      '11............11',
      '................',
      '..222......222..',
      '................',
      '.11..CC..CC..11.',
      '................',
      '................',
    ],
    bots: [{ from: [2, 7], to: [13, 7] }],
    cave: { clerk: [8, 2.3], pedestal: [8, 4.5] },
  },
};
