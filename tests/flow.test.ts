import { describe, expect, it } from 'vitest';
import { Btn } from '../src/core/input';
import { KONAMI, konamiMatched, musicFor, newGameState, stepGame, toTitle, humOn } from '../src/game/game';
import { floorY, SHAFTS } from '../src/game/layout';
import { killPlayer } from '../src/game/mall';
import { createRoom } from '../src/game/room';
import {
  EXTRA_LIFE_AT, POWER_FRAMES, addScore, applyPower, difficulty, emptyPower, losePowerOnDeath, tickPower, timeBonus,
} from '../src/game/rules';
import { splashInfo, SPLASH_TIMING, SPLASH_WORD } from '../src/splash/flickersoft';
import { NONE, placePlayer, playing, press, run, hold } from './helpers';

describe('scoring & difficulty', () => {
  it('extra life exactly once at 20,000', () => {
    const g = playing();
    const lives = g.lives;
    addScore(g, EXTRA_LIFE_AT - 10);
    expect(g.lives).toBe(lives);
    addScore(g, 20);
    expect(g.lives).toBe(lives + 1);
    addScore(g, EXTRA_LIFE_AT);
    expect(g.lives).toBe(lives + 1);
    expect(g.hiScore).toBe(g.score);
  });
  it('scores never go negative; time bonus is 10 per second under 300 s', () => {
    const g = playing();
    g.score = 100;
    addScore(g, -500);
    expect(g.score).toBe(0);
    expect(timeBonus(60 * 100)).toBe(2000);
    expect(timeBonus(60 * 400)).toBe(0);
  });
  it('loops get harder (~10% speed, ~15% spawns & shots, alarm 20 s sooner), all capped', () => {
    const d1 = difficulty(1, false, false), d2 = difficulty(2, false, false), d99 = difficulty(99, false, false);
    expect(d2.spySpeed / d1.spySpeed).toBeCloseTo(1.1, 2);
    expect(d1.spawnInterval / d2.spawnInterval).toBeCloseTo(1.15, 1);
    expect(d1.shootInterval / d2.shootInterval).toBeCloseTo(1.15, 1);
    expect(d1.alarmAt - d2.alarmAt).toBe(20 * 60);
    expect(d1.alarmAt).toBe(150 * 60);
    expect(d99.shootInterval).toBeGreaterThanOrEqual(60);
    expect(d99.spySpeed).toBeLessThanOrEqual(d1.spySpeed * 1.6 + 1e-9);
    expect(d99.alarmAt).toBeGreaterThanOrEqual(60 * 60);
    expect(difficulty(1, true, false).spySpeed / d1.spySpeed).toBeCloseTo(1.25, 2);
    const bf = difficulty(1, false, true);
    expect(bf.spyCap).toBe(8);
    expect(d1.spawnInterval / bf.spawnInterval).toBeCloseTo(2, 1);
  });
});

