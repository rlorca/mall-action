import { C } from '../core/palette';
import { makeSprite, translate, type Sprite } from '../core/sprite';

/*
 * Characters are typed with letters and translated to three colours per character:
 *   H hair or hat   R hat band   S skin   E eyes   G gun or glasses   C coat   K crease   B belt   W shirt   L legs   F shoes
 */
const blank = (n: number): string[] => new Array<string>(n).fill('................');

const HEAD: Record<string, string[]> = {
  agent: [
    '................', '.....HHHHHH.....', '....HHHHHHHH....', '....HHHHHHHHH...', '....HHHSSSSH....', '....HHSSESS.....', '....HSSSSSSS....',
    '.....SSSSSS.....', '......SSSS......',
  ],
  spy: [
    '......HHHH......', '.....HHHHHH.....', '.....RRRRRR.....', '...HHHHHHHHHH...', '.....SSSSSS.....', '.....SSGGGG.....', '.....SSSSSSS....',
    '.....SSSSSS.....', '......SSSS......',
  ],
  cop: [
    '.....HHHHHH.....', '....HHHHHHHH....', '....HRHHHHHH....', '....HRHHHHHH....', '....HHHHHHHHH...', '.....SSGGGG.....', '.....SSSSSSS....',
    '.....SSSSSS.....', '......SSSS......',
  ],
  walker: [
    '................', '.....HHHHHH.....', '....HHHHHHHH....', '....CCCCCCCC....', '....HHSSSSS.....', '....HSSSESS.....', '....HSSSSSSS....',
    '.....SSSSSS.....', '......SSSS......',
  ],
  janitor: [
    '................', '.....CCCCCC.....', '....CCCCCCCC....', '....CCCCCCCCCC..', '....WWSSSS......', '....WSSESS......', '....SSSSSSS.....',
    '.....WWWWS......', '......SSSS......',
  ],
};
const TORSO: Record<string, string[]> = {
  stand: [
    '.....CCWWCC.....', '....CCCCWCCC....', '...CCCCCCCCC....', '...CCCKCCCCCC...', '...CCCKCCCKCC...', '...CCCKCCCKCC...', '...CCCKBBBBCC...',
    '...CCCKCCCCC....', '....SSCCCCCC....', '....CCCCCCCC....',
  ],
  swing: [
    '.....CCWWCC.....', '....CCCCWCCC....', '...CCCCCCCCC....', '...CCCKCCCCCC...', '...CCCCKCCCCC...', '...CCCCCKKCCC...', '...CCBBBBCKSS...',
    '...CCCCCCCCSS...', '....CCCCCCCC....', '....CCCCCCCC....',
  ],
  back: [
    '.....CCWWCC.....', '....CCCCWCCC....', '...CCCCCCCCC....', '..CCCCKCCCCC....', '..CCCKCCCCCC....', '..CCKCCCCCCC....', '.SSKCCBBBBCC....',
    '.SS.CCCCCCCC....', '....CCCCCCCC....', '....CCCCCCCC....',
  ],
  shoot: [
    '.....CCWWCCCCSGG', '....CCCCCCCCCSSG', '...CCCCCCKKKK...', '...CCCCCCCCC....', '...CCCKCCCCC....', '...CCCKCCCCC....', '...CCCKBBBBB....',
    '...CCCCCCCCC....', '....CCCCCCCC....', '....CCCCCCCC....',
  ],
};
const LEGS: Record<string, string[]> = {
  stand: ['....CCCCCCCC....', '....LLL.LLL.....', '....LLL.LLL.....', '....LLL.LLL.....', '....FFFF.FFFF...'],
  strideA: ['...CCCCCCCCCC...', '...LLLL..LLLL...', '..LLLL....LLL...', '.FFLL......LLL..', '.FF........FFFF.'],
  pass: ['....CCCCCCCC....', '.....LLLLLL.....', '.....LLLLL......', '......LLLL......', '......FFFFF.....'],
  jump: ['...CCCCCCCCCC...', '..LLLLL.LLLLL...', '..LLL....LLLL...', '..FF......FFF...', '................'],
};
const DUCK = ['...CCCCCCCCCC...', '..CCCCCCKCCCSS..', '..CCCKCCKCCCC...', '..CCLLLLLLLCC...', '..FFFF..FFFFF...'];
const DUCK_SHOOT = ['...CCCCCCCCCCSGG', '..CCCCCCCCCCCSSG', '..CCCKCCKKCC....', '..CCLLLLLLLCC...', '..FFFF..FFFFF...'];
const KICK = [
  ...blank(4), '...HHHHH........', '..HHHHHHH.......', '..HHHHHHHH......', '..HHHSSSS.......', '..HHSSESS.......', '..HSSSSSSS......',
  '...SSSSSS.......', '..CCCSSC........', '.CCCCCCCC.......', 'SSCCCCCCCCC.....', 'SCCCKCCCCCCC....', '..CCCBBCCCLLLLFF', '..CCCCBBCCLLLLFF',
  '...CCCCCCCLLL.F.', '...CCCCLLL......', '....LLLLL.......', '...LLLL.........', '...FFF..........', ...blank(2),
];
const BACK = [
  '................', '.....HHHHHH.....', '....HHHHHHHH....', '....HHHHHHHH....', '....HHHHHHHH....', '....HHHHHHHH....', '....HHHHHHHH....',
  '.....HHHHHH.....', '......SSSS......', '....CCCCCCCC....', '...CCCCCCCCCC...', '..CCCCCKKCCCCC..', '..CCKCCKKCCKCC..', '..CCKCCKKCCKCC..',
  '..CCKCCKKCCKCC..', '..CCKBBBBBBKCC..', '..SSKCCKKCCKSS..', '....CCCKKCCC....', '....CCCKKCCC....', '....CCCKKCCC....', '....LLL..LLL....',
  '....LLL..LLL....', '....LLL..LLL....', '....FFF..FFF....',
];
const HANG = [
  '....SS....SS....', '....CC....CC....', '....CCHHHHCC....', '....CHHHHHHC....', '....CHHHHHHC....', '....CHHSSSSC....', '....CHSSESSC....',
  '....CHSSSSSSC...', '....CCSSSSSC....', '....CCCSSCCC....', '....CCCCCCCC....', '.....CCCCCCC....', '.....CCKCCCC....', '.....CCKCCCC....',
  '.....CBBBBBB....', '.....CCCCCCC....', '....CCCCCCCC....', '....CCCCCCC.....', '....LLL.LLL.....', '...LLL.LLL......', '...LLL.LLL......',
  '..LLL.LLL.......', '..FFF.FFF.......', '................',
];
const SELFIE = [
  ...HEAD.agent!.slice(0, 4), '....HHHSSSSH.GG.', '....HHSSESS..GG.', '....HSSSSSSS.GG.', '.....SSSSSS..SS.', '......SSSS..CCC.', '.....CCWWCCCCC..',
  '....CCCCWCCCC...', ...TORSO.stand!.slice(2), ...LEGS.stand!,
];
const HIT = [
  '................', '...HHHHH........', '..HHHHHHH.......', '..HHHHHHHH......', '..HHHSSSS.......', '..HHSSKSS..SS...', '..HSSSSSSCCCS...',
  '...SSSSSCCCC....', '....SSSCCCC.....', '.SSCCCCCCC......', '.SCCCCCCCC......', '...CCCCCCC......', '....CCKCCCC.....', '....CCKCCCC.....',
  '....CBBBBBC.....', '.....CCCCCCC....', '.....CCCCCCCC...', '......CCCCCCC...', '......LLLLLLL...', '.....LLL..LLLL..', '....LLL....LLL..',
  '....LL......FFF.', '...FFF.......FF.', '................',
];
const LYING = [
  ...blank(18), '.........CC.....', '.HHH...CCCCCC...', 'HHHSSCCCCCCCCLL.', 'HHSSSCCBCCCCLLLF', 'HSESSCCBCCCLLLFF', '.SSSCCCBCCCCLLFF',
];
const FLAT = [...blank(20), '..HHHHHHHHHH....', '.SSCCCKCCCKCCFF.', 'SSCCCCKCCCKCCCFF', 'CCCCCCCCCCCCCCCC'];
const SEGWAY = [
  '....CCCCCCC.....', '...CCCCKCCCCSS..', '...CCCCCCCCCSK..', '...CCCCCCCC..K..', '....CCCCCC...K..', '....BBBBBB...K..', '....LLLLLL...K..',
  '....LLL.LL...K..', '...FFFF.FFF..K..', '..KKKKKKKKKKKKK.', '..KKKKKKKKKKKK..', '....KKKKK.......', '...KKSSSKK......', '...KKSSSKK......',
  '....KKKKK.......',
];

