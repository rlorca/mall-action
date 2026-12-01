// Every line of text in the game lives here. Add jokes freely: the tests in
// tests/copy.test.ts check that each line still fits on screen.
//
// Limits (characters): speech bubbles 28, SPYGRAM caption lines 21 (2 lines),
// SPYGRAM comments 21, headline lines 26. Only glyphs from ui/font.ts exist,
// so write in capitals.

export interface SpygramPost {
  caption: readonly string[];
  comment: string;
}

export const LIMITS = {
  bubble: 28,
  caption: 21,
  captionLines: 2,
  comment: 21,
  headline: 26,
  banner: 36,
  typewriter: 24,
} as const;

export const SPLASH_COPY = { name: 'FLICKERSOFT', presents: 'PRESENTS' };

export const TITLE_COPY = {
  logoTop: 'MALL',
  logoBottom: 'ACTION',
  subtitle: 'A SHOPPING MALL ESPIONAGE',
  credit: '(C) 2026 FLICKERSOFT',
  highScore: 'HIGH SCORE',
  pressStart: 'PRESS START',
  hint: 'ARROWS/WASD MOVE  Z/J SHOOT  X/K JUMP, SEARCH  SHIFT MAP  ENTER PAUSE',
  blackFriday: 'BLACK FRIDAY!',
  discount: '70% OFF EVERYTHING',
};

export const HUD_COPY = {
  score: 'SCORE',
  packages: 'PKG',
  alarm: 'ALARM',
};

export const FLOOR_BANNERS = [
  'P - PARKING. REMEMBER B7.',
  '1F - SHOES, BOOKS & BORIS',
  '2F - MUSIC, SNACKS & DISCO',
  '3F - TOYS, VIDEO, MORE SPIES',
  '4F - FASHION & GADGETS, SPIES',
  'R - ROOFTOP. NO LOITERING',
] as const;

export const BANNERS = {
  alarm: 'ALARM! SECURITY ALERTED',
  packagesLeft: (n: number) => `PACKAGES LEFT: ${n}`,
  packageFound: (n: number) => `PACKAGE ${n}/6`,
  allPackages: 'ALL 6! GET TO THE CAR ON P',
  trap: "IT'S A TRAP!",
  nothing: 'NOTHING HERE',
  gotItem: (item: string) => `YOU GOT: ${item}`,
  sideB: 'NOW PLAYING: SIDE B',
  closed: "SORRY, WE'RE CLOSED",
  cleared: 'ALREADY CLEANED OUT',
  extraLife: 'EXTRA LIFE!',
  goldCoin: 'GOLD COIN! EXTRA LIFE!',
  kioskBusy: 'KIOSK REBOOTING...',
  photoSaved: 'PHOTO STRIP SAVED',
  blackFriday: 'BLACK FRIDAY! 70% OFF',
};

export const BUBBLES = {
  occupied: 'OCCUPIED!!',
  hey: 'HEY!',
  cop: 'HEY! STOP RIGHT THERE!',
  detained: 'DETAINED! -500',
};

export const PROMPTS = {
  search: 'PRESS X TO SEARCH',
  searching: 'SEARCHING…',
  exit: 'WALK OUT THE DOOR TO LEAVE',
};

export const TOGGLES = {
  crtOn: 'CRT ON',
  crtOff: 'CRT OFF',
  soundOn: 'SOUND ON',
  soundOff: 'SOUND OFF',
};

export const SPY_LAST_WORDS = [
  'I WAS JUST BROWSING!',
  "WHAT'S YOUR RETURN POLICY?!",
  'I HAD A COUPON!',
  'TELL MY CAT...',
  'NOT THE FACE!',
  'I WAS ON MY LUNCH BREAK!',
  'WORTH IT. 70% OFF.',
  'MY RECEIPT...',
] as const;