describe('power-ups', () => {
  it('one weapon slot; armour, speed and radar stack', () => {
    const g = playing();
    applyPower(g, 'rapid');
    applyPower(g, 'spread');
    expect(g.power.weapon?.kind).toBe('spread');
    applyPower(g, 'armor');
    applyPower(g, 'sneakers');
    applyPower(g, 'radar');
    expect(g.power.armor && g.power.radar && g.power.speed?.kind === 'sneakers').toBe(true);
    applyPower(g, 'juli');
    expect(g.power.speed?.kind).toBe('juli');
    const l0 = g.lives;
    applyPower(g, 'oneup');
    expect(g.lives).toBe(l0 + 1);
  });
  it('timers run out; on death everything but radar is lost', () => {
    const p = emptyPower();
    const g = playing();
    g.power = p;
    applyPower(g, 'rapid');
    applyPower(g, 'radar');
    applyPower(g, 'pretzel');
    for (let i = 0; i < POWER_FRAMES.rapid; i++) tickPower(p);
    expect(p.weapon).toBe(null);
    applyPower(g, 'cinnabomb');
    losePowerOnDeath(p);
    expect(p.radar).toBe(true);
    expect(p.armor || p.invincible > 0 || p.weapon !== null).toBe(false);
  });
  it('timers keep running inside stores but stop on the map / pause screens', () => {
    const g = playing();
    applyPower(g, 'spread');
    const l = g.level!;
    l.room = createRoom(g, 'radioshock');
    l.room.guards = [];
    g.scene = 'store';
    const t0 = g.power.weapon!.t;
    run(g, 60, NONE);
    expect(g.power.weapon!.t).toBe(t0 - 60);
    stepGame(g, press(Btn.Select));
    expect(g.overlay).toBe('map');
    const t1 = g.power.weapon!.t;
    const time1 = l.time;
    run(g, 120, NONE);
    expect(g.power.weapon!.t).toBe(t1);
    expect(l.time).toBe(time1);
    stepGame(g, press(Btn.Select));
    stepGame(g, press(Btn.Start));
    expect(g.overlay).toBe('pause');
    run(g, 60, NONE);
    expect(g.power.weapon!.t).toBe(t1);
  });
  it('armour absorbs one bullet', () => {
    const g = playing();
    g.level!.spies = [];
    placePlayer(g, 200, floorY(1));
    applyPower(g, 'armor');
    expect(killPlayer(g, 'shot', true)).toBe(false);
    expect(g.power.armor).toBe(false);
    g.level!.player.invuln = 0;
    expect(killPlayer(g, 'shot', true)).toBe(true);
  });
});

describe('Konami code', () => {
  const U = Btn.Up, D = Btn.Down, L = Btn.Left, R = Btn.Right;
  it('matches the sequence, also with extra leading Ups', () => {
    expect(konamiMatched([...KONAMI])).toBe(true);
    expect(konamiMatched([U, U, U, U, ...KONAMI])).toBe(true);
    expect(konamiMatched([U, U, U, D, D, L, R, L, R, Btn.B, Btn.A])).toBe(true);
    expect(konamiMatched([U, D, D, L, R, L, R, Btn.B, Btn.A])).toBe(false);
  });
  it('on the title screen it turns on Black Friday Mode for the next game', () => {
    const g = newGameState(1);
    toTitle(g);
    for (const k of [U, U, U, ...KONAMI]) {
      stepGame(g, press(k));
      stepGame(g, NONE);
    }
    expect(g.title.blackFriday).toBe(true);
    stepGame(g, press(Btn.Start));
    expect(g.mode).toBe('play');
    expect(g.blackFriday).toBe(true);
  });
});

