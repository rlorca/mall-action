import { describe, expect, it } from 'vitest';
import { GROUPS, SPRITES, spr } from '../src/art/registry';
import { BTN, VirtualPad, gamepadMask, mapKey } from '../src/core/input';
import { FixedLoop, STEP_MS } from '../src/core/loop';
import { DARKEN, PALETTE } from '../src/core/palette';
import { Rng } from '../src/core/rng';
import { makeSprite, pad, scale2x, translate } from '../src/core/sprite';
import { Surface } from '../src/core/surface';
import { fitScale } from '../src/platform/screen';
import { THEMES } from '../src/art/fixtures';

describe('fixed-step loop', () => {
  const steps = (loop: FixedLoop, times: number[]): number => times.reduce((n, t) => n + loop.advance(t, () => undefined), 0);
  it.each([60, 75, 120, 144, 240])('runs 60 steps a second on a %i Hz display', (hz) => {
    const loop = new FixedLoop();
    const n = steps(loop, Array.from({ length: hz * 10 + 1 }, (_, i) => (i * 1000) / hz));
    expect(Math.abs(n - 600)).toBeLessThanOrEqual(1);
  });
  it('gives exactly one step per frame at 60 Hz despite jitter', () => {
    const loop = new FixedLoop();
    loop.advance(0, () => undefined);
    for (let i = 1; i < 300; i++) expect(loop.advance(i * STEP_MS + (i % 2 ? 0.3 : -0.1), () => undefined)).toBe(1);
  });
  it('caps catch-up and forgets the backlog', () => {
    const loop = new FixedLoop(5);
    loop.advance(0, () => undefined);
    expect(loop.advance(10_000, () => undefined)).toBe(5);
    expect(loop.advance(10_000 + STEP_MS, () => undefined)).toBeLessThanOrEqual(2);
  });
  it('ignores a clock that goes backwards', () => {
    const loop = new FixedLoop();
    loop.advance(100, () => undefined);
    expect(loop.advance(50, () => undefined)).toBe(0);
  });
});

describe('input', () => {
  it('matches printed letters on QWERTZ and AZERTY', () => {
    expect(mapKey('KeyY', 'z')).toBe(BTN.A); // QWERTZ: Z is where Y was
    expect(mapKey('KeyW', 'z')).toBe(BTN.A); // AZERTY: Z is where W was
    expect(mapKey('KeyZ', 'w')).toBe(BTN.UP);
  });
  it('falls back to the physical key for unmapped letters', () => {
    expect(mapKey('KeyA', 'q')).toBe(BTN.LEFT);
    expect(mapKey('KeyW', 'ц')).toBe(BTN.UP);
    expect(mapKey('KeyP', 'p')).toBeUndefined();
  });
  it('matches other keys by position and ignores case', () => {
    expect(mapKey('Space', ' ')).toBe(BTN.B);
    expect(mapKey('ArrowUp', 'ArrowUp')).toBe(BTN.UP);
    expect(mapKey('ShiftRight', 'Shift')).toBe(BTN.SELECT);
    expect(mapKey('KeyX', 'X')).toBe(BTN.B);
    expect(mapKey('KeyC', 'c')).toBe('crt');
    expect(mapKey('KeyM', 'm')).toBe('mute');
  });
  it('clears exactly the key that was pressed, even if the layout changes meanwhile', () => {
    const p = new VirtualPad();
    p.keyDown('KeyW', 'w');
    expect(p.step().held).toBe(BTN.UP);
    p.keyUp('KeyW', 'z');
    expect(p.step().held).toBe(0);
  });
  it('keeps a button down while a second key still holds it', () => {
    const p = new VirtualPad();
    p.keyDown('ArrowLeft', 'ArrowLeft');
    p.keyDown('KeyA', 'a');
    p.step();
    p.keyUp('KeyA', 'a');
    expect(p.step().held).toBe(BTN.LEFT);
    p.keyUp('ArrowLeft', 'ArrowLeft');
    expect(p.step().held).toBe(0);
  });
  it('does not lose taps faster than a frame', () => {
    const p = new VirtualPad();
    for (let i = 0; i < 3; i++) {
      p.keyDown('KeyZ', 'z');
      p.keyUp('KeyZ', 'z');
    }
    let presses = 0;
    for (let i = 0; i < 8; i++) if (p.step().pressed & BTN.A) presses++;
    expect(presses).toBe(3);
    expect(p.step().held).toBe(0);
  });
  it('ends in the right state after a mashing overflow', () => {
    const p = new VirtualPad();
    for (let i = 0; i < 50; i++) {
      p.keyDown('KeyZ', 'z');
      p.keyUp('KeyZ', 'z');
    }
    p.keyDown('KeyZ', 'z');
    for (let i = 0; i < 20; i++) p.step();
    expect(p.step().held).toBe(BTN.A);
  });
  it('ignores auto-repeat and releases everything on blur', () => {
    const p = new VirtualPad();
    p.keyDown('KeyD', 'd');
    p.keyDown('KeyD', 'd', true);
    expect(p.step().pressed).toBe(BTN.RIGHT);
    expect(p.step().pressed).toBe(0);
    p.releaseAll();
    expect(p.step().held).toBe(0);
  });
  it('merges gamepads and survives them disappearing', () => {
    const button = (on: number[]): { pressed: boolean }[] => Array.from({ length: 16 }, (_, i) => ({ pressed: on.includes(i) }));
    expect(gamepadMask([null, { buttons: button([0, 14]), axes: [0, 0] }])).toBe(BTN.A | BTN.LEFT);
    expect(gamepadMask([{ buttons: button([8, 9, 1]), axes: [0.9, -0.9] }])).toBe(BTN.SELECT | BTN.START | BTN.B | BTN.RIGHT | BTN.UP);
    const p = new VirtualPad();
    p.setGamepad(BTN.RIGHT);
    expect(p.step().held).toBe(BTN.RIGHT);
    p.setGamepad(gamepadMask([null]));
    expect(p.step().held).toBe(0);
  });
  it('queues toggles', () => {
    const p = new VirtualPad();
    p.keyDown('KeyC', 'c');
    expect(p.toggles).toEqual(['crt']);
    expect(p.step().held).toBe(0);
  });
});

