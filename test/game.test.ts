import { describe, expect, it } from 'vitest';
import { PA_LINES } from '../src/game/copy';
import { CLEAR_PHASES, Game } from '../src/game/game';
import { KONAMI, KonamiDetector } from '../src/game/konami';
import { WAGON } from '../src/game/layout';
import { DURATION, activeTimed, grantPower, losePowers, maxBullets, newPowers, tickPowers, walkFactor } from '../src/game/powerups';
import { EXTRA_LIFE_AT, addScore, newRun, timeBonus, type Ctx } from '../src/game/run';
import { Rng } from '../src/core/rng';
import { Surface } from '../src/core/surface';
import { render } from '../src/render';
import { Autopilot } from '../tools/autopilot';
import { BTN, at, hold, inStore, playing, press, run, sounds } from './helpers';

const { UP, DOWN, LEFT, RIGHT, A, B } = BTN;
const ctx = (): Ctx => ({ rng: new Rng(1), run: newRun(false, 0), events: [] });

describe('Konami code', () => {
  const enter = (k: KonamiDetector, seq: readonly number[]): boolean => seq.map((b) => { const hit = k.feed(b); k.feed(0); return hit; }).some(Boolean);
  it('is recognised, also with extra leading Ups', () => {
    for (let extra = 0; extra < 6; extra++) expect(enter(new KonamiDetector(), [...new Array<number>(extra).fill(UP), ...KONAMI])).toBe(true);
  });
  it('is not fooled by near misses', () => {
    expect(enter(new KonamiDetector(), [UP, UP, DOWN, DOWN, LEFT, RIGHT, LEFT, RIGHT, A, B])).toBe(false);
    expect(enter(new KonamiDetector(), KONAMI.slice(1))).toBe(false);
  });
  it('starts a Black Friday game', () => {
    const g = new Game(1);
    for (const b of KONAMI) { g.step(press(b)); g.step(hold(0)); }
    expect(g.blackFriday).toBe(true);
    g.step(press(BTN.START));
    run(g, 40);
    expect(g.scene).toBe('mall');
    expect(g.run.blackFriday).toBe(true);
  });
});

describe('score and lives', () => {
  it('gives one extra life at 20,000', () => {
    const c = ctx();
    addScore(c, EXTRA_LIFE_AT - 1);
    expect(c.run.lives).toBe(3);
    addScore(c, 1);
    addScore(c, 50000);
    expect(c.run.lives).toBe(4);
  });
  it('never goes below zero and tracks the high score', () => {
    const c = ctx();
    addScore(c, 300);
    addScore(c, -500);
    expect([c.run.score, c.run.high]).toEqual([0, 300]);
  });
  it('pays 10 a second under 300 s', () => {
    expect(timeBonus(100 * 60)).toBe(2000);
    expect(timeBonus(400 * 60)).toBe(0);
  });
});

describe('power-ups', () => {
  it('one weapon at a time; armour, speed and radar stack', () => {
    const p = newPowers();
    for (const id of ['rapid', 'armor', 'sneakers', 'radar', 'spread'] as const) grantPower(p, id);
    expect(p).toMatchObject({ weapon: 'spread', armor: true, speed: 'sneakers', radar: true });
    grantPower(p, 'juice');
    expect(p.speed).toBe('juice');
    expect(walkFactor(p)).toBe(1.5);
    expect(maxBullets({ ...p, weapon: 'rapid' })).toBe(4);
  });
  it('run for their stated time', () => {
    expect(DURATION).toEqual({ rapid: 1200, spread: 1200, sneakers: 1200, cinnabomb: 360, juice: 720 });
    const p = newPowers();
    grantPower(p, 'cinnabomb');
    for (let i = 0; i < 359; i++) tickPowers(p);
    expect(p.cinna).toBe(1);
    expect(activeTimed(p)?.id).toBe('cinnabomb');
    tickPowers(p);
    expect(activeTimed(p)).toBeNull();
  });
  it('death leaves only the radar', () => {
    const p = newPowers();
    for (const id of ['rapid', 'armor', 'sneakers', 'radar', 'cinnabomb'] as const) grantPower(p, id);
    losePowers(p);
    expect(p).toEqual({ ...newPowers(), radar: true });
  });
  it('timers run in stores but not in the map or pause screens', () => {
    const { g } = inStore('kgb');
    grantPower(g.run.power, 'rapid');
    run(g, 100);
    expect(g.run.power.weaponT).toBe(1100);
    for (const b of [BTN.SELECT, BTN.START]) {
      const t = g.run.power.weaponT;
      const level = g.run.levelT;
      g.step(press(b));
      expect(g.overlay).toBe(b === BTN.SELECT ? 'map' : 'pause');
      run(g, 300);
      expect([g.run.power.weaponT, g.run.levelT]).toEqual([t, level]);
      g.step(press(b));
      expect(g.overlay).toBe('none');
    }
  });
  it('Cinnabomb makes contact fatal for spies', () => {
    const g = at(300, 2);
    grantPower(g.run.power, 'cinnabomb');
    g.mall.addSpy(303, 2, 1).state = 'walk';
    run(g, 3);
    expect([g.mall.p.mode, g.run.score]).toEqual(['play', 100]);
  });
});

