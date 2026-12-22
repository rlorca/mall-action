import { describe, expect, it } from 'vitest';
import { addSpy, count, newGame, place, run, tap } from './helpers';
import { FLOOR_Y, SHAFTS, SHAFT_IDS, SHAFT_W, WALKER_FLOOR, WET_HALF, JANITOR_FLOOR, BOOTH, FOUNTAINS, KIOSKS } from '../src/game/mall/layout';

describe('janitor and wet floor', () => {
  it('mops patches with a sign that never reach a shaft opening', () => {
    const g = newGame();
    const L = g.level!;
    L.janitor.next = 30;
    let patches = 0;
    for (let i = 0; i < 6000; i++) {
      run(g, 1);
      place(g, 104, 0);
      for (const w of L.wet) {
        patches++;
        for (const id of SHAFT_IDS) {
          const s = SHAFTS[id];
          if (JANITOR_FLOOR < s.top || JANITOR_FLOOR > s.bottom) continue;
          expect(w.x + WET_HALF <= s.x || w.x - WET_HALF >= s.x + SHAFT_W).toBe(true);
        }
      }
    }
    expect(patches).toBeGreaterThan(0);
  });

  it('dries after about ten seconds', () => {
    const g = newGame();
    g.level!.wet.push({ x: 480, t: 600 });
    run(g, 599);
    expect(g.level!.wet).toHaveLength(1);
    run(g, 2);
    expect(g.level!.wet).toHaveLength(0);
  });

  it('makes you slide until you are off it, with no stopping or turning', () => {
    const g = newGame();
    const L = g.level!;
    L.janitor.x = 700;
    L.wet.push({ x: 480, t: 600 });
    place(g, 450, 4);
    run(g, 8, ['right']);
    expect(L.player.slide).toBe(1);
    const x = L.player.x;
    run(g, 10, ['left']);
    expect(L.player.x).toBe(x + 10);
    run(g, 60);
    expect(L.player.slide).toBe(0);
    expect(L.player.x).toBeGreaterThan(480 + WET_HALF);
    expect(L.player.x).toBeLessThan(480 + WET_HALF + 4);
  });

  it('keeps a jump-kick going through a slide, worth 300', () => {
    const g = newGame();
    const L = g.level!;
    L.janitor.x = 700;
    L.wet.push({ x: 470, t: 600 });
    place(g, 430, 4);
    run(g, 1, ['right', 'b']);
    let guard = 0;
    while (L.player.state === 'air' && guard++ < 60) run(g, 1);
    expect(L.player.slide).toBe(1);
    expect(L.player.kick).toBe(true);
    const spy = addSpy(g, L.player.x + 12, 4);
    run(g, 6);
    expect(spy.state).toBe('die');
    expect(g.run!.score).toBe(300);
  });

  it('lets bullets pass through the janitor', () => {
    const g = newGame();
    const L = g.level!;
    L.janitor.x = 460;
    L.janitor.mop = 500;
    place(g, 430, 4);
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    run(g, 12);
    expect(L.bullets[0]!.x).toBeGreaterThan(470);
  });
});

describe('mall walkers', () => {
  it('block bullets, say HEY, cost points and never die', () => {
    const g = newGame();
    const L = g.level!;
    const w = L.walkers[0]!;
    g.run!.score = 1000;
    place(g, w.x - 40, WALKER_FLOOR);
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    run(g, 25);
    expect(g.run!.score).toBe(800);
    expect(g.fx.bubbles.some((b) => b.text === 'HEY!')).toBe(true);
    expect(L.walkers).toHaveLength(2);
    expect(L.bullets.filter((b) => b.owner === 'player')).toHaveLength(0);
  });

  it('block spy bullets too', () => {
    const g = newGame();
    const L = g.level!;
    const w = L.walkers[0]!;
    place(g, w.x + 40, WALKER_FLOOR);
    L.bullets.push({ x: w.x - 20, y: FLOOR_Y[WALKER_FLOOR]! - 14, vx: 2, vy: 0, owner: 'spy', volley: 0 });
    run(g, 20);
    expect(L.player.state).toBe('ground');
    expect(L.bullets).toHaveLength(0);
  });

  it('just push you along when you touch them', () => {
    const g = newGame();
    const L = g.level!;
    const w = L.walkers[0]!;
    w.dir = 1;
    place(g, w.x + 4, WALKER_FLOOR);
    const before = L.player.x;
    run(g, 20);
    expect(L.player.x).toBeGreaterThan(before + 8);
    expect(L.player.state).toBe('ground');
  });
});

