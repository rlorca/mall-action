/**
 * EVERY line of game copy lives here. Edit jokes freely; tests/copy.test.ts checks each fits on screen.
 * Limits: bubbles <= 28 chars, SPYGRAM caption lines <= 21 (max 2 lines), comments <= 21,
 * headline lines <= 26, banners <= 30 per line.
 */
import type { StoreId } from './layout';

export const LIMITS = { bubble: 28, caption: 21, comment: 21, headline: 26, banner: 30, pa: 30 } as const;

export interface SpyPost {
  caption: [string, string];
  comment: string;
}

export const ARRIVAL_POSTS: readonly SpyPost[] = [
  { caption: ['FEELING CUTE,', 'MIGHT DELETE LATER'], comment: 'MOM: SO PROUD OF U' },
  { caption: ['FIRST DAY ON THE JOB!', '#BLESSED'], comment: 'BOSS: DELETE THIS' },
  { caption: ['MALL RAT? NO.', 'MALL AGENT.'], comment: 'MOM: WEAR A JACKET' },
  { caption: ['ZIPLINE WAS $0.', 'PARKING WAS $12.'], comment: 'DAD: TOLD U SO' },
  { caption: ['OUTFIT OF THE DAY:', 'TRENCHCOAT, AGAIN'], comment: 'FOREVER12: 20% OFF!' },
  { caption: ['NO SPIES WERE HARMED', 'IN THIS SELFIE. YET.'], comment: 'DIMITRI: :(' },
  { caption: ['ROOFTOP VIBES', '#UNDERCOVER'], comment: 'HQ: WHY IS IT PUBLIC' },
  { caption: ["DON'T TELL HQ, I'M", 'HERE FOR PRETZELS'], comment: 'HQ: WE CAN SEE THIS' },
  { caption: ['GOLDEN HOUR.', 'LICENSE TO CHILL.'], comment: 'MOM: CALL YOUR MOTHER' },
  { caption: ['SECRET MISSION.', 'PLEASE LIKE & SHARE'], comment: 'HQ: ...SERIOUSLY?' },
];

export const COMPLETE_POSTS: readonly SpyPost[] = [
  { caption: ['MISSION COMPLETE.', 'ALSO BOUGHT SOCKS.'], comment: 'MOM: WHAT COLOR?' },
  { caption: ['6 PACKAGES.', '0 RECEIPTS. #WIN'], comment: 'RETURNS DESK: NO' },
  { caption: ['SAVED THE WORLD.', 'STILL NO PARKING.'], comment: 'DAD: TYPICAL' },
  { caption: ['SPIES: 0', 'ME: 1 #MALLRAT'], comment: 'BORIS: REMATCH?' },
  { caption: ['GETAWAY CAR:', 'WOOD PANELING. ICONIC'], comment: 'HQ: RETURN THE CAR' },
  { caption: ['TREATED MYSELF TO A', 'CINNABOMB. EARNED IT.'], comment: 'MOM: EAT A VEGGIE' },
  { caption: ['HQ SAID KEEP IT QUIET', 'SO HERE IS A POST'], comment: "HQ: YOU'RE FIRED" },
  { caption: ['FOUND A PET ROCK.', 'HIS NAME IS KEVIN.'], comment: 'KEVIN: ...' },
  { caption: ['BRB, RETURNING 6', 'SUSPICIOUS PACKAGES'], comment: 'MALL COP: WAIT WHAT' },
  { caption: ['SEE YOU NEXT LOOP,', 'FOOD COURT'], comment: 'HOT SPY: \u2665\u2665\u2665' },
];

/** First-visit store lines. `who` = index of the guard that speaks (0 = first spy, 'bot' = first bot). */
export interface StoreLine {
  who: number | 'bot';
  text: string;
}
export const STORE_LINES: Partial<Record<StoreId, readonly StoreLine[]>> = {
  kgb: [
    { who: 0, text: "DIMITRI, HE'S HERE!" },
    { who: 1, text: 'DA! HIDE THE TEDDIES!' },
  ],
  f12: [
    { who: 0, text: "IT'S NOT A DISGUISE." },
    { who: 1, text: "IT'S A LOOK, SERGEI." },
  ],
  radioshock: [
    { who: 0, text: "YOU'LL NEED BATTERIES." },
    { who: 'bot', text: 'BEEP. NOT INCLUDED.' },
  ],
  hotspy: [{ who: 0, text: 'WANT FRIES WITH THAT?' }],
  footlock: [
    { who: 0, text: 'THESE ARE MY GETAWAY SHOES' },
    { who: 1, text: 'BOTH LEFT FEET, COMRADE' },
  ],
  sambaddy: [{ who: 0, text: 'TURN IT UP, BORIS!' }],
  crookstone: [{ who: 0, text: 'TRY THE MASSAGE CHAIR...' }],
  sharper: [{ who: 'bot', text: "BEEP. PLEASE DON'T TOUCH." }],
  spenders: [{ who: 0, text: 'WHOA... THE LAVA LAMP...' }],
};

export const LAST_WORDS: readonly string[] = [
  'I WAS JUST BROWSING!',
  "WHAT'S YOUR RETURN POLICY?!",
  'I HAD A COUPON!',
  'TELL MY CAT...',
  'NOT THE FACE!',
  'I WAS ON MY LUNCH BREAK!',
  'WORTH IT. 70% OFF.',
  'MY RECEIPT...',
];

