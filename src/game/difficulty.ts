/** Everything that gets harder with each loop, in frames. All capped. */
export interface Difficulty {
  spySpeed: number;
  spawnInterval: number;
  shootInterval: number;
  spyCap: number;
  alarmAt: number;
}

export const BASE_SPY_SPEED = 0.6;
export const BASE_SPAWN_INTERVAL = 210;
export const BASE_SHOOT_INTERVAL = 150;
export const MIN_SHOOT_INTERVAL = 60;
export const BASE_ALARM = 150 * 60;

export function difficulty(loop: number, alarm: boolean, blackFriday: boolean): Difficulty {
  const n = Math.max(0, loop - 1);
  const speedMul = Math.min(1.1 ** n, 1.5);
  const rateMul = Math.min(1.15 ** n, 2);
  return {
    spySpeed: BASE_SPY_SPEED * speedMul * (alarm ? 1.25 : 1),
    spawnInterval: Math.round((BASE_SPAWN_INTERVAL / rateMul) * (alarm ? 0.65 : 1) * (blackFriday ? 0.5 : 1)),
    shootInterval: Math.max(MIN_SHOOT_INTERVAL, Math.round(BASE_SHOOT_INTERVAL / rateMul)),
    spyCap: blackFriday ? 8 : 4,
    alarmAt: Math.max(60 * 60, BASE_ALARM - 20 * 60 * n),
  };
}
