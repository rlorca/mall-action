export interface Difficulty {
  /** Spy walking speed, px per frame. */
  spySpeed: number;
  /** Average frames between spy arrivals. */
  spawnEvery: number;
  /** Frames between one spy's shots. */
  shootEvery: number;
  /** Frames until the mall alarm. */
  alarmAt: number;
  maxSpies: number;
}
export const ALARM_SPEED = 1.25;
export const FIRST_SPY = 300;
/** Never more often than once a second, whatever the loop. */
export const MIN_SHOOT = 60;

export function difficulty(loop: number, blackFriday = false): Difficulty {
  const n = Math.max(0, loop - 1);
  return {
    spySpeed: Math.min(1, 0.55 * 1.1 ** n),
    spawnEvery: Math.max(90, 270 / 1.15 ** n) / (blackFriday ? 2 : 1),
    shootEvery: Math.max(MIN_SHOOT, 150 / 1.15 ** n),
    alarmAt: Math.max(60, 150 - 20 * n) * 60,
    maxSpies: blackFriday ? 8 : 4,
  };
}