export const ELEVATOR_LINES: readonly string[] = [
  '...NICE WEATHER.',
  'GOING DOWN? ME TOO.',
  '*AWKWARD COUGH*',
  'THIS IS MY FLOOR, ACTUALLY',
];

/** Mall PA announcements: each is shown as a multi-line banner (lines <= 30 chars). */
export const PA_LINES: readonly (readonly string[])[] = [
  ['ATTENTION SHOPPERS:', 'CLEANUP ON 3F. AGAIN.'],
  ['FREE SAMPLES AT HOT SPY.', 'NOT POISONED. PROBABLY.'],
  ['WILL THE OWNER OF A BLACK VAN', "MARKED 'NOT SPIES'", 'PLEASE MOVE IT.'],
  ['LOST CHILD AT THE 2F KIOSK.', 'SAYS HIS NAME IS AGENT 7.'],
  ['BLOCKBLUSTER IS STILL CLOSED.', 'BE KIND, REWIND.'],
  ['THE MALL CLOSES AT 9.', 'SPIES CLOSE AT NEVER.'],
  ['A REMINDER: SECURITY IS', 'WATCHING. MOSTLY TV.'],
];

/** THE DAILY MALL headlines, pre-wrapped into lines of <= 26 chars. */
export const HEADLINES: readonly (readonly string[])[] = [
  ['LOCAL AGENT FINDS 6', 'PACKAGES, STILL NO PARKING'],
  ['SPIES FOILED; FOOD COURT', 'SALES UP 300%'],
  ['MAN ZIPLINES ONTO ROOF.', "SECURITY 'NOT SURPRISED'"],
  ['MALL WALKERS DEMAND', "APOLOGY FOR 'HEY!'", 'INCIDENT'],
  ['GAMESTONK SHARE PRICE', 'DOWN ANOTHER 99%'],
];

export const JOKE_ITEMS = [
  { id: 'coupon', name: 'EXPIRED COUPON', sprite: 'joke_coupon' },
  { id: 'guide', name: 'PRE-OWNED STRATEGY GUIDE', sprite: 'joke_guide' },
  { id: 'rock', name: 'PET ROCK', sprite: 'joke_rock' },
  { id: 'ring', name: 'MOOD RING', sprite: 'joke_ring' },
  { id: 'share', name: '1 SHARE (DOWN 99%)', sprite: 'joke_share' },
] as const;
export type JokeItemId = (typeof JOKE_ITEMS)[number]['id'];

export const CAVE_TEXT = ["IT'S DANGEROUS TO GO ALONE!", 'TAKE THIS.'];

export const TEXT = {
  splashPresents: 'PRESENTS',
  title1: 'MALL',
  title2: 'ACTION',
  subtitle: 'A SHOPPING MALL ESPIONAGE',
  copyright: '(C) 2026 FLICKERSOFT',
  pressStart: 'PRESS START',
  controls1: 'ARROWS MOVE  Z SHOOT  X JUMP',
  controls2: 'SHIFT MAP  ENTER PAUSE',
  blackFriday: 'BLACK FRIDAY!',
  blackFridaySub: '70% OFF EVERYTHING',
  pause: 'PAUSE',
  mapTitle: 'MALL DIRECTORY',
  alarm: 'ALARM! SECURITY ALERTED',
  trap: "IT'S A TRAP!",
  nothing: 'NOTHING HERE',
  occupied: 'OCCUPIED!!',
  sideB: 'NOW PLAYING: SIDE B',
  hey: 'HEY!',
  copHey: 'HEY! STOP RIGHT THERE!',
  detained: 'DETAINED! -500',
  pressSearch: 'PRESS X TO SEARCH',
  searching: 'SEARCHING...',
  continueQ: 'CONTINUE?',
  gameOver: 'GAME OVER',
  closed1: 'ATTENTION SHOPPERS:',
  closed2: 'THE MALL IS NOW CLOSED',
  levelClear: 'LEVEL CLEAR!',
  dailyMall: 'THE DAILY MALL',
  spygram: 'SPYGRAM',
  photoStrip: 'PHOTO STRIP ADDED!',
  kioskTitle: 'YOU ARE HERE',
  extraLife: '1UP!',
  crtOn: 'CRT ON',
  crtOff: 'CRT OFF',
  soundOn: 'SOUND ON',
  soundOff: 'SOUND OFF',
  noWebgl1: 'MALL ACTION NEEDS WEBGL.',
  noWebgl2: 'PLEASE USE A MODERN BROWSER',
  noWebgl3: 'WITH HARDWARE ACCELERATION.',
  carLocked: 'PACKAGES LEFT: ',
  seventyOff: '70% OFF',
  youGot: 'YOU GOT: ',
} as const;

/** Floor announcement banners when a car stops with the player inside. */
export const FLOOR_BANNERS: readonly string[] = [
  'R - ROOF. NO SHOPPING.',
  '4F - FASHION & GADGETS, SPIES',
  '3F - TOYS, GIFTS & FOUNTAIN',
  '2F - MUSIC, FOOD & WALKERS',
  '1F - SPORTS, BOOKS & MOPS',
  'P - PARKING. GETAWAY CARS.',
];