export const SPY_ELEVATOR_LINES = [
  '...NICE WEATHER.',
  'GOING DOWN? ME TOO.',
  '*AWKWARD COUGH*',
  'THIS IS MY FLOOR, ACTUALLY',
] as const;

export interface StoreLine {
  text: string;
  /** Which guard speaks: a spy by index, or the security bot. */
  speaker: number | 'bot';
}

/** First-visit speech bubbles. The second line follows about a second later. */
export const STORE_LINES: Record<string, readonly StoreLine[]> = {
  kgb: [
    { speaker: 0, text: "DIMITRI, HE'S HERE!" },
    { speaker: 1, text: 'DA! HIDE THE TEDDIES!' },
  ],
  forever: [
    { speaker: 0, text: "IT'S NOT A DISGUISE." },
    { speaker: 1, text: "IT'S A LOOK, SERGEI." },
  ],
  radio: [
    { speaker: 0, text: "YOU'LL NEED BATTERIES." },
    { speaker: 'bot', text: 'BEEP. NOT INCLUDED.' },
  ],
  hotspy: [{ speaker: 0, text: 'WANT FRIES WITH THAT?' }],
  footlock: [
    { speaker: 0, text: 'THESE ARE MY GETAWAY SHOES' },
    { speaker: 1, text: 'BOTH LEFT FEET, COMRADE' },
  ],
  sambaddy: [{ speaker: 0, text: 'TURN IT UP, BORIS!' }],
  crook: [{ speaker: 0, text: 'TRY THE MASSAGE CHAIR...' }],
  sharper: [{ speaker: 'bot', text: "BEEP. PLEASE DON'T TOUCH." }],
  spenders: [{ speaker: 0, text: 'WHOA... THE LAVA LAMP...' }],
};

export const CLERK_LINES = ["IT'S DANGEROUS TO GO", 'ALONE! TAKE THIS.'] as const;

export const JOKE_ITEMS = [
  'EXPIRED COUPON',
  'PRE-OWNED STRATEGY GUIDE',
  'PET ROCK',
  'MOOD RING',
  '1 SHARE (DOWN 99%)',
] as const;

export const PHOTO_STRIP_ITEM = 'PHOTO STRIP';

export const PA_LINES: readonly (readonly string[])[] = [
  ['ATTENTION SHOPPERS:', 'CLEANUP ON 3F. AGAIN.'],
  ['FREE SAMPLES AT HOT SPY.', 'NOT POISONED. PROBABLY.'],
  ['WILL THE OWNER OF A BLACK VAN', "MARKED 'NOT SPIES' PLEASE MOVE IT."],
  ['LOST CHILD AT THE 2F KIOSK.', 'SAYS HIS NAME IS AGENT 7.'],
  ['BLOCKBLUSTER IS STILL CLOSED.', 'BE KIND, REWIND.'],
  ['THE MALL CLOSES AT 9.', 'SPIES CLOSE AT NEVER.'],
  ['A REMINDER: SECURITY IS WATCHING.', 'MOSTLY TV.'],
];

export const HEADLINES: readonly (readonly string[])[] = [
  ['LOCAL AGENT FINDS 6', 'PACKAGES, STILL NO', 'PARKING'],
  ['SPIES FOILED; FOOD COURT', 'SALES UP 300%'],
  ['MAN ZIPLINES ONTO ROOF.', "SECURITY 'NOT SURPRISED'"],
  ['MALL WALKERS DEMAND', "APOLOGY FOR 'HEY!'", 'INCIDENT'],
  ['GAMESTONK SHARE PRICE', 'DOWN ANOTHER 99%'],
];

