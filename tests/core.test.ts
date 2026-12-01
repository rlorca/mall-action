import { describe, expect, it } from 'vitest';
import { createStepper, MAX_CATCHUP_STEPS, STEP_MS } from '../src/core/loop';
import { InputQueue } from '../src/core/input';
import { gamepadButtons, mapKey } from '../src/core/keymap';
import { KONAMI, pushKonami } from '../src/core/konami';
import { createRng, indexExcept, int, random, shuffle } from '../src/core/rng';
import { WALK_SPEED, floorY } from '../src/core/constants';
import { createGame, stepGame } from '../src/rules/game';
import { makePad } from '../src/core/input';
import { Sim, carFor, inStore, place, playing, setCar } from './helpers';

describe('fixed-step loop', () => {
  it('runs one step per 60 Hz frame, with jitter', () => {
    const s = createStepper();
    let total = 0;
    for (let i = 0; i < 600; i++) total += s.advance(STEP_MS + (i % 2 ? 0.4 : -0.4));
    expect(total).toBe(600);
  });

  it('runs two simulation steps per 30 Hz frame and half at 120 Hz', () => {
    const slow = createStepper();
    expect(slow.advance(STEP_MS * 2)).toBe(2);
    const fast = createStepper();
    let total = 0;
    for (let i = 0; i < 120; i++) total += fast.advance(1000 / 120);
    expect(total).toBeGreaterThanOrEqual(59);
    expect(total).toBeLessThanOrEqual(60);
  });

  it('caps catch-up steps and drops the backlog', () => {
    const s = createStepper();
    expect(s.advance(5000)).toBe(MAX_CATCHUP_STEPS);
    expect(s.advance(STEP_MS)).toBe(1);
    expect(s.advance(-5)).toBe(0);
    expect(s.advance(Number.NaN)).toBe(0);
  });
});

describe('keyboard mapping', () => {
  it('maps the QWERTY controls', () => {
    expect(mapKey('ArrowUp', 'ArrowUp')).toBe('up');
    expect(mapKey('w', 'KeyW')).toBe('up');
    expect(mapKey('z', 'KeyZ')).toBe('a');
    expect(mapKey('j', 'KeyJ')).toBe('a');
    expect(mapKey('x', 'KeyX')).toBe('b');
    expect(mapKey(' ', 'Space')).toBe('b');
    expect(mapKey('Shift', 'ShiftRight')).toBe('select');
    expect(mapKey('Tab', 'Tab')).toBe('select');
    expect(mapKey('Enter', 'Enter')).toBe('start');
    expect(mapKey('C', 'KeyC')).toBe('crt');
    expect(mapKey('m', 'KeyM')).toBe('mute');
  });

  it('matches letters by what is printed (QWERTZ)', () => {
    // The key labelled Z sits where QWERTY has Y.
    expect(mapKey('z', 'KeyY')).toBe('a');
    // The key labelled Y is unmapped, so it falls back to its position (KeyZ).
    expect(mapKey('y', 'KeyZ')).toBe('a');
  });

  it('keeps AZERTY playable', () => {
    expect(mapKey('z', 'KeyW')).toBe('a');
    expect(mapKey('q', 'KeyA')).toBe('left');
    expect(mapKey('a', 'KeyQ')).toBe('left');
    expect(mapKey('w', 'KeyZ')).toBe('up');
  });

  it('falls back to position for non-Latin layouts', () => {
    expect(mapKey('ц', 'KeyW')).toBe('up');
    expect(mapKey('я', 'KeyZ')).toBe('a');
    expect(mapKey('p', 'KeyP')).toBeNull();
  });

  it('reads gamepads', () => {
    const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0 || i === 9 || i === 12 }));
    expect([...gamepadButtons({ buttons, axes: [-0.9, 0.2] })].sort()).toEqual(['a', 'left', 'start', 'up']);
    expect(gamepadButtons({ buttons: [], axes: [0.3, -0.3] }).size).toBe(0);
  });
});

describe('input queue', () => {
  it('releases exactly what was pressed, even when the key meaning changes', () => {
    const q = new InputQueue();
    q.press('KeyZ', 'a');
    expect(q.step().held.a).toBe(true);
    // A layout switch means keyup now reports another letter: the source still matches.
    q.release('KeyZ');
    expect(q.step().held.a).toBe(false);
  });

  it('keeps a button held while either of its keys is down', () => {
    const q = new InputQueue();
    q.press('KeyW', 'up');
    q.press('ArrowUp', 'up');
    q.step();
    q.release('KeyW');
    expect(q.step().held.up).toBe(true);
    q.release('ArrowUp');
    expect(q.step().held.up).toBe(false);
  });

  it('ignores auto-repeat', () => {
    const q = new InputQueue();
    q.press('KeyZ', 'a');
    q.press('KeyZ', 'a');
    expect(q.step().pressed.a).toBe(true);
    expect(q.step().pressed.a).toBe(false);
    q.release('KeyZ');
    q.release('KeyZ');
    expect(q.step().held.a).toBe(false);
  });

  it('never loses quick taps that land between two steps', () => {
    const q = new InputQueue();
    for (let i = 0; i < 3; i++) {
      q.press('KeyZ', 'a');
      q.release('KeyZ');
    }
    let presses = 0;
    for (let i = 0; i < 8; i++) if (q.step().pressed.a) presses++;
    expect(presses).toBe(3);
    expect(q.step().held.a).toBe(false);
  });

  it('preserves the order of presses across buttons', () => {
    const q = new InputQueue();
    const seen: string[] = [];
    for (const b of KONAMI) {
      q.press(b, b);
      q.release(b);
    }
    for (let i = 0; i < 40; i++) {
      const pad = q.step();
      for (const [b, v] of Object.entries(pad.pressed)) if (v) seen.push(b);
    }
    expect(seen).toEqual([...KONAMI]);
  });

  it('releaseAll leaves nothing stuck', () => {
    const q = new InputQueue();
    q.press('a', 'left');
    q.press('b', 'a');
    q.step();
    q.releaseAll();
    q.step();
    expect(Object.values(q.step().held).some(Boolean)).toBe(false);
  });
});

