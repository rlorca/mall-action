import { describe, expect, it } from 'vitest';
import {
  BOOTH_FRAMES, COP_FREEZE_FRAMES, KIOSK_COOLDOWN, MOP_PATCH_FRAMES, MOP_PATCH_HALF, floorY, secs,
} from '../src/core/constants';
import { SHAFTS } from '../src/data/mall';
import { PATCH_HI, PATCH_LO, nearestPackageStore } from '../src/rules/mall/npcs';
import { spawnSpy } from '../src/rules/mall/spies';
import { place, playing } from './helpers';

describe('janitor', () => {
  it('mops now and then, leaving a patch for about ten seconds', () => {
    const sim = playing();
    sim.game.mall.janitor.timer = 1;
    sim.step(secs(1.5) + 3);
    const patch = sim.game.mall.patch!;
    expect(patch).not.toBeNull();
    sim.step(MOP_PATCH_FRAMES + 5);
    expect(sim.game.mall.patch).toBeNull();
  });

  it('never wets a shaft opening', () => {
    for (const x of [PATCH_LO, PATCH_HI]) {
      for (const s of SHAFTS.filter((v) => v.bottom <= 1 && v.top >= 1)) {
        expect(Math.abs(x - s.x)).toBeGreaterThan(MOP_PATCH_HALF + 0.9);
      }
    }
  });

  it('slides whoever walks in: no stopping or turning until off it', () => {
    const sim = playing();
    sim.game.mall.patch = { x: 33, frames: 600 };
    place(sim, 1, 31);
    sim.until((g) => g.mall.agent.slide !== null, ['right'], 60);
    const start = sim.game.mall.agent.x;
    sim.step(10, ['left']);
    expect(sim.game.mall.agent.x).toBeCloseTo(start + 0.625, 3);
    sim.step(10);
    expect(sim.game.mall.agent.x).toBeCloseTo(start + 1.25, 3);
    sim.step(60);
    expect(sim.game.mall.agent.slide).toBeNull();
    expect(sim.game.mall.agent.x).toBeGreaterThanOrEqual(33 + MOP_PATCH_HALF - 0.1);
  });

  it('a jump-kick that lands on it keeps kicking, for 300 points', () => {
    const sim = playing();
    sim.game.mall.patch = { x: 33, frames: 600 };
    place(sim, 1, 30.2);
    sim.step(1, ['right', 'b']).step(37);
    expect(sim.game.mall.agent.slide?.kick).toBe(true);
    const spy = spawnSpy(sim.game, sim.game.mall.agent.x + 0.8, 1, 'door');
    Object.assign(spy, { state: 'recover', timer: -1000, shotIn: 1e9 });
    sim.step(20);
    expect(spy.cause).toBe('slide');
    expect(sim.game.player.score).toBe(300);
  });

  it('lets bullets through', () => {
    const sim = playing();
    place(sim, 1, 30);
    sim.game.mall.janitor.x = 32;
    sim.tap('a', 20);
    expect(sim.game.mall.bullets.some((b) => b.x > 33)).toBe(true);
  });
});

describe('mall walkers', () => {
  it('walk their stretches', () => {
    const sim = playing();
    for (let i = 0; i < 1500; i++) {
      sim.step();
      for (const w of sim.game.mall.walkers) {
        expect(w.x).toBeGreaterThanOrEqual(w.lo - 0.1);
        expect(w.x).toBeLessThanOrEqual(w.hi + 0.1);
      }
    }
  });

  it('block bullets, cost points when shot, and never die', () => {
    const sim = playing();
    place(sim, 2, 3);
    const w = sim.game.mall.walkers[0];
    Object.assign(w, { x: 6, dir: 1 });
    sim.game.player.score = 1000;
    sim.tap('a', 20);
    expect(sim.game.player.score).toBe(800);
    expect(sim.game.mall.walkers).toHaveLength(2);
    expect(sim.game.bubbles.some((b) => b.text === 'HEY!')).toBe(true);
    expect(sim.game.mall.bullets).toHaveLength(0);
  });

  it('just push the agent along', () => {
    const sim = playing();
    const w = sim.game.mall.walkers[0];
    Object.assign(w, { x: 5, dir: 1 });
    place(sim, 2, 5.4);
    sim.step(30);
    expect(sim.game.mall.agent.x).toBeGreaterThan(5.9);
    expect(sim.game.mall.agent.mode).toBe('normal');
  });
});

