import { describe, expect, it } from 'vitest';
import { count, enterStore, finishFade, newGame, place, run, skipArrival, tap } from './helpers';
import { CLEAR_PHASES, CONTINUE_SECONDS, createGame } from '../src/game/game';
import { difficulty } from '../src/game/difficulty';
import { FLOOR_Y, STORES, WAGON } from '../src/game/mall/layout';
import { musicFor } from '../src/game/music';
import type { Game } from '../src/game/types';

function collectAll(g: Game): void {
  for (const s of STORES.filter((x) => x.role === 'target')) g.level!.cleared[s.id] = true;
  g.level!.packages = 6;
}

function die(g: Game): void {
  const L = g.level!;
  L.player.invuln = 0;
  L.bullets.push({ x: L.player.x - 6, y: L.player.y - 13, vx: 2, vy: 0, owner: 'spy', volley: 0 });
  run(g, 4);
  expect(L.player.state).toBe('dying');
  run(g, 100);
}

describe('title and start', () => {
  it('goes from splash to title to the roof with three lives', () => {
    const g = createGame(1);
    expect(g.scene).toBe('splash');
    tap(g, 'a');
    expect(g.scene).toBe('title');
    expect(musicFor(g)).toBe('title');
    tap(g, 'start');
    finishFade(g);
    expect(g.scene).toBe('mall');
    expect(g.level!.arrival?.phase).toBe('zip');
    expect(g.run!.lives).toBe(3);
    expect(g.run!.continues).toBe(3);
  });

  it('zips in, lands, takes a selfie of about 2.5 s and hands over control', () => {
    const g = createGame(1, { skipSplash: true });
    tap(g, 'start');
    finishFade(g);
    const phases: string[] = [];
    let selfie = 0;
    for (let i = 0; i < 600 && g.level!.arrival; i++) {
      run(g, 1);
      const phase = g.level!.arrival?.phase;
      if (phase && phases.at(-1) !== phase) phases.push(phase);
      if (phase === 'selfie') selfie++;
    }
    expect(phases).toEqual(['zip', 'drop', 'land', 'flash', 'selfie']);
    expect(selfie).toBeGreaterThan(130);
    expect(selfie).toBeLessThan(180);
    expect(g.level!.player.y).toBe(FLOOR_Y[0]);
    expect(g.level!.player.floor).toBe(0);
  });

  it('lets any button skip the selfie', () => {
    const g = createGame(1, { skipSplash: true });
    tap(g, 'start');
    finishFade(g);
    for (let i = 0; i < 600 && g.level!.arrival?.phase !== 'selfie'; i++) run(g, 1);
    run(g, 20);
    tap(g, 'b');
    expect(g.level!.arrival).toBeNull();
  });

  it('starts Black Friday after the Konami code, without starting on A', () => {
    const g = createGame(1, { skipSplash: true });
    for (const b of ['up', 'up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'] as const) tap(g, b);
    expect(g.title.blackFriday).toBe(true);
    expect(g.scene).toBe('title');
    expect(g.fade).toBeNull();
    tap(g, 'start');
    finishFade(g);
    expect(g.run!.blackFriday).toBe(true);
  });
});

describe('the getaway car', () => {
  it('will not start while packages are missing', () => {
    const g = newGame();
    place(g, WAGON.x, WAGON.floor);
    g.level!.packages = 4;
    const events = run(g, 1, ['up']);
    expect(count(events, 'buzzer')).toBe(1);
    expect(g.fx.banner?.lines).toEqual(['PACKAGES LEFT: 2']);
    finishFade(g);
    expect(g.scene).toBe('mall');
  });

  it('clears the level exactly once, however often you press', () => {
    const g = newGame();
    collectAll(g);
    place(g, WAGON.x, WAGON.floor);
    for (let i = 0; i < 40; i++) tap(g, 'up');
    expect(g.scene).toBe('clear');
    expect(g.clear!.packages).toBe(6);
    expect(g.run!.score).toBe(1000 + g.clear!.timeBonus);
    expect(g.level!.exited).toBe(true);
  });

  it('shows the tally, the paper and a post, then starts a harder loop', () => {
    const g = newGame();
    collectAll(g);
    place(g, WAGON.x, WAGON.floor);
    tap(g, 'up');
    finishFade(g);
    expect(musicFor(g)).toBe('clear');
    expect(g.clear!.phase).toBe('tally');
    run(g, CLEAR_PHASES.tally + 1);
    expect(g.clear!.phase).toBe('paper');
    expect(g.clear!.headline.length).toBeGreaterThan(0);
    run(g, 30);
    tap(g, 'start');
    expect(g.clear!.phase).toBe('post');
    run(g, 30);
    tap(g, 'start');
    finishFade(g);
    expect(g.scene).toBe('mall');
    expect(g.run!.loop).toBe(2);
    expect(g.level!.packages).toBe(0);
    expect(g.level!.cleared).toEqual({});
    expect(difficulty(g.run!.loop, false, false).spySpeed).toBeGreaterThan(difficulty(1, false, false).spySpeed);
  });
});