describe('mall cop', () => {
  const setup = () => {
    const g = newGame();
    const L = g.level!;
    Object.assign(L.cop, { floor: 4, x: 300, a: 250, b: 350, dir: -1, cool: 0, chase: 0 });
    g.run!.score = 2000;
    place(g, 250, 4);
    return { g, L };
  };

  it('chases you for shooting in front of him, then detains you for 3 s and 500 points', () => {
    const { g, L } = setup();
    const events = [...run(g, 1, ['right']), ...run(g, 1, ['a'])];
    expect(count(events, 'whistle')).toBe(1);
    expect(g.fx.bubbles.some((b) => b.text === 'HEY! STOP RIGHT THERE!')).toBe(true);
    let guard = 0;
    while (L.player.frozen === 0 && guard++ < 200) run(g, 1);
    expect(L.player.frozen).toBeGreaterThan(170);
    expect(g.run!.score).toBe(1500);
    expect(g.run!.lives).toBe(3);
    const x = L.player.x;
    run(g, 100, ['left']);
    expect(L.player.x).toBe(x);
    run(g, 100, ['left']);
    expect(L.player.x).toBeLessThan(x);
  });

  it('does not care when you shoot behind his back', () => {
    const { g, L } = setup();
    L.cop.dir = 1;
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    expect(L.cop.chase).toBe(0);
  });

  it('shrugs off bullets with his helmet', () => {
    const { g, L } = setup();
    L.cop.cool = 1e9;
    run(g, 1, ['right']);
    const events = [...run(g, 1, ['a']), ...run(g, 30)];
    expect(count(events, 'ping')).toBeGreaterThan(0);
    expect(L.bullets).toHaveLength(0);
    expect(L.cop.floor).toBe(4);
  });
});

describe('kiosk, photo booth and fountain', () => {
  it('shows the nearest package store and then cools down for 20 s', () => {
    const g = newGame();
    const L = g.level!;
    const kiosk = KIOSKS[0]!;
    place(g, kiosk.x, kiosk.floor);
    tap(g, 'up');
    expect(L.kiosk?.store).toBe('radioshock');
    run(g, 300);
    expect(L.kiosk).toBeNull();
    tap(g, 'up');
    expect(L.kiosk).toBeNull();
    run(g, 20 * 60);
    tap(g, 'up');
    expect(L.kiosk).not.toBeNull();
  });

  it('hides you in the booth for up to 5 s and hands out one photo strip per game', () => {
    const g = newGame();
    const L = g.level!;
    place(g, BOOTH.x, BOOTH.floor);
    tap(g, 'up');
    expect(L.player.state).toBe('booth');
    const spy = addSpy(g, BOOTH.x + 60, BOOTH.floor, { cool: 0, age: 500 });
    run(g, 120);
    expect(spy.state).not.toBe('aim');
    expect(L.bullets).toHaveLength(0);
    L.spies = [];
    run(g, 200);
    expect(L.player.state).toBe('ground');
    expect(g.run!.inventory).toEqual(['PHOTO STRIP']);
    tap(g, 'up');
    run(g, 320);
    expect(g.run!.inventory).toEqual(['PHOTO STRIP']);
  });

  it('sprays 3 to 5 coins worth 50 each, then rests for 15 s', () => {
    const g = newGame(4);
    const L = g.level!;
    const f = FOUNTAINS[0]!;
    place(g, f.x - 50, f.floor);
    run(g, 1, ['right']);
    run(g, 1, ['a']);
    run(g, 16);
    const n = L.coins.length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
    run(g, 1, ['a']);
    run(g, 16);
    expect(L.coins.length).toBeLessThanOrEqual(n);
    const gold = L.coins.filter((c) => c.gold).length;
    const lives = g.run!.lives;
    for (const c of L.coins) {
      c.x = L.player.x;
      c.y = L.player.y - 8;
      c.vx = 0;
      c.t = 30;
    }
    const before = g.run!.score;
    run(g, 2);
    expect(g.run!.score - before).toBe((n - gold) * 50);
    expect(g.run!.lives - lives).toBe(gold);
    expect(L.fountainCool[0]).toBeGreaterThan(14 * 60);
  });

  it('hides a gold 1-up coin in about one spray in twenty', () => {
    let gold = 0;
    const sprays = 600;
    for (let seed = 0; seed < sprays; seed++) {
      const g = newGame(seed + 100);
      const f = FOUNTAINS[0]!;
      place(g, f.x - 30, f.floor);
      run(g, 1, ['right']);
      run(g, 1, ['a']);
      run(g, 10);
      if (g.level!.coins.some((c) => c.gold)) gold++;
    }
    expect(gold / sprays).toBeGreaterThan(0.025);
    expect(gold / sprays).toBeLessThan(0.085);
  });
});