describe('mall cop', () => {
  const withCop = () => {
    const sim = playing();
    place(sim, 4, 18);
    Object.assign(sim.game.mall.cop, { floor: 4, x: 23, dir: -1, lo: 16, hi: 25, chase: 0, calm: 0 });
    sim.game.player.score = 2000;
    return sim;
  };

  it('chases when you shoot in front of him, freezes you and fines 500', () => {
    const sim = withCop();
    sim.tap('a', 1);
    expect(sim.game.mall.cop.chase).toBeGreaterThan(0);
    expect(sim.count('whistle')).toBe(1);
    expect(sim.game.bubbles.some((b) => b.text === 'HEY! STOP RIGHT THERE!')).toBe(true);
    sim.until((g) => g.mall.agent.mode === 'frozen', [], 300);
    expect(sim.game.player.score).toBe(1500);
    expect(sim.game.player.lives).toBe(3);
    const x = sim.game.mall.agent.x;
    sim.step(COP_FREEZE_FRAMES - 10, ['left']);
    expect(sim.game.mall.agent.x).toBe(x);
    sim.step(20, ['left']);
    expect(sim.game.mall.agent.mode).toBe('normal');
    expect(sim.game.mall.agent.x).toBeLessThan(x);
  });

  it('ignores shots behind his back or far away', () => {
    const behind = withCop();
    behind.game.mall.cop.dir = 1;
    behind.tap('a', 1);
    expect(behind.game.mall.cop.chase).toBe(0);
    const far = withCop();
    far.game.mall.cop.x = 30;
    far.tap('a', 1);
    expect(far.game.mall.cop.chase).toBe(0);
  });

  it('shrugs off bullets', () => {
    const sim = withCop();
    sim.tap('a', 30);
    expect(sim.count('ping')).toBeGreaterThan(0);
  });

  it('gives up after about ten seconds', () => {
    const sim = withCop();
    sim.tap('a', 1);
    place(sim, 3, 18);
    sim.step(secs(10.2));
    expect(sim.game.mall.cop.chase).toBe(0);
  });
});

describe('kiosk and photo booth', () => {
  it('the kiosk shows the nearest package store, then cools down', () => {
    const sim = playing();
    place(sim, 4, 43.6);
    expect(nearestPackageStore(sim.game)).toBe('radio');
    sim.tap('up');
    expect(sim.game.mall.kioskPanel?.store).toBe('radio');
    sim.step(secs(5));
    expect(sim.game.mall.kioskPanel).toBeNull();
    sim.tap('up');
    expect(sim.game.mall.kioskPanel).toBeNull();
    sim.step(KIOSK_COOLDOWN);
    sim.game.stores.radio.cleared = true;
    sim.tap('up');
    expect(sim.game.mall.kioskPanel?.store).toBe('forever');
  });

  it('the booth hides the agent and gives one photo strip per game', () => {
    const sim = playing();
    place(sim, 3, 23.6);
    sim.tap('up');
    expect(sim.game.mall.agent.mode).toBe('booth');
    const spy = spawnSpy(sim.game, 21, 3, 'door');
    sim.step(secs(4));
    expect(sim.count('enemyShot')).toBe(0);
    sim.game.mall.spies = [];
    sim.until((g) => g.mall.agent.mode === 'normal', [], BOOTH_FRAMES);
    expect(sim.game.player.inventory).toEqual(['PHOTO STRIP']);
    expect(sim.game.mall.photo).toBeGreaterThan(0);
    expect(spy).toBeDefined();
    sim.step(5).tap('up', 30).tap('b', 2);
    expect(sim.game.mall.agent.mode).toBe('normal');
    expect(sim.game.player.inventory).toHaveLength(1);
  });
});

describe('fountains', () => {
  it('spray 3 to 5 coins worth 50, then rest for 15 s', () => {
    const sim = playing();
    place(sim, 3, 31);
    sim.tap('a', 30);
    const f = sim.game.mall.fountains.find((v) => v.floor === 3)!;
    expect(f.cooldown).toBeGreaterThan(0);
    const n = sim.game.mall.coins.length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
    sim.tap('a', 30);
    expect(sim.game.mall.coins.length).toBeLessThanOrEqual(n);
    for (let i = 0; i < 400; i++) sim.step(1, i % 160 < 80 ? ['right'] : ['left']);
    expect(sim.game.player.score).toBeGreaterThan(0);
    for (const c of sim.game.mall.coins) expect(c.y).toBeGreaterThanOrEqual(floorY(3));
  });

  it('hides a gold coin about one spray in twenty', () => {
    let gold = 0;
    const trials = 1000;
    for (let seed = 1; seed <= trials; seed++) {
      const sim = playing(seed);
      place(sim, 3, 33);
      sim.tap('a', 14);
      if (sim.game.mall.coins.some((c) => c.gold)) gold++;
    }
    expect(gold / trials).toBeGreaterThan(0.025);
    expect(gold / trials).toBeLessThan(0.085);
  });
});
