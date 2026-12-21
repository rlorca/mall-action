/**
 * Every joke, banner and label in the game. Edit here; test/copy.test.ts checks that each line fits.
 * Limits: bubbles 28 characters, SPYGRAM captions 21 x 2 lines, comments 21, headline lines 26.
 */
import type { StoreId } from './layout';

export const LIMITS = { bubble: 28, caption: 21, captionLines: 2, comment: 21, headline: 26, headlineLines: 3, banner: 30, paLine: 28, bannerLines: 3 };

export const STUDIO = 'FLICKERSOFT';
export const TITLE = {
  subtitle: 'A SHOPPING MALL ESPIONAGE',
  copyright: '© 2026 FLICKERSOFT',
  press: 'PRESS START',
  hint: 'ARROWS MOVE  Z SHOOT  X JUMP',
  hint2: 'ENTER START  SHIFT MAP',
  secret1: 'BLACK FRIDAY!',
  secret2: '70% OFF EVERYTHING',
  high: 'HI',
};

export interface Post { caption: readonly string[]; comment: string }
const post = (a: string, b: string, comment: string): Post => ({ caption: [a, b], comment });
export const SPYGRAM = 'SPYGRAM';
export const ARRIVAL_POSTS: readonly Post[] = [
  post('FEELING CUTE,', 'MIGHT DELETE LATER', 'MOM: SO PROUD OF U'),
  post('FIRST DAY ON THE JOB!', '#BLESSED', 'BOSS: DELETE THIS'),
  post('MALL RAT? NO.', 'MALL AGENT.', 'MOM: WEAR A JACKET'),
  post('ZIPLINE WAS $0.', 'PARKING WAS $12.', 'DAD: TOLD U SO'),
  post('OUTFIT OF THE DAY:', 'TRENCHCOAT, AGAIN', 'FOREVER12: 20% OFF!'),
  post('NO SPIES WERE HARMED', 'IN THIS SELFIE. YET.', 'DIMITRI: :('),
  post('ROOFTOP VIBES', '#UNDERCOVER', 'HQ: WHY IS IT PUBLIC'),
  post("DON'T TELL HQ, I'M", 'HERE FOR PRETZELS', 'HQ: WE CAN SEE THIS'),
  post('GOLDEN HOUR.', 'LICENSE TO CHILL.', 'MOM: CALL YOUR MOTHER'),
  post('SECRET MISSION.', 'PLEASE LIKE & SHARE', 'HQ: ...SERIOUSLY?'),
];
export const COMPLETE_POSTS: readonly Post[] = [
  post('MISSION COMPLETE.', 'ALSO BOUGHT SOCKS.', 'MOM: WHAT COLOR?'),
  post('6 PACKAGES.', '0 RECEIPTS. #WIN', 'RETURNS DESK: NO'),
  post('SAVED THE WORLD.', 'STILL NO PARKING.', 'DAD: TYPICAL'),
  post('SPIES: 0', 'ME: 1 #MALLRAT', 'BORIS: REMATCH?'),
  post('GETAWAY CAR:', 'WOOD PANELING. ICONIC', 'HQ: RETURN THE CAR'),
  post('TREATED MYSELF TO A', 'CINNABOMB. EARNED IT.', 'MOM: EAT A VEGGIE'),
  post('HQ SAID KEEP IT QUIET', 'SO HERE IS A POST', "HQ: YOU'RE FIRED"),
  post('FOUND A PET ROCK.', 'HIS NAME IS KEVIN.', 'KEVIN: ...'),
  post('BRB, RETURNING 6', 'SUSPICIOUS PACKAGES', 'MALL COP: WAIT WHAT'),
  post('SEE YOU NEXT LOOP,', 'FOOD COURT', 'HOT SPY: ♥♥♥'),
];

export interface StoreLine { who: 'spy' | 'bot'; text: string }
/** First-visit lines, spoken over the guards about a second apart. */
export const STORE_LINES: Partial<Record<StoreId, readonly StoreLine[]>> = {
  kgb: [{ who: 'spy', text: "DIMITRI, HE'S HERE!" }, { who: 'spy', text: 'DA! HIDE THE TEDDIES!' }],
  forever12: [{ who: 'spy', text: "IT'S NOT A DISGUISE." }, { who: 'spy', text: "IT'S A LOOK, SERGEI." }],
  radioshock: [{ who: 'spy', text: "YOU'LL NEED BATTERIES." }, { who: 'bot', text: 'BEEP. NOT INCLUDED.' }],
  hotspy: [{ who: 'spy', text: 'WANT FRIES WITH THAT?' }],
  lockpicker: [{ who: 'spy', text: 'THESE ARE MY GETAWAY SHOES' }, { who: 'spy', text: 'BOTH LEFT FEET, COMRADE' }],
  sambaddy: [{ who: 'spy', text: 'TURN IT UP, BORIS!' }],
  crookstone: [{ who: 'spy', text: 'TRY THE MASSAGE CHAIR...' }],
  imagine: [{ who: 'bot', text: "BEEP. PLEASE DON'T TOUCH." }],
  spenders: [{ who: 'spy', text: 'WHOA... THE LAVA LAMP...' }],
};
export const LAST_WORDS = [
  'I WAS JUST BROWSING!', "WHAT'S YOUR RETURN POLICY?!", 'I HAD A COUPON!', 'TELL MY CAT...', 'NOT THE FACE!',
  'I WAS ON MY LUNCH BREAK!', 'WORTH IT. 70% OFF.', 'MY RECEIPT...',
] as const;
export const ELEVATOR_LINES = ['...NICE WEATHER.', 'GOING DOWN? ME TOO.', '*AWKWARD COUGH*', 'THIS IS MY FLOOR, ACTUALLY'] as const;