describe('continues', () => {
  it('counts down from 9 with one beep a second', () => {
    const g = newGame();
    g.run!.lives = 1;
    place(g, 300, 1);
    die(g);
    expect(g.scene).toBe('continue');
    const events = run(g, CONTINUE_SECONDS * 60 - 30);
    expect(count(events, 'beep')).toBeGreaterThanOrEqual(8);
    expect(count(events, 'beep')).toBeLessThanOrEqual(10);
    run(g, 60);
    expect(g.scene).toBe('gameover');
  });

  it('gives three fresh lives where you fell, keeping score, packages and loop', () => {
    const g = newGame();
    g.run!.lives = 1;
    g.run!.score = 4321;
    g.run!.loop = 3;
    g.level!.packages = 2;
    g.run!.powers.radar = true;
    g.run!.powers.weapon = { kind: 'rapid', t: 900 };
    place(g, 300, 2);
    die(g);
    run(g, 40);
    tap(g, 'start');
    expect(g.scene).toBe('mall');
    expect([g.run!.lives, g.run!.score, g.run!.loop, g.level!.packages]).toEqual([3, 4321, 3, 2]);
    expect(g.run!.continues).toBe(2);
    expect(g.run!.powers).toEqual({ weapon: null, armor: false, speed: null, radar: false, star: 0 });
    expect(g.level!.player.floor).toBe(2);
    expect(g.level!.player.x).toBe(300);
  });

  it('allows three per game, then closes the mall', () => {
    const g = newGame();
    for (let i = 0; i < 3; i++) {
      g.run!.lives = 1;
      die(g);
      expect(g.scene).toBe('continue');
      run(g, 40);
      tap(g, 'start');
    }
    expect(g.run!.continues).toBe(0);
    g.run!.lives = 1;
    g.run!.score = 700;
    die(g);
    expect(g.scene).toBe('gameover');
    expect(g.over!.phase).toBe('closing');
    run(g, 340);
    expect(g.over!.phase).toBe('final');
    expect(musicFor(g)).toBe('gameover');
    run(g, 80);
    tap(g, 'start');
    finishFade(g);
    expect(g.scene).toBe('title');
    expect(g.hiScore).toBe(700);
    expect(g.run).toBeNull();
  });

  it('continues inside a store when that is where you fell', () => {
    const g = newGame();
    enterStore(g, 'radioshock');
    g.run!.lives = 1;
    g.store!.bullets.push({ x: g.store!.x - 4, y: g.store!.y - 1, vx: 2, vy: 0, owner: 'guard', shoe: false });
    run(g, 100);
    expect(g.scene).toBe('continue');
    run(g, 40);
    tap(g, 'start');
    expect(g.scene).toBe('store');
    expect(g.store!.death).toBe(0);
    expect(g.run!.lives).toBe(3);
  });
});

describe('determinism', () => {
  it('replays the same game from the same seed and inputs', () => {
    const play = () => {
      const g = createGame(99, { skipSplash: true });
      tap(g, 'start');
      finishFade(g);
      skipArrival(g);
      for (let i = 0; i < 1500; i++) run(g, 1, i % 90 < 45 ? ['right'] : i % 7 === 0 ? ['a'] : ['left']);
      return JSON.stringify([g.run, g.level]);
    };
    expect(play()).toBe(play());
  });
});