describe('seeded randomness', () => {
  it('replays the same sequence for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) expect(random(a)).toBe(random(b));
    expect(random(createRng(1))).not.toBe(random(createRng(2)));
  });

  it('stays in range', () => {
    const r = createRng(7);
    for (let i = 0; i < 2000; i++) {
      const v = int(r, 3, 5);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(5);
    }
    expect(shuffle(r, [1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
    let last = -1;
    for (let i = 0; i < 200; i++) {
      const n = indexExcept(r, 7, last);
      expect(n).not.toBe(last);
      expect(n).toBeLessThan(7);
      last = n;
    }
  });

  it('replays a whole game identically', () => {
    const run = (): string => {
      const g = createGame(99);
      let prev = makePad([]);
      for (let i = 0; i < 3000; i++) {
        const held = i === 2 ? ['start' as const] : i > 700 && i % 200 < 120 ? ['left' as const] : i % 90 === 0 ? ['a' as const] : [];
        prev = makePad(held, prev);
        stepGame(g, prev);
        g.events = [];
      }
      return JSON.stringify(g);
    };
    expect(run()).toBe(run());
  });
});

describe('konami code', () => {
  it('matches the code, even with extra leading Ups', () => {
    for (const extra of [0, 1, 5]) {
      const history: never[] = [];
      let hit = false;
      for (const b of [...Array(extra).fill('up'), ...KONAMI]) hit = pushKonami(history, b);
      expect(hit).toBe(true);
    }
  });

  it('rejects a wrong sequence', () => {
    const history: never[] = [];
    let hit = false;
    for (const b of [...KONAMI.slice(0, -2), 'a', 'b'] as const) hit = pushKonami(history, b as never) || hit;
    expect(hit).toBe(false);
  });

  it('starts Black Friday from the title screen', () => {
    const sim = new Sim(3);
    for (const b of ['up', ...KONAMI] as const) sim.tap(b);
    expect(sim.game.screen).toBe('title');
    expect(sim.game.title.blackFriday).toBe(true);
    sim.tap('start');
    expect(sim.game.blackFriday).toBe(true);
  });

  it('a normal start is not Black Friday', () => {
    const sim = new Sim(3).tap('a').tap('b').tap('start');
    expect(sim.game.screen).toBe('play');
    expect(sim.game.blackFriday).toBe(false);
  });
});

describe('movement maps to world axes', () => {
  it('mall: right is +X, left is -X, jumping is +Y', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.step(8, ['right']);
    expect(sim.game.mall.agent.x).toBeCloseTo(20 + WALK_SPEED * 8, 5);
    sim.step(16, ['left']);
    expect(sim.game.mall.agent.x).toBeCloseTo(20 - WALK_SPEED * 8, 5);
    sim.step(1, ['b']).step(10);
    expect(sim.game.mall.agent.y).toBeGreaterThan(floorY(4) + 0.8);
  });

  it('elevator: up raises the car, down lowers it', () => {
    const sim = playing();
    setCar(sim, 'A', 3);
    place(sim, 3, 14);
    sim.step(2);
    sim.step(20, ['up']);
    expect(carFor(sim, 'A').y).toBeGreaterThan(floorY(3));
    sim.step(40, ['down']);
    expect(carFor(sim, 'A').y).toBeLessThan(floorY(3));
  });

  it('store: left/right move along X, up goes deeper (-Z), vertical wins', () => {
    const sim = playing();
    inStore(sim, 'forever');
    const a = sim.game.store!.agent;
    sim.game.store!.guards = [];
    Object.assign(a, { x: 8, z: 6.5 });
    sim.step(8, ['up']);
    expect(a.z).toBeCloseTo(6.5 - WALK_SPEED * 8, 5);
    expect(a.x).toBe(8);
    a.z = 6.5;
    sim.step(8, ['left']);
    expect(a.x).toBeCloseTo(8 - WALK_SPEED * 8, 5);
    sim.step(8, ['right']);
    expect(a.x).toBeCloseTo(8, 5);
    sim.step(4, ['right', 'up']);
    expect(a.dir).toBe('up');
    expect(a.x).toBeCloseTo(8, 5);
    sim.step(4, ['down']);
    expect(a.dir).toBe('down');
  });
});