export const ARRIVAL_POSTS: readonly SpygramPost[] = [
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

export const CLEAR_POSTS: readonly SpygramPost[] = [
  { caption: ['MISSION COMPLETE.', 'ALSO BOUGHT SOCKS.'], comment: 'MOM: WHAT COLOR?' },
  { caption: ['6 PACKAGES.', '0 RECEIPTS. #WIN'], comment: 'RETURNS DESK: NO' },
  { caption: ['SAVED THE WORLD.', 'STILL NO PARKING.'], comment: 'DAD: TYPICAL' },
  { caption: ['SPIES: 0', 'ME: 1 #MALLRAT'], comment: 'BORIS: REMATCH?' },
  { caption: ['GETAWAY CAR:', 'WOOD PANELING. ICONIC'], comment: 'HQ: RETURN THE CAR' },
  { caption: ['TREATED MYSELF TO A', 'CINNABOMB. EARNED IT.'], comment: 'MOM: EAT A VEGGIE' },
  { caption: ['HQ SAID KEEP IT QUIET', 'SO HERE IS A POST'], comment: "HQ: YOU'RE FIRED" },
  { caption: ['FOUND A PET ROCK.', 'HIS NAME IS KEVIN.'], comment: 'KEVIN: ...' },
  { caption: ['BRB, RETURNING 6', 'SUSPICIOUS PACKAGES'], comment: 'MALL COP: WAIT WHAT' },
  { caption: ['SEE YOU NEXT LOOP,', 'FOOD COURT'], comment: 'HOT SPY: ♥♥♥' },
];

export const SPYGRAM_COPY = {
  app: 'SPYGRAM',
  handle: 'AGENT_REDCOAT',
  likes: 'LIKES',
  skip: 'PRESS ANY BUTTON',
};

export const MAP_COPY = {
  title: 'MALL DIRECTORY',
  package: 'PACKAGE',
  cleared: 'CLEARED',
  shop: 'POWER-UP',
  closed: 'CLOSED',
  you: 'YOU',
  car: 'GETAWAY CAR',
  items: 'ITEMS:',
  noItems: 'NOTHING YET',
  close: 'SELECT: CLOSE',
  kioskTitle: 'YOU ARE HERE',
  kioskNext: 'NEXT PACKAGE:',
  kioskDone: 'ALL FOUND! GO TO P',
};

export const MAP_SHORT: Record<string, string> = {
  forever: 'FOREVER', radio: 'RADIO', crook: 'CROOK', gamestonk: 'STONK', kgb: 'KGB', blockbluster: 'VIDEO',
  spenders: 'SPENDER', sambaddy: 'BADDY', sharper: 'SHARPER', hotspy: 'HOT SPY', circuit: 'CIRCUIT',
  footlock: 'FOOT', borderline: 'BOOKS',
};

export const PAUSE_COPY = { pause: 'PAUSE', resume: 'PRESS START TO RESUME' };

export const GALLERY_COPY = {
  title: 'MODEL GALLERY',
  hint: 'ARROWS TURN  Z/X PAGE  SHIFT SPIN  WHEEL ZOOM',
};

export const CONTINUE_COPY = {
  title: 'CONTINUE?',
  left: (n: number) => `CONTINUES LEFT: ${n}`,
  press: 'PRESS START',
};

export const GAMEOVER_COPY = {
  typewriter: ['ATTENTION SHOPPERS:', 'THE MALL IS NOW CLOSED'],
  title: 'GAME OVER',
  score: 'SCORE',
  highScore: 'HIGH SCORE',
};

export const CLEAR_COPY = {
  title: 'MISSION COMPLETE!',
  packages: 'PACKAGES',
  timeBonus: 'TIME BONUS',
  clearBonus: 'CLEAR BONUS',
  total: 'SCORE',
  loop: (n: number) => `LOOP ${n}`,
  skip: 'PRESS START',
};

export const PAPER_COPY = {
  masthead: 'THE DAILY MALL',
  dateline: 'EVENING EDITION - 25 CENTS',
  photo: 'AGENT FLEES IN WAGON',
};

export const STORE_SIGNS = {
  forLease: 'FOR LEASE',
  closingSale: 'CLOSING SALE',
  toTheMoon: 'TO THE MOON',
  vhs: 'VHS',
  discount: '70% OFF',
};