describe('game flow', () => {
  it('splash -> title (any button skips)', () => {
    const g = newGameState(1);
    run(g, 10, NONE);
    expect(g.mode).toBe('splash');
    stepGame(g, press(Btn.A));
    expect(g.mode).toBe('title');
    const g2 = newGameState(1);
    run(g2, SPLASH_TIMING.done + 2, NONE);
    expect(g2.mode).toBe('title');
  });
  it('losing the last life offers a continue: 3 fresh lives where you fell, score kept, power-ups reset', () => {
    const g = playing();
    const l = g.level!;
    l.spies = [];
    l.spawnT = 1e9;
    placePlayer(g, 200, floorY(1));
    g.score = 1234;
    l.packages = 2;
    g.lives = 1;
    applyPower(g, 'radar');
    killPlayer(g, 'shot');
    run(g, 120, NONE);
    expect(g.mode).toBe('continue');
    expect(g.cont!.n).toBe(9);
    stepGame(g, press(Btn.Start));
    expect(g.mode).toBe('play');
    expect(g.lives).toBe(3);
    expect(g.continues).toBe(2);
    expect(g.score).toBeGreaterThanOrEqual(1234);
    expect(l.packages).toBe(2);
    expect(g.power.radar).toBe(false);
    expect(l.player.mode).toBe('normal');
  });
  it('the continue countdown beeps once per second and runs out into game over -> title', () => {
    const g = playing();
    g.lives = 1;
    g.level!.spies = [];
    g.level!.spawnT = 1e9;
    placePlayer(g, 200, floorY(1));
    killPlayer(g, 'shot');
    run(g, 120, NONE);
    let beeps = 0;
    for (let i = 0; i < 700 && g.mode === 'continue'; i++) {
      stepGame(g, NONE);
      beeps += g.events.filter((e) => e.id === 'beep').length;
    }
    expect(beeps).toBeGreaterThanOrEqual(8);
    expect(g.mode).toBe('gameover');
    run(g, 700, NONE);
    expect(g.mode).toBe('title');
  });
  it('3 continues per game, then game over', () => {
    const g = playing();
    g.level!.spawnT = 1e9;
    for (let c = 0; c < 4; c++) {
      g.lives = 1;
      g.level!.spies = [];
      placePlayer(g, 200, floorY(1));
      g.level!.player.invuln = 0;
      killPlayer(g, 'shot');
      run(g, 120, NONE);
      if (c < 3) {
        expect(g.mode).toBe('continue');
        stepGame(g, press(Btn.Start));
      } else expect(g.mode).toBe('gameover');
    }
  });
  it('level clear: tally, newspaper, post, then loop 2 starts harder', () => {
    const g = playing();
    const l = g.level!;
    l.spies = [];
    l.packages = 6;
    placePlayer(g, 410, floorY(5));
    stepGame(g, press(Btn.Up));
    run(g, 80, NONE);
    expect(g.mode).toBe('levelclear');
    expect(g.clear!.phase).toBe('drive');
    stepGame(g, press(Btn.Start));
    expect(g.clear!.phase).toBe('news');
    stepGame(g, press(Btn.Start));
    expect(g.clear!.phase).toBe('post');
    stepGame(g, press(Btn.Start));
    expect(g.mode).toBe('play');
    expect(g.loop).toBe(2);
    expect(g.level!.packages).toBe(0);
  });
});

describe('music selection', () => {
  it('title / mall ambient / elevator muzak / alarm / store songs', () => {
    const g = newGameState(1);
    toTitle(g);
    expect(musicFor(g)).toBe('title');
    const p = playing();
    p.level!.spies = [];
    placePlayer(p, 200, floorY(1));
    expect(musicFor(p)).toBe('mall');
    p.level!.alarm = true;
    expect(musicFor(p)).toBe('alarm');
    p.level!.cars[0].y = floorY(1);
    placePlayer(p, SHAFTS[0].x + 12, floorY(1));
    stepGame(p, NONE);
    expect(musicFor(p)).toBe('elevator');
    stepGame(p, hold(Btn.Down));
    expect(humOn(p)).toBe(true);
    p.level!.room = createRoom(p, 'kgb');
    p.scene = 'store';
    expect(musicFor(p)).toBe('store_kgb');
  });
});

describe('FLICKERSOFT splash', () => {
  it('letters flicker on alternate frames, neighbours out of phase, then settle with one jingle', () => {
    const T = SPLASH_TIMING;
    const f = T.flickerStart + 2;
    const a = splashInfo(f).letters, b = splashInfo(f + 1).letters;
    for (let i = 0; i < SPLASH_WORD.length; i++) {
      expect(a[i]).toBe(!b[i]);
      if (i > 0) expect(a[i]).toBe(!a[i - 1]);
    }
    expect(T.settle - T.flickerStart).toBeGreaterThanOrEqual(50);
    expect(T.settle - T.flickerStart).toBeLessThanOrEqual(70);
    expect(splashInfo(T.settle).letters.every(Boolean)).toBe(true);
    let jingles = 0;
    for (let i = 1; i <= T.done; i++) if (splashInfo(i).jingle) jingles++;
    expect(jingles).toBe(1);
    expect(splashInfo(T.presents).presents).toBe(true);
    expect(T.done).toBeGreaterThanOrEqual(170);
    expect(T.done).toBeLessThanOrEqual(200);
  });
});
