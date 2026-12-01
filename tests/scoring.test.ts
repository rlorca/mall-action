import { describe, expect, it } from 'vitest';
import { ALARM_MIN, EXTRA_LIFE_AT, MIN_SHOT_INTERVAL, POINTS, secs } from '../src/core/constants';
import { alarmFrames, fireMul, shotInterval, spawnInterval, spawnMul, speedMul, spyCap } from '../src/rules/difficulty';
import { timeBonus } from '../src/rules/level';
import { givePowerup } from '../src/rules/powerups';
import { addScore } from '../src/rules/score';
import { playing } from './helpers';

describe('scoring', () => {
  it('uses the table from the brief', () => {
    expect(POINTS).toMatchObject({
      spy: 100, stylishKill: 300, package: 500, powerup: 50, clear: 1000, coin: 50, walker: -200, cop: -500, joke: 1,
    });
  });

  it('awards one extra life at 20,000', () => {
    const sim = playing();
    addScore(sim.game, EXTRA_LIFE_AT - 1);
    expect(sim.game.player.lives).toBe(3);
    addScore(sim.game, 1);
    expect(sim.game.player.lives).toBe(4);
    addScore(sim.game, EXTRA_LIFE_AT * 2);
    expect(sim.game.player.lives).toBe(4);
  });

  it('never goes below zero and tracks the high score', () => {
    const sim = playing();
    addScore(sim.game, 300);
    addScore(sim.game, -500);
    expect(sim.game.player.score).toBe(0);
    expect(sim.game.highScore).toBe(300);
  });

  it('pays 10 per second under five minutes', () => {
    expect(timeBonus(0)).toBe(3000);
    expect(timeBonus(secs(100))).toBe(2000);
    expect(timeBonus(secs(299.5))).toBe(10);
    expect(timeBonus(secs(400))).toBe(0);
  });
});

describe('difficulty', () => {
  it('turns up each loop and is capped', () => {
    expect(speedMul(1)).toBe(1);
    expect(speedMul(2)).toBeCloseTo(1.1);
    expect(spawnMul(2)).toBeCloseTo(1.15);
    expect(fireMul(2)).toBeCloseTo(1.15);
    expect(speedMul(50)).toBeLessThanOrEqual(1.5);
    expect(spawnMul(50)).toBeLessThanOrEqual(1.75);
    expect(fireMul(50)).toBeLessThanOrEqual(1.75);
    expect(spawnInterval(3, false, false)).toBeLessThan(spawnInterval(1, false, false));
    expect(spawnInterval(1, true, false)).toBeLessThan(spawnInterval(1, false, false));
    expect(spawnInterval(1, false, true)).toBe(Math.round(spawnInterval(1, false, false) / 2));
    expect(shotInterval(50)).toBeGreaterThanOrEqual(MIN_SHOT_INTERVAL);
    expect(spyCap(false)).toBe(4);
    expect(spyCap(true)).toBe(8);
  });

  it('brings the alarm 20 s sooner each loop, down to a floor', () => {
    expect(alarmFrames(1)).toBe(secs(150));
    expect(alarmFrames(2)).toBe(secs(130));
    expect(alarmFrames(99)).toBe(ALARM_MIN);
  });

  it('sounds the alarm on time', () => {
    const sim = playing();
    sim.game.levelFrames = secs(150) - 2;
    sim.step(1);
    expect(sim.game.alarm).toBe(false);
    sim.step(2);
    expect(sim.game.alarm).toBe(true);
    expect(sim.game.banner?.lines[0]).toBe('ALARM! SECURITY ALERTED');
  });

  it('makes a mall announcement about once a minute, never twice running', () => {
    const sim = playing();
    let last = -1;
    for (let i = 0; i < 12; i++) {
      sim.game.paIn = 1;
      sim.step(1);
      expect(sim.game.lastPa).not.toBe(last);
      last = sim.game.lastPa;
    }
    expect(sim.count('chime')).toBe(12);
  });
});

describe('power-ups', () => {
  it('has one weapon slot, one speed slot, and stacking armour and radar', () => {
    const sim = playing();
    const p = () => sim.game.player.powers;
    givePowerup(sim.game, 'rapid');
    givePowerup(sim.game, 'spread');
    expect(p().weapon?.type).toBe('spread');
    givePowerup(sim.game, 'sneakers');
    givePowerup(sim.game, 'juice');
    expect(p().speed?.type).toBe('juice');
    givePowerup(sim.game, 'vest');
    givePowerup(sim.game, 'radar');
    expect(p()).toMatchObject({ armor: 'vest', radar: true });
    expect(p().weapon?.type).toBe('spread');
  });

  it('times out on schedule', () => {
    const sim = playing();
    const p = () => sim.game.player.powers;
    givePowerup(sim.game, 'rapid');
    givePowerup(sim.game, 'juice');
    givePowerup(sim.game, 'cinnabomb');
    sim.step(secs(6));
    expect(p().star).toBe(0);
    expect(p().speed).not.toBeNull();
    sim.step(secs(6));
    expect(p().speed).toBeNull();
    expect(p().weapon).not.toBeNull();
    sim.step(secs(8));
    expect(p().weapon).toBeNull();
  });

  it('keeps counting inside stores, and stops on the map and pause screens', () => {
    const sim = playing();
    givePowerup(sim.game, 'rapid');
    const left = () => sim.game.player.powers.weapon!.frames;
    for (const button of ['select', 'start'] as const) {
      sim.tap(button);
      const frozen = left();
      const clock = sim.game.levelFrames;
      sim.step(300);
      expect(left()).toBe(frozen);
      expect(sim.game.levelFrames).toBe(clock);
      sim.tap(button);
    }
    sim.game.scene = 'mall';
    const before = left();
    sim.tap('up', 0);
    sim.step(10);
    expect(left()).toBeLessThan(before);
  });

  it('armour absorbs one bullet', () => {
    const sim = playing();
    givePowerup(sim.game, 'pretzel');
    const a = sim.game.mall.agent;
    a.invuln = 0;
    const shoot = (): void => {
      sim.game.mall.bullets.push({ id: 900, owner: 'spy', x: a.x + 0.4, y: a.y + 1.1, vx: -0.125, vy: 0, floor: 5, life: 50, volley: 0 });
      sim.step(5);
    };
    shoot();
    expect(a.mode).toBe('normal');
    expect(sim.game.player.powers.armor).toBeNull();
    a.invuln = 0;
    shoot();
    expect(a.mode).toBe('dying');
  });

  it('cinnabomb makes touching spies fatal to them', async () => {
    const { spawnSpy } = await import('../src/rules/mall/spies');
    const sim = playing();
    givePowerup(sim.game, 'cinnabomb');
    const spy = spawnSpy(sim.game, sim.game.mall.agent.x + 0.3, 5, 'door');
    spy.state = 'idle';
    sim.step(2);
    expect(spy.state).toBe('die');
    expect(sim.game.mall.agent.mode).toBe('normal');
  });

  it('is all lost on death except radar', () => {
    const sim = playing();
    for (const t of ['rapid', 'sneakers', 'radar', 'vest'] as const) givePowerup(sim.game, t);
    sim.game.mall.agent.mode = 'dying';
    sim.game.mall.agent.timer = 0;
    sim.step(100);
    expect(sim.game.player.powers).toEqual({ weapon: null, speed: null, armor: null, radar: true, star: 0 });
  });

  it('1-Up adds a life', () => {
    const sim = playing();
    givePowerup(sim.game, 'oneup');
    expect(sim.game.player.lives).toBe(4);
  });
});