const body = (who: string, torso: string, legs: string): string[] => [...HEAD[who]!, ...TORSO[torso]!, ...LEGS[legs]!];
type Map3 = Record<string, string>;
const AGENT: Map3 = { H: '1', E: '1', G: '1', K: '1', B: '1', L: '1', F: '1', C: '2', S: '3', W: '3' };
const SPY: Map3 = { H: '1', E: '1', G: '1', C: '1', L: '1', F: '1', S: '2', R: '3', K: '3', B: '3', W: '3' };
const COP: Map3 = { H: '1', C: '1', L: '1', S: '2', R: '2', G: '3', K: '3', B: '3', F: '3', W: '2', E: '3' };
const WALKER: Map3 = { H: '1', F: '1', B: '1', K: '1', W: '1', S: '2', E: '3', C: '3', L: '3' };
const JANITOR: Map3 = { C: '1', L: '1', E: '1', F: '1', S: '2', W: '3', K: '3', B: '3', H: '3' };
export const AGENT_COLORS = [C.black, C.red, C.skin] as const;
export const SPY_COLORS = [C.black, C.skin, C.light] as const;
const make = (map: Map3, colors: readonly number[]) => (rows: string[]): Sprite => makeSprite(translate(rows, map), colors);

function mallSet(who: 'agent' | 'spy', map: Map3, colors: readonly number[]): Record<string, Sprite[]> {
  const m = make(map, colors);
  const head = HEAD[who]!;
  const swap = (rows: string[]): string[] => (who === 'spy' ? rows.map((r) => r.replace(/HHSS/g, 'SSSS')) : rows);
  return {
    [who + 'Stand']: [m(body(who, 'stand', 'stand'))],
    [who + 'Walk']: [m(body(who, 'swing', 'strideA')), m(body(who, 'stand', 'pass')), m(body(who, 'back', 'strideA')), m(body(who, 'stand', 'pass'))],
    [who + 'Shoot']: [m(body(who, 'shoot', 'stand'))],
    [who + 'WalkShoot']: [m(body(who, 'shoot', 'strideA')), m(body(who, 'shoot', 'pass'))],
    [who + 'Jump']: [m(body(who, 'swing', 'jump'))],
    [who + 'Duck']: [m([...blank(10), ...head, ...DUCK])],
    [who + 'DuckShoot']: [m([...blank(10), ...head, ...DUCK_SHOOT])],
    [who + 'Die']: [m(swap(HIT)), m(swap(LYING))],
    [who + 'Flat']: [m(FLAT)],
  };
}
const agent = make(AGENT, AGENT_COLORS);
const walker = (suit: number) => make(WALKER, [C.white, C.skin, suit]);
const jan = make(JANITOR, [C.azure, C.skin, C.silver]);
export const MALL_PEOPLE: Record<string, Sprite[]> = {
  ...mallSet('agent', AGENT, AGENT_COLORS),
  ...mallSet('spy', SPY, SPY_COLORS),
  agentKick: [agent(KICK)],
  agentBack: [agent(BACK)],
  agentHang: [agent(HANG)],
  agentSelfie: [agent(SELFIE)],
  cop: [make(COP, [C.blue, C.skin, C.ink])([...HEAD.cop!, ...SEGWAY])],
  walkerA: [walker(C.hotpink)(body('walker', 'swing', 'strideA')), walker(C.hotpink)(body('walker', 'back', 'pass'))],
  walkerB: [walker(C.teal)(body('walker', 'swing', 'strideA')), walker(C.teal)(body('walker', 'back', 'pass'))],
  janitor: [jan(body('janitor', 'swing', 'strideA')), jan(body('janitor', 'swing', 'pass'))],
};

