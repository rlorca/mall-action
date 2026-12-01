// Every tuning value in the game. Time is measured in simulation frames (60 per
// second) and distance in world units. Nothing here depends on screen size.

export const FPS = 60;
export const secs = (s: number): number => Math.round(s * FPS);

// ---- screen layout (logical UI pixels, 4:3) --------------------------------
export const UI_W = 480;
export const UI_H = 360;
export const HUD_H = 28;
export const PROMPT_H = 28;

// ---- mall geometry ----------------------------------------------------------
export const LEVEL_W = 48;
export const FLOOR_H = 3;
export const FLOOR_NAMES = ['P', '1F', '2F', '3F', '4F', 'R'] as const;
export const PARKING = 0;
export const ROOF = 5;
export const floorY = (f: number): number => f * FLOOR_H;

// ---- the agent --------------------------------------------------------------
export const WALK_SPEED = 0.0625;
export const SNEAKER_SPEED_MUL = 1.3;
export const JUICE_SPEED_MUL = 1.5;
export const AGENT_H = 1.5;
export const DUCK_H = 0.9;
export const BODY_HALF = 0.3;
export const JUMP_HEIGHT = 1.25;
export const SNEAKER_JUMP_HEIGHT = 1.45;
/** Gravity chosen so a normal jump peaks after 18 frames. */
export const GRAVITY = (2 * JUMP_HEIGHT) / (18 * 18);
export const MAX_FALL_SPEED = 0.26;
/** A fall longer than one floor is fatal. */
export const FATAL_FALL = FLOOR_H + 0.05;

export const SHOT_Y_STAND = 1.1;
export const SHOT_Y_DUCK = 0.45;
export const PLAYER_BULLET_SPEED = 0.25;
export const SPY_BULLET_SPEED = 0.125;
export const PLAYER_MAX_BULLETS = 2;
export const RAPID_MAX_BULLETS = 4;
export const SPREAD_MAX_BULLETS = 6;
export const SHOT_COOLDOWN = 14;
export const RAPID_COOLDOWN = 6;
/** Shots fired within this many frames of each other count as one volley. */
export const VOLLEY_WINDOW = 20;
export const PLAYER_BULLET_LIFE = 44;
export const SPY_BULLET_LIFE = 110;

export const START_LIVES = 3;
export const START_CONTINUES = 3;
export const EXTRA_LIFE_AT = 20000;
export const INVULN_FRAMES = secs(2);
export const ARMOR_INVULN_FRAMES = secs(1);
export const DYING_FRAMES = secs(1.5);

// ---- elevators --------------------------------------------------------------
export const CAR_SPEED = 0.0625;
export const CAR_HALF = 0.9;
export const CAR_H = 2.4;
/** Gap between the car roof and the shaft ceiling when parked at the top. */
export const SHAFT_HEADROOM = 0.35;
/** How far a rider on a roof can step up to the next floor. */
export const ROOF_STEP_UP = 0.7;
export const AUTO_WAIT = secs(2);
export const AUTO_ANSWER_WAIT = secs(3);
export const CALL_REACH = 0.9;
export const STAND_CALL_FRAMES = secs(0.5);
export const SPY_FROM_CAR_CHANCE = 0.25;

// ---- escalators -------------------------------------------------------------
export const ESCALATOR_SPEED = 0.045;

// ---- spies ------------------------------------------------------------------
export const SPY_H = 1.55;
export const SPY_DUCK_H = 0.85;
export const SPY_SPEED = 0.03;
export const SPY_CAP = 4;
export const SPY_FIRST_SPAWN = secs(5);
export const SPY_SPAWN_EVERY = secs(4);
export const SPY_SPAWN_MIN = 4;
export const SPY_SPAWN_MAX = 12.5;
export const SPY_SIGHT = 10;
/** Spies only take aim from close enough to be on screen. */
export const SPY_AIM_RANGE = 7;
export const SPY_STOP = 2.5;
export const SPY_EMERGE_FRAMES = 36;
export const AIM_FRAMES = secs(0.5);
export const FIRST_SHOT_DELAY = secs(2);
export const SHOT_INTERVAL = secs(2.5);
export const MIN_SHOT_INTERVAL = secs(1);
export const DODGE_CHANCE = 0.1;
export const SPY_DUCK_FRAMES = 32;
export const SPY_DIE_FRAMES = secs(0.4);
export const LAST_WORDS_CHANCE = 0.35;
export const DROP_CHANCE = 0.05;

// ---- hazards and extras -----------------------------------------------------
export const LAMP_BOTTOM = 1.0;
export const LAMP_DARK_FRAMES = secs(2);
export const DISCO_SPEED = 0.1;
export const MOP_PATCH_HALF = 1.5;
export const MOP_PATCH_FRAMES = secs(10);
export const COP_CHASE_FRAMES = secs(10);
export const COP_FREEZE_FRAMES = secs(3);
export const COP_SIGHT = 8;
export const KIOSK_COOLDOWN = secs(20);
export const BOOTH_FRAMES = secs(5);
export const FOUNTAIN_COOLDOWN = secs(15);
export const GOLD_COIN_CHANCE = 1 / 20;
export const PA_EVERY = secs(60);
export const ALARM_AT = secs(150);
export const ALARM_LOOP_STEP = secs(20);
export const ALARM_MIN = secs(80);

// ---- stores -----------------------------------------------------------------
export const STORE_W = 16;
export const STORE_D = 11;
export const SEARCH_FRAMES = secs(0.75);
export const SNEAKER_SEARCH_FRAMES = secs(0.45);
export const TOUCH_REACH = 0.3;
export const TRAP_STUN = secs(1);
export const STORE_GRACE = secs(1.5);
export const GUARD_SPEED = 0.028;
export const BOT_SPEED = 0.024;
export const BOT_HITS = 3;
export const TOY_STUN = secs(3);
export const TOY_LIFE = secs(10);
export const FITTING_SPY_CHANCE = 0.25;

// ---- scoring ----------------------------------------------------------------
export const POINTS = {
  spy: 100,
  stylishKill: 300,
  package: 500,
  powerup: 50,
  clear: 1000,
  timePerSecond: 10,
  timeLimitSeconds: 300,
  coin: 50,
  walker: -200,
  cop: -500,
  joke: 1,
} as const;