describe('scene flow', () => {
  it('the alarm goes off after 150 s, counting time in stores', () => {
    const { g } = inStore('kgb');
    g.run.levelT = 150 * 60 - 5;
    const ev = run(g, 10);
    expect(g.run.alarm).toBe(true);
    expect(sounds(ev, 'alarm')).toBe(1);
    g.scene = 'mall';
    expect(g.music).toBe('alarm');
  });
  it('PA announcements come about once a minute, never twice in a row', () => {
    const g = playing(3);
    let last = '';
    let n = 0;
    for (let i = 0; i < 3600 * 6; i++) {
      if (i === 0) g.run.paT = 3600;
      g.run.levelT = 0;
      g.mall.p.inv = 50;
      run(g, 1);
      const b = g.run.banner;
      if (b?.kind !== 'pa' || b.t !== 0) continue;
      const text = b.lines.join(' ');
      expect(PA_LINES as readonly string[]).toContain(text);
      expect(text).not.toBe(last);
      last = text;
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(5);
  });
  it('continues: three per game, keeping score, packages and loop', () => {
    const g = at(300, 2);
    Object.assign(g.run, { score: 5000, packages: 3, loop: 2, lives: 1 });
    g.run.power.radar = true;
    for (let left = 3; left > 0; left--) {
      g.run.lives = 1;
      g.mall.p.inv = 0;
      g.mall.hurt();
      const ev = run(g, 90);
      expect(g.scene).toBe('continue');
      expect(sounds(ev, 'countdown')).toBe(1);
      expect(g.run.continues).toBe(left);
      g.step(press(BTN.START));
      expect(g.scene).toBe('mall');
      expect(g.run).toMatchObject({ score: 5000, packages: 3, loop: 2, lives: 3, continues: left - 1 });
      expect(g.run.power).toEqual(newPowers());
      expect(Math.round(g.mall.p.x)).toBe(300);
      run(g, 1);
    }
    g.run.lives = 1;
    g.mall.p.inv = 0;
    g.mall.hurt();
    run(g, 90);
    expect(g.scene).toBe('gameover');
  });
  it('the countdown beeps every second from 9 and ends in game over, then the title', () => {
    const g = at(300, 2);
    g.run.score = g.run.high = 1234;
    g.run.lives = 1;
    g.mall.hurt();
    const ev = run(g, 81);
    expect(g.scene).toBe('continue');
    for (let i = 0; i < 700 && g.scene === 'continue'; i++) ev.push(...g.step(hold(0)));
    expect(sounds(ev, 'countdown')).toBe(10);
    expect(g.scene).toBe('gameover');
    run(g, 1000);
    expect(g.scene).toBe('title');
    expect(g.run.high).toBe(1234);
    g.newGame();
    expect(g.run.high).toBe(1234);
    expect(g.run.score).toBe(0);
  });
  it('a continue inside a store resumes in the store', () => {
    const { g, s } = inStore('kgb');
    g.run.lives = 1;
    s.hurt();
    run(g, 100);
    expect(g.scene).toBe('continue');
    g.step(press(BTN.START));
    expect(g.scene).toBe('store');
    expect(s.a.dying).toBe(0);
  });
  it('level clear pays 1000 plus time, runs its four scenes and starts a harder loop', () => {
    const g = at(WAGON.x, 5);
    g.run.packages = 6;
    g.run.levelT = 100 * 60;
    g.run.inventory.push('PET ROCK');
    g.step(press(UP));
    expect(g.run.score).toBe(3000);
    const phases: string[] = [];
    const total = Object.values(CLEAR_PHASES).reduce((a, b) => a + b, 0);
    for (let i = 0; i < total + 60; i++) { if (g.clear && phases.at(-1) !== g.clear.phase) phases.push(g.clear.phase); run(g, 1); }
    expect(phases).toEqual(['drive', 'tally', 'news', 'post']);
    expect(g.scene).toBe('mall');
    expect(g.run).toMatchObject({ loop: 2, packages: 0, alarm: false, inventory: ['PET ROCK'] });
    expect([...g.run.stores.values()].some((s) => s.cleared)).toBe(false);
  });
  it('Start skips through level clear', () => {
    const g = at(WAGON.x, 5);
    g.run.packages = 6;
    g.step(press(UP));
    let n = 0;
    while (g.run.loop === 1 && n < 400) { g.step(n % 15 ? hold(0) : press(BTN.START)); n++; }
    expect(n).toBeLessThan(120);
  });
});

describe('whole games', () => {
  /** Plays until the loop counter reaches `loops`, or gives up. */
  const play = (seed: number, loops: number, maxFrames: number): { g: Game; frames: number; deaths: number; firstPackageDeaths: number } => {
    const g = new Game(seed);
    const bot = new Autopilot(g);
    let frames = 0;
    let deaths = 0;
    let firstPackageDeaths = -1;
    while (g.run.loop < loops && frames < maxFrames && !(g.scene === 'title' && frames > 100)) {
      for (const e of g.step(bot.next())) {
        if (e.t === 'died') deaths++;
        if (e.t === 'package' && firstPackageDeaths < 0) firstPackageDeaths = deaths;
      }
      frames++;
    }
    return { g, frames, deaths, firstPackageDeaths };
  };
  it('a simple bot can finish loop 1 on any seed, so nothing softlocks', () => {
    const stuck: string[] = [];
    let clean = 0;
    let total = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const r = play(seed, 2, 60 * 60 * 12);
      total += r.deaths;
      if (r.firstPackageDeaths === 0) clean++;
      if (r.g.run.loop < 2) stuck.push(seed + ': ' + r.g.scene + ' pkg ' + r.g.run.packages + ' deaths ' + r.deaths + ' frames ' + r.frames + ' at ' + Math.round(r.g.mall.p.x) + ',' + r.g.mall.pFloor + ' ' + (r.g.store?.def.id ?? ''));
    }
    expect(stuck).toEqual([]);
    // Fairness on loop 1: the first package without dying, most of the time, even for a bot with no finesse.
    expect(clean).toBeGreaterThanOrEqual(24);
    expect(total / 30).toBeLessThan(4);
  }, 60_000);
  it('the same seed and input replay identically', () => {
    const trace = (seed: number): string => { const { g, frames } = play(seed, 2, 6000); return JSON.stringify([frames, g.run.score, g.mall.p, g.mall.spies, g.mall.cars, [...g.run.stores.values()]]); };
    expect(trace(5)).toBe(trace(5));
    expect(trace(5)).not.toBe(trace(6));
  });
  it('rendering never changes the game and never throws, in any scene', () => {
    const a = new Game(9);
    const b = new Game(9);
    const [pa, pb] = [new Autopilot(a), new Autopilot(b)];
    const g = new Surface(256, 240);
    const scenes = new Set<string>();
    for (let i = 0; i < 20000; i++) {
      a.step(pa.next());
      b.step(pb.next());
      if (i % 7 === 0) { render(g, a, i); scenes.add(a.scene); }
    }
    expect(JSON.stringify(a.mall.p)).toBe(JSON.stringify(b.mall.p));
    expect(a.run.score).toBe(b.run.score);
    expect(scenes.has('store')).toBe(true);
    for (const c of g.pix) expect(c).toBeLessThan(64);
  }, 30_000);
  it('survives random button mashing', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const g = new Game(seed);
      const rng = new Rng(seed * 77);
      let held = 0;
      for (let i = 0; i < 15000; i++) {
        const before = held;
        if (rng.chance(0.12)) held ^= [UP, DOWN, LEFT, RIGHT, A, B, BTN.SELECT, BTN.START][rng.int(8)]!;
        g.step({ held, pressed: held & ~before });
        const { p } = g.mall;
        expect(Number.isFinite(p.x) && p.x >= 0 && p.x <= 768 && p.y > 0 && p.y <= 340, seed + ':' + i + ' ' + p.x + ',' + p.y + ' ' + p.mode).toBe(true);
      }
    }
  }, 30_000);
});