describe('seeded randomness', () => {
  it('replays the same sequence for a seed and differs between seeds', () => {
    const seq = (s: number): number[] => { const r = new Rng(s); return Array.from({ length: 50 }, () => r.next()); };
    expect(seq(7)).toEqual(seq(7));
    expect(seq(7)).not.toEqual(seq(8));
  });
  it('stays in range and is roughly uniform', () => {
    const r = new Rng(3);
    const n = [0, 0, 0, 0, 0];
    for (let i = 0; i < 10000; i++) n[r.int(5)]!++;
    for (const c of n) expect(c).toBeGreaterThan(1800);
    for (let i = 0; i < 500; i++) { const v = r.range(3, 5); expect(v >= 3 && v <= 5).toBe(true); }
  });
  it('pickOther never repeats', () => {
    const r = new Rng(9);
    let last = -1;
    for (let i = 0; i < 500; i++) { const v = r.pickOther(7, last); expect(v).not.toBe(last); expect(v).toBeLessThan(7); last = v; }
  });
});

describe('pixel-art pipeline', () => {
  it('rejects ragged rows, unknown pixels and too many colours', () => {
    expect(() => makeSprite(['11', '1'], [1])).toThrow(/wide/);
    expect(() => makeSprite(['12'], [1])).toThrow(/bad pixel/);
    expect(() => makeSprite(['1'], [1, 2, 3, 4])).toThrow(/colours/);
  });
  it('translates letters, pads rows and draws flipped with clipping', () => {
    const s = makeSprite(pad(translate(['A.B', 'A'], { A: '1', B: '2' })), [5, 6]);
    expect([...s.data]).toEqual([1, 0, 2, 1, 0, 0]);
    const g = new Surface(4, 2);
    g.clear(9);
    g.sprite(s, -1, 0, true);
    expect([...g.pix]).toEqual([9, 5, 9, 9, 9, 5, 9, 9]);
  });
  it('doubles art without inventing colours', () => {
    const out = scale2x(Uint8Array.from([1, 0, 0, 1]), 2, 2);
    expect(out).toHaveLength(16);
    expect(new Set(out)).toEqual(new Set([0, 1]));
  });
  it('has a 64-colour palette whose fades end in black', () => {
    expect(PALETTE).toHaveLength(64);
    expect(new Set(DARKEN[4])).toEqual(new Set([0x0f]));
    for (const row of DARKEN) for (const c of row) expect(c).toBeLessThan(64);
  });
  it('scales by whole numbers only', () => {
    expect(fitScale(1920, 1080)).toBe(4);
    expect(fitScale(767, 720)).toBe(2);
    expect(fitScale(100, 100)).toBe(1);
  });
});

describe('sprites', () => {
  it('all use at most three colours from the palette', () => {
    for (const [name, frames] of Object.entries(SPRITES)) for (const f of frames) {
      expect(f.colors.length, name).toBeLessThanOrEqual(3);
      for (const c of f.colors) expect(c, name).toBeLessThan(64);
      expect(Math.max(...f.data), name).toBeGreaterThan(0);
    }
  });
  it('mall people are 16x24, store people and items 16x16', () => {
    for (const [name, frames] of Object.entries(GROUPS['MALL PEOPLE 16X24']!)) for (const f of frames) expect([f.w, f.h], name).toEqual([16, 24]);
    for (const [name, frames] of Object.entries(GROUPS['STORE PEOPLE 16X16']!)) for (const f of frames) expect([f.w, f.h], name).toEqual([16, 16]);
    for (const [name, frames] of Object.entries(GROUPS.ITEMS!)) if (name !== 'photoStrip') for (const f of frames) expect([f.w, f.h], name).toEqual([16, 16]);
  });
  it('has everything the game asks for', () => {
    const need = 'agentStand agentWalk agentShoot agentJump agentKick agentDuck agentDuckShoot agentBack agentHang agentSelfie agentDie spyStand spyWalk spyShoot spyDuck spyDuckShoot spyDie spyFlat ' +
      'cop walkerA walkerB janitor storeAgentDown storeAgentUp storeAgentSide storeAgentHold storeSpyDown storeSpyUp storeSpySide storeSpyShriek bot clerk toy shoe package rapid spread armor sneakers ' +
      'radar life cinnabomb juice pretzel joke0 joke1 joke2 joke3 joke4 lamp disco coin goldCoin wagon kiosk booth fountain bench plant fitting fittingOpen toyShelf toyShelfOpen demoTv pedestal';
    for (const n of need.split(' ')) expect(() => spr(n), n).not.toThrow();
    expect(() => spr('nope')).toThrow();
    expect(SPRITES.agentWalk!.length).toBeGreaterThanOrEqual(2);
  });
  it('gives each of the nine themes distinct closed and opened fixtures', () => {
    expect(Object.keys(THEMES)).toHaveLength(9);
    for (const [name, t] of Object.entries(THEMES)) for (const [a, b] of t.fixtures) expect([...a.data], name).not.toEqual([...b.data]);
  });
});
