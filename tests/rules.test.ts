import { describe, expect, it } from 'vitest';
import { addSpy, newGame, place, run } from './helpers';
import { createRun } from '../src/game/game';
import { addScore, EXTRA_LIFE_AT, timeBonus } from '../src/game/scoring';
import { difficulty, MIN_SHOOT_INTERVAL } from '../src/game/difficulty';

describe('scoring', () => {
  it('awards one extra life at 20000 points, once', () => {
    const r = createRun(false);
    r.score = EXTRA_LIFE_AT - 100;
    expect(addScore(r, 100)).toBe(true);
    expect(r.lives).toBe(4);
    addScore(r, -500);
    expect(addScore(r, 1000)).toBe(false);
    expect(r.lives).toBe(4);
  });

  it('never goes below zero or above six digits', () => {
    const r = createRun(false);
    addScore(r, -500);
    expect(r.score).toBe(0);
    addScore(r, 5e7);
    expect(r.score).toBe(999999);
  });

  it('pays 10 per second under 300 as a time bonus', () => {
    expect(timeBonus(0)).toBe(3000);
    expect(timeBonus(100 * 60)).toBe(2000);
    expect(timeBonus(400 * 60)).toBe(0);
  });

  it('gives 100 for a shot spy and 300 for one flattened by a lamp', () => {
    const g = newGame();
    place(g, 100, 4);
    addSpy(g, 170, 4);
    run(g, 1, ['right']);
    // A low shot, so it connects even if the spy decides to duck.
    run(g, 1, ['down', 'a']);
    run(g, 20);
    expect(g.run!.score).toBe(100);

    // A lamp at x=340 on 4F, with a spy underneath.
    const under = addSpy(g, 340, 1);
    place(g, 300, 1);
    const lamp = g.level!.lamps.find((l) => l.floor === 1 && l.x === 340)!;
    lamp.state = 'fall';
    run(g, 20);
    expect(under.state).toBe('die');
    expect(g.run!.score).toBe(400);
  });

  it('drops a lamp when a standing shot hits it, and darkens the floor for about 2 seconds', () => {
    const g = newGame();
    place(g, 300, 1);
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    run(g, 40);
    const lamp = g.level!.lamps.find((l) => l.floor === 1 && l.x === 340)!;
    expect(lamp.state).toBe('gone');
    expect(g.level!.dark).toHaveLength(1);
    run(g, 130);
    expect(g.level!.dark).toHaveLength(0);
  });

  it('ignores lamps with a ducking shot', () => {
    const g = newGame();
    place(g, 300, 1);
    run(g, 1, ['right']);
    run(g, 1, ['down', 'a']);
    run(g, 30);
    expect(g.level!.lamps.find((l) => l.floor === 1 && l.x === 340)!.state).toBe('hang');
  });

  it('rolls a fallen disco ball in the direction of the shot, flattening spies', () => {
    const g = newGame();
    const L = g.level!;
    place(g, 80, 3);
    const spy = addSpy(g, 170, 3);
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    run(g, 80);
    const ball = L.lamps.find((l) => l.floor === 3 && l.x > 120 && l.kind === 'disco')!;
    expect(ball).toBeDefined();
    expect(spy.state === 'die' || !L.spies.includes(spy)).toBe(true);
    expect(g.run!.score).toBe(300);
  });
});

describe('difficulty', () => {
  it('speeds spies up, spawns and shoots more, and raises the alarm sooner each loop', () => {
    const one = difficulty(1, false, false);
    const two = difficulty(2, false, false);
    expect(two.spySpeed / one.spySpeed).toBeCloseTo(1.1, 5);
    expect(one.spawnInterval / two.spawnInterval).toBeCloseTo(1.15, 1);
    expect(one.shootInterval / two.shootInterval).toBeCloseTo(1.15, 1);
    expect(one.alarmAt - two.alarmAt).toBe(20 * 60);
    expect(one.alarmAt).toBe(150 * 60);
    expect(one.shootInterval).toBe(150);
  });

  it('is capped', () => {
    const late = difficulty(50, false, false);
    expect(late.shootInterval).toBeGreaterThanOrEqual(MIN_SHOOT_INTERVAL);
    expect(late.spySpeed).toBeLessThanOrEqual(0.9 + 1e-9);
    expect(late.spawnInterval).toBeGreaterThanOrEqual(100);
    expect(late.alarmAt).toBeGreaterThanOrEqual(60 * 60);
  });

  it('makes spies about 25% faster and more frequent once the alarm sounds', () => {
    const calm = difficulty(1, false, false);
    const alarm = difficulty(1, true, false);
    expect(alarm.spySpeed / calm.spySpeed).toBeCloseTo(1.25, 5);
    expect(alarm.spawnInterval).toBeLessThan(calm.spawnInterval);
  });

  it('doubles the spy cap and spawn rate on Black Friday', () => {
    const normal = difficulty(1, false, false);
    const bf = difficulty(1, false, true);
    expect(bf.spyCap).toBe(normal.spyCap * 2);
    expect(bf.spawnInterval).toBeCloseTo(normal.spawnInterval / 2, -1);
  });

  it('raises the alarm after about 150 seconds', () => {
    const g = newGame();
    const L = g.level!;
    L.t = 150 * 60 - 2;
    run(g, 1);
    expect(L.alarm).toBe(false);
    const events = run(g, 2);
    expect(L.alarm).toBe(true);
    expect(g.fx.banner?.lines[0]).toBe('ALARM! SECURITY ALERTED');
    expect(events.length).toBeGreaterThan(0);
  });
});
