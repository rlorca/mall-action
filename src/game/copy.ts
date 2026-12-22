/**
 * Every line of text in the game lives here, so jokes are easy to edit.
 * tests/copy.test.ts checks that every line fits where it is shown:
 *   speech bubbles <= 28, SPYGRAM caption lines <= 21 (2 max), comments <= 21,
 *   headline lines <= 26, everything else <= 40.
 */
export const LIMITS = {
  bubble: 28,
  caption: 21,
  captionLines: 2,
  comment: 21,
  headline: 26,
  banner: 40,
  screen: 40,
} as const;

export interface Post {
  caption: readonly string[];
  comment: string;
}

export const ARRIVAL_POSTS: readonly Post[] = [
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

export const MISSION_POSTS: readonly Post[] = [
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

/** First-visit speech bubbles. Line 2 appears about a second after line 1. */
export interface StoreLine {
  who: 'spy' | 'bot';
  text: string;
}
export const STORE_LINES: Record<string, readonly StoreLine[]> = {
  kgbtoys: [
    { who: 'spy', text: "DIMITRI, HE'S HERE!" },
    { who: 'spy', text: 'DA! HIDE THE TEDDIES!' },
  ],
  forever12: [
    { who: 'spy', text: "IT'S NOT A DISGUISE." },
    { who: 'spy', text: "IT'S A LOOK, SERGEI." },
  ],
  radioshock: [
    { who: 'spy', text: "YOU'LL NEED BATTERIES." },
    { who: 'bot', text: 'BEEP. NOT INCLUDED.' },
  ],
  hotspy: [{ who: 'spy', text: 'WANT FRIES WITH THAT?' }],
  footlockpicker: [
    { who: 'spy', text: 'THESE ARE MY GETAWAY SHOES' },
    { who: 'spy', text: 'BOTH LEFT FEET, COMRADE' },
  ],
  sambaddy: [{ who: 'spy', text: 'TURN IT UP, BORIS!' }],
  crookstone: [{ who: 'spy', text: 'TRY THE MASSAGE CHAIR...' }],
  sharper: [{ who: 'bot', text: "BEEP. PLEASE DON'T TOUCH." }],
  spenders: [{ who: 'spy', text: 'WHOA... THE LAVA LAMP...' }],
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

/** Mall PA announcements, each pre-wrapped for the banner. */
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

/** The floor announcement shown when a car stops with you inside. */
export const FLOOR_BANNERS: readonly string[] = [
  'R - ROOF. WATCH THE ZIPLINE',
  '4F - FASHION & GADGETS, SPIES',
  '3F - TOYS & NOVELTIES, SPIES',
  '2F - MUSIC & SNACKS, SPIES',
  '1F - SNEAKERS, BOOKS, SPIES',
  'P - PARKING. GOOD LUCK',
];

export const POWERUP_NAMES = {
  rapid: 'RAPID FIRE',
  spread: 'SPREAD SHOT',
  armor: 'ARMOR VEST',
  sneakers: 'SNEAKERS',
  radar: 'RADAR',
  oneup: '1-UP',
  cinnabomb: 'CINNABOMB',
  juice: 'ORANGE JULI-OOZE',
  pretzel: 'SOFT PRETZEL',
} as const;

export const HUD_POWER_NAMES = {
  rapid: 'RAPID',
  spread: 'SPREAD',
  sneakers: 'SNEAKRS',
  juice: 'JUICE',
  cinnabomb: 'CINNA',
} as const;

export const JOKE_ITEMS: readonly string[] = [
  'EXPIRED COUPON',
  'PRE-OWNED STRATEGY GUIDE',
  'PET ROCK',
  'MOOD RING',
  '1 SHARE (DOWN 99%)',
];

export const PHOTO_STRIP_NAME = 'PHOTO STRIP';

export const CLERK_LINES: readonly string[] = ["IT'S DANGEROUS TO GO", 'ALONE! TAKE THIS.'];

/** Small one-off lines. */
export const TEXT = {
  occupied: 'OCCUPIED!!',
  hey: 'HEY!',
  copShout: 'HEY! STOP RIGHT THERE!',
  detained: 'DETAINED! -500',
  trap: "IT'S A TRAP!",
  nothing: 'NOTHING HERE',
  packageFound: (n: number) => `PACKAGE ${n}/6`,
  packagesLeft: (n: number) => `PACKAGES LEFT: ${n}`,
  alarm: 'ALARM! SECURITY ALERTED',
  hudAlarm: 'ALARM',
  youGot: (item: string) => `YOU GOT: ${item}`,
  sideB: 'NOW PLAYING: SIDE B',
  searching: 'SEARCHING...',
  pressSearch: 'PRESS X TO SEARCH',
  crtOn: 'CRT ON',
  crtOff: 'CRT OFF',
  soundOn: 'SOUND ON',
  soundOff: 'SOUND OFF',
  pause: 'PAUSE',
  directory: 'MALL DIRECTORY',
  youAreHere: 'YOU ARE HERE',
  nearest: 'NEAREST PACKAGE',
  allFound: 'ALL FOUND! GO TO P',
  extraLife: '1-UP!',
  goldCoin: 'GOLD COIN! 1-UP!',
  photoStrip: 'PHOTO STRIP SAVED',
  title: 'MALL ACTION',
  titleTop: 'MALL',
  titleBottom: 'ACTION',
  subtitle: 'A SHOPPING MALL ESPIONAGE',
  copyright: '(C) 2026 FLICKERSOFT',
  pressStart: 'PRESS START',
  controls1: 'ARROWS MOVE  Z SHOOT  X JUMP',
  controls2: 'SHIFT MAP  ENTER START  C CRT  M MUTE',
  blackFriday: 'BLACK FRIDAY!',
  seventyOff: '70% OFF EVERYTHING',
  sale: '70% OFF',
  forLease: 'FOR LEASE',
  closingSale: 'CLOSING SALE',
  toTheMoon: 'TO THE MOON',
  highScore: (n: string) => `HI-SCORE ${n}`,
  score: (n: string) => `SCORE ${n}`,
  continueQ: 'CONTINUE?',
  continuesLeft: (n: number) => `CONTINUES LEFT: ${n}`,
  continueHint: 'PRESS START',
  attention: 'ATTENTION SHOPPERS:',
  mallClosed: 'THE MALL IS NOW CLOSED',
  gameOver: 'GAME OVER',
  missionComplete: 'MISSION COMPLETE',
  packagesTally: (n: number) => `PACKAGES ${n}/6`,
  timeBonus: (n: number) => `TIME BONUS ${n}`,
  clearBonus: (n: number) => `CLEAR BONUS ${n}`,
  loop: (n: number) => `LOOP ${n}`,
  total: (n: string) => `TOTAL ${n}`,
  skipHint: 'START: SKIP',
  dailyMall: 'THE DAILY MALL',
  dailyExtra: 'EXTRA! EXTRA!',
  dailyPrice: 'PRICE: 25 CENTS',
  spygram: 'SPYGRAM',
  agentHandle: 'AGENT_7',
  legendPackage: 'PACKAGE',
  legendCleared: 'CLEARED',
  legendShop: 'SHOP',
  legendClosed: 'CLOSED',
  inventory: 'ITEMS:',
  inventoryNone: 'NOTHING YET',
  noWebgl: 'MALL ACTION needs WebGL. Please use a modern desktop browser with hardware acceleration enabled.',
} as const;
