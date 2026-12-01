// How each loop (and the alarm, and Black Friday) turns the screws. All capped.
import {
  ALARM_AT, ALARM_LOOP_STEP, ALARM_MIN, MIN_SHOT_INTERVAL, SHOT_INTERVAL, SPY_CAP, SPY_SPAWN_EVERY, SPY_SPEED,
} from '../core/constants';

const level = (loop: number): number => Math.max(0, loop - 1);

export const speedMul = (loop: number): number => Math.min(1.5, 1 + 0.1 * level(loop));
export const spawnMul = (loop: number): number => Math.min(1.75, 1 + 0.15 * level(loop));
export const fireMul = (loop: number): number => Math.min(1.75, 1 + 0.15 * level(loop));

export const spySpeed = (loop: number, alarm: boolean): number =>
  SPY_SPEED * speedMul(loop) * (alarm ? 1.25 : 1);

export const shotInterval = (loop: number): number =>
  Math.max(MIN_SHOT_INTERVAL, Math.round(SHOT_INTERVAL / fireMul(loop)));

export const spawnInterval = (loop: number, alarm: boolean, blackFriday: boolean): number =>
  Math.round(SPY_SPAWN_EVERY / (spawnMul(loop) * (alarm ? 1.5 : 1) * (blackFriday ? 2 : 1)));

export const spyCap = (blackFriday: boolean): number => (blackFriday ? SPY_CAP * 2 : SPY_CAP);

export const alarmFrames = (loop: number): number =>
  Math.max(ALARM_MIN, ALARM_AT - ALARM_LOOP_STEP * level(loop));