export const PA_LINES = [
  'ATTENTION SHOPPERS: CLEANUP ON 3F. AGAIN.',
  'FREE SAMPLES AT HOT SPY. NOT POISONED. PROBABLY.',
  "WILL THE OWNER OF A BLACK VAN MARKED 'NOT SPIES' PLEASE MOVE IT.",
  'LOST CHILD AT THE 2F KIOSK. SAYS HIS NAME IS AGENT 7.',
  'BLOCKBLUSTER IS STILL CLOSED. BE KIND, REWIND.',
  'THE MALL CLOSES AT 9. SPIES CLOSE AT NEVER.',
  'A REMINDER: SECURITY IS WATCHING. MOSTLY TV.',
] as const;

export const NEWSPAPER = 'THE DAILY MALL';
export const NEWS_SUB = 'ALL THE NEWS THAT FITS THE BAG';
export const HEADLINES = [
  'LOCAL AGENT FINDS 6 PACKAGES, STILL NO PARKING',
  'SPIES FOILED; FOOD COURT SALES UP 300%',
  "MAN ZIPLINES ONTO ROOF. SECURITY 'NOT SURPRISED'",
  "MALL WALKERS DEMAND APOLOGY FOR 'HEY!' INCIDENT",
  'GAMESTONK SHARE PRICE DOWN ANOTHER 99%',
] as const;

export const FLOOR_NAMES = ['R', '4F', '3F', '2F', '1F', 'P'] as const;
export const FLOOR_BANNERS = [
  'R - ROOF. PIGEONS, REGRET',
  '4F - FASHION & GADGETS, SPIES',
  '3F - TOYS & NOVELTIES, SPIES',
  '2F - FOOD, MUSIC, MORE SPIES',
  '1F - SHOES, BOOKS, WET FLOOR',
  'P - PARKING. NO REFUNDS',
] as const;

export const JOKE_ITEMS = ['EXPIRED COUPON', 'PRE-OWNED STRATEGY GUIDE', 'PET ROCK', 'MOOD RING', '1 SHARE (DOWN 99%)'] as const;
export const CLERK_LINE = "IT'S DANGEROUS TO GO ALONE! TAKE THIS.";
export const PHOTO_STRIP = 'PHOTO STRIP';

export const T = {
  alarm: 'ALARM! SECURITY ALERTED',
  hudAlarm: 'ALARM',
  hey: 'HEY!',
  copStop: 'HEY! STOP RIGHT THERE!',
  detained: 'DETAINED! -500',
  occupied: 'OCCUPIED!!',
  trap: "IT'S A TRAP!",
  nothing: 'NOTHING HERE',
  packagesLeft: (n: number): string => 'PACKAGES LEFT: ' + n,
  packageGot: (n: number, of: number): string => 'PACKAGE ' + n + '/' + of,
  allFound: 'ALL FOUND! GET TO THE CAR ON P',
  youGot: 'YOU GOT:',
  extraLife: 'EXTRA LIFE!',
  sideB: 'NOW PLAYING: SIDE B',
  search: 'PRESS X TO SEARCH',
  searching: 'SEARCHING…',
  exit: 'WALK OUT THE DOOR TO LEAVE',
  soldOut: 'SOLD OUT. COME BACK NEVER.',
  closed: 'CLOSED',
  kioskBusy: 'KIOSK REBOOTING...',
  kiosk: 'YOU ARE HERE. SO ARE THEY.',
  kioskAll: 'ALL CLEAR: GO TO P',
  directory: 'MALL DIRECTORY',
  inventory: 'BAG',
  emptyBag: 'LINT',
  legendPackage: 'PACKAGE',
  legendClear: 'CLEARED',
  legendShop: 'POWER-UPS',
  legendClosed: 'CLOSED',
  legendYou: 'YOU',
  legendCar: 'CAR',
  pause: 'PAUSE',
  cont: 'CONTINUE?',
  contLeft: (n: number): string => 'CONTINUES LEFT: ' + n,
  contHint: 'PRESS START',
  shoppers: 'ATTENTION SHOPPERS:',
  nowClosed: 'THE MALL IS NOW CLOSED',
  gameOver: 'GAME OVER',
  score: 'SCORE',
  high: 'HIGH SCORE',
  clear: 'LEVEL CLEAR!',
  tallyPackages: 'PACKAGES',
  tallyTime: 'TIME BONUS',
  tallyClear: 'CLEAR BONUS',
  loop: (n: number): string => 'LOOP ' + n,
  receipt: 'SIR! YOUR RECEIPT!',
  crtOn: 'CRT ON',
  crtOff: 'CRT OFF',
  soundOn: 'SOUND ON',
  soundOff: 'SOUND OFF',
  sale: '70% OFF',
  forLease: 'FOR LEASE',
  closingSale: 'CLOSING SALE',
  noGraphics: 'MALL ACTION NEEDS WEBGL. PLEASE ENABLE HARDWARE ACCELERATION OR TRY ANOTHER BROWSER.',
} as const;

export const POWER_NAMES = {
  rapid: 'RAPID FIRE', spread: 'SPREAD SHOT', armor: 'ARMOR VEST', sneakers: 'SNEAKERS', radar: 'RADAR', life: '1-UP',
  cinnabomb: 'CINNABOMB', juice: 'ORANGE JULI-OOZE', pretzel: 'SOFT PRETZEL',
} as const;
/** Short forms for the status strip. */
export const POWER_SHORT = { rapid: 'RAPID', spread: 'SPREAD', sneakers: 'SNEAKR', cinnabomb: 'CINNA', juice: 'JUICE' } as const;