// ------------------------------------------------------------- store view
const SMALL_HEAD: Record<string, Record<string, string[]>> = {
  agent: {
    down: ['................', '.....HHHHHH.....', '....HHHHHHHH....', '....HHHHHHHH....', '....HSSSSSSH....', '....HSESSESH....', '.....SSSSSS.....', '......SSSS......'],
    up: ['................', '.....HHHHHH.....', '....HHHHHHHH....', '....HHHHHHHH....', '....HHHHHHHH....', '....HHHHHHHH....', '.....HHHHHH.....', '......SSSS......'],
    side: ['................', '.....HHHHHH.....', '....HHHHHHHH....', '....HHHHHHHHH...', '....HHHHSSS.....', '....HHHSSES.....', '.....HSSSSSS....', '......SSSS......'],
  },
  spy: {
    down: ['.....HHHHHH.....', '.....HHHHHH.....', '.....RRRRRR.....', '...HHHHHHHHHH...', '.....SSSSSS.....', '.....GGSSGG.....', '.....SSSSSS.....', '......SSSS......'],
    up: ['.....HHHHHH.....', '.....HHHHHH.....', '.....RRRRRR.....', '...HHHHHHHHHH...', '.....HHHHHH.....', '.....SSSSSS.....', '.....SSSSSS.....', '......SSSS......'],
    side: ['.....HHHHHH.....', '.....HHHHHH.....', '.....RRRRRR.....', '...HHHHHHHHHH...', '.....SSSSSS.....', '.....SSSGGG.....', '.....SSSSSSS....', '......SSSS......'],
  },
};
const SMALL_BODY: Record<string, string[][]> = {
  down: [
    ['....CCCWWCCC....', '...CCCCWWCCCC...', '..SCCKCCCCKCCS..', '..SCCKBBBBKCCS..', '....CCCKKCCC....', '....CCCKKCCC....', '....LLL..LLL....', '....FFF.........'],
    ['....CCCWWCCC....', '...CCCCWWCCCC...', '..SCCKCCCCKCCS..', '..SCCKBBBBKCCS..', '....CCCKKCCC....', '....CCCKKCCC....', '....LLL..LLL....', '.........FFF....'],
  ],
  up: [
    ['....CCCCCCCC....', '...CCCCCCCCCC...', '..SCCKCKKCKCCS..', '..SCCKBBBBKCCS..', '....CCCKKCCC....', '....CCCKKCCC....', '....LLL..LLL....', '....FFF.........'],
    ['....CCCCCCCC....', '...CCCCCCCCCC...', '..SCCKCKKCKCCS..', '..SCCKBBBBKCCS..', '....CCCKKCCC....', '....CCCKKCCC....', '....LLL..LLL....', '.........FFF....'],
  ],
  side: [
    ['.....CCCCCC.....', '....CCCCCCCC....', '....CCKCCCCC....', '....CCKKKKSS....', '....CBBBBBCC....', '....CCCCCCCC....', '....LLL..LLL....', '...FFF....FFF...'],
    ['.....CCCCCC.....', '....CCCCCCCC....', '....CCCKCCCC....', '....CCCKSSCC....', '....CBBBBBCC....', '....CCCCCCCC....', '.....LLLLL......', '.....FFFFF......'],
  ],
};
const HOLD = [
  '..SS........SS..', '..CC.HHHHHH.CC..', '..CCHHHHHHHHCC..', '..CCHHHHHHHHCC..', '..CCHSSSSSSHCC..', '..CCHSESSESHCC..', '...CCSSSSSSCC...',
  '...CCCSSSSCCC...', '....CCCWWCCC....', '....CCCWWCCC....', '....CCKCCKCC....', '....CCBBBBCC....', '....CCCKKCCC....', '....CCCKKCCC....',
  '....LLL..LLL....', '....FFF..FFF....',
];
const CLERK = [
  '................', '.....SSSSSS.....', '....SSSSSSSS....', '....WSSSSSSW....', '....WSCSSCSW....', '....WWSSSSWW....', '....WWWWWWWW....',
  '.....WWWWWW.....', '....CCWWWWCC....', '...CCCCWWCCCC...', '..SCCCCCCCCCCS..', '..SCCCCCCCCCCS..', '...CCCCCCCCCC...', '....CCCCCCCC....',
  '....CCCCCCCC....', '....CC....CC....',
];
const SHRIEK = [
  '..SS........SS..', '..SS.HHHHHH.SS..', '...SSHHHHHHSS...', '....SSSSSSSS....', '....SGGSSGGS....', '....SSSSSSSS....', '.....SSGGSS.....',
  '......SGGS......', '.....SSSSSS.....', '....SSSSSSSS....', '....SSSSSSSS....', '....RRRRRRRR....', '....RGRRRGRR....', '....RRR..RRR....',
  '....SSS..SSS....', '....SSS..SSS....',
];
const small = (who: 'agent' | 'spy', map: Map3, colors: readonly number[]): Record<string, Sprite[]> => {
  const m = make(map, colors);
  const cap = (d: string): string => 'store' + who[0]!.toUpperCase() + who.slice(1) + d;
  return {
    [cap('Down')]: SMALL_BODY.down!.map((b) => m([...SMALL_HEAD[who]!.down!, ...b])),
    [cap('Up')]: SMALL_BODY.up!.map((b) => m([...SMALL_HEAD[who]!.up!, ...b])),
    [cap('Side')]: SMALL_BODY.side!.map((b) => m([...SMALL_HEAD[who]!.side!, ...b])),
  };
};
const BOT = (eye: number): string[] => {
  const e = [...'222222'];
  e[eye] = e[eye + 1] = '3';
  return [
    '.......33.......', '......1221......', '....11111111....', '...1122222211...', '...11' + e.join('') + '11...', '...1122222211...', '...1111111111...',
    '..221111111122..', '..212222222212..', '..211111111112..', '..221121121122..', '...1111111111...', '...2222222222...', '..222..22..222..',
    '..222..22..222..', '................',
  ];
};
export const STORE_PEOPLE: Record<string, Sprite[]> = {
  ...small('agent', AGENT, AGENT_COLORS),
  ...small('spy', SPY, SPY_COLORS),
  storeAgentHold: [agent(HOLD)],
  storeSpyShriek: [make(SPY, SPY_COLORS)(SHRIEK)],
  clerk: [makeSprite(translate(CLERK, { C: '1', S: '2', W: '3' }), [C.crimson, C.skin, C.white])],
  bot: [0, 1, 2, 3, 4, 3, 2, 1].map((e) => makeSprite(BOT(e), [C.light, C.slate, C.red])),
};
