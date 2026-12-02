import { describe, expect, it } from 'vitest';
import { FixedStep, MAX_CATCHUP_STEPS, STEP_MS } from '../src/core/loop';
import { Btn, VirtualPad, gamepadMask, mapKey } from '../src/core/input';
import { Rng } from '../src/core/rng';
import { Pix, colorsUsed, parseRows, sprite, spriteToRGBA, tile, tileToRGBA } from '../src/art/pixel';
import { NES_PALETTE, paletteRGB } from '../src/core/palette';

describe('fixed-step loop', () => {
  it('runs one step per 1/60 s and keeps the remainder', () => {
    const l = new FixedStep();
    let n = 0;
    l.advance(0, () => n++);
    l.advance(STEP_MS * 2.5, () => n++);
    expect(n).toBe(2);
    l.advance(STEP_MS * 3.01, () => n++);
    expect(n).toBe(3);
  });
  it('caps catch-up steps and drops the backlog', () => {
    const l = new FixedStep();
    let n = 0;
    l.advance(0, () => n++);
    l.advance(5000, () => n++);
    expect(n).toBe(MAX_CATCHUP_STEPS);
    n = 0;
    l.advance(5000 + STEP_MS, () => n++);
    expect(n).toBe(1);
  });
});

describe('input mapping', () => {
  it('maps printed letters first (QWERTZ / AZERTY)', () => {
    expect(mapKey('z', 'KeyY')).toBe(Btn.A); // QWERTZ: printed Z sits on KeyY
    expect(mapKey('a', 'KeyQ')).toBe(Btn.Left); // AZERTY printed A
    expect(mapKey('w', 'KeyZ')).toBe(Btn.Up); // AZERTY printed W
  });
  it('falls back to physical position for unmapped letters', () => {
    expect(mapKey('q', 'KeyA')).toBe(Btn.Left);
    expect(mapKey('y', 'KeyZ')).toBe(Btn.A);
  });
  it('matches non-letters by physical position', () => {
    expect(mapKey('ArrowLeft', 'ArrowLeft')).toBe(Btn.Left);
    expect(mapKey(' ', 'Space')).toBe(Btn.B);
    expect(mapKey('Shift', 'ShiftLeft')).toBe(Btn.Select);
    expect(mapKey('Tab', 'Tab')).toBe(Btn.Select);
    expect(mapKey('Enter', 'Enter')).toBe(Btn.Start);
    expect(mapKey('c', 'KeyC')).toBe('crt');
    expect(mapKey('m', 'KeyM')).toBe('mute');
  });
  it('a release clears exactly the key that was pressed (no stuck keys)', () => {
    const p = new VirtualPad();
    p.keyDown('z', 'KeyZ');
    // the layout/modifier changed while held: key text differs on release, code is the same
    p.keyUp('KeyZ');
    p.step();
    expect(p.step().held & Btn.A).toBe(0);
    // two keys on the same button: releasing one keeps it held
    p.keyDown('ArrowLeft', 'ArrowLeft');
    p.keyDown('a', 'KeyA');
    p.keyUp('ArrowLeft');
    p.step();
    expect(p.step().held & Btn.Left).toBe(Btn.Left);
    p.keyUp('KeyA');
    expect(p.step().held & Btn.Left).toBe(0);
  });
  it('fast taps are not lost when several steps run in one frame', () => {
    const p = new VirtualPad();
    p.keyDown('x', 'KeyX');
    p.keyUp('KeyX');
    p.keyDown('x', 'KeyX');
    p.keyUp('KeyX');
    const a = p.step(), b = p.step(), c = p.step();
    expect(a.pressed & Btn.B).toBe(Btn.B);
    expect(b.pressed & Btn.B).toBe(Btn.B);
    expect(c.pressed & Btn.B).toBe(0);
    expect(c.held & Btn.B).toBe(0);
  });
  it('a tap shorter than a step still counts as held for its step', () => {
    const p = new VirtualPad();
    p.keyDown('ArrowRight', 'ArrowRight');
    p.keyUp('ArrowRight');
    expect(p.step().held & Btn.Right).toBe(Btn.Right);
  });
  it('auto-repeat keydowns do not queue extra presses', () => {
    const p = new VirtualPad();
    p.keyDown('z', 'KeyZ');
    p.keyDown('z', 'KeyZ', true);
    expect(p.step().pressed & Btn.A).toBe(Btn.A);
    expect(p.step().pressed & Btn.A).toBe(0);
  });
  it('merges gamepad buttons and sticks, with rising edges as presses', () => {
    const btns = Array.from({ length: 16 }, () => ({ pressed: false }));
    btns[0].pressed = true;
    btns[9].pressed = true;
    const m = gamepadMask(btns, [-0.9, 0]);
    expect(m & Btn.A).toBeTruthy();
    expect(m & Btn.Start).toBeTruthy();
    expect(m & Btn.Left).toBeTruthy();
    const p = new VirtualPad();
    p.setGamepad(m);
    expect(p.step().pressed & Btn.A).toBe(Btn.A);
    p.setGamepad(m);
    const f = p.step();
    expect(f.pressed & Btn.A).toBe(0);
    expect(f.held & Btn.A).toBe(Btn.A);
    p.releaseAll();
    expect(p.step().held).toBe(0);
  });
});

describe('seeded random', () => {
  it('replays the same sequence for the same seed', () => {
    const a = new Rng(42), b = new Rng(42), c = new Rng(43);
    const sa = Array.from({ length: 20 }, () => a.next());
    expect(Array.from({ length: 20 }, () => b.next())).toEqual(sa);
    expect(Array.from({ length: 20 }, () => c.next())).not.toEqual(sa);
    for (const v of sa) expect(v >= 0 && v < 1).toBe(true);
  });
  it('int / pickNot behave', () => {
    const r = new Rng(1);
    for (let i = 0; i < 200; i++) {
      const v = r.int(3, 5);
      expect(v >= 3 && v <= 5).toBe(true);
      expect(r.pickNot([1, 2, 3], 2)).not.toBe(2);
    }
  });
});

describe('pixel-art pipeline', () => {
  it('parses rows, draws primitives and converts to RGBA through the palette', () => {
    const p = parseRows(4, 2, ['1.2.', '..33']);
    expect(Array.from(p.data)).toEqual([1, 0, 2, 0, 0, 0, 3, 3]);
    expect(() => parseRows(4, 2, ['1.2', '..33'])).toThrow();
    const s = sprite([0x0f, 0x16, 0x30], [p]);
    expect(colorsUsed(s).size).toBe(3);
    const rgba = spriteToRGBA(s);
    expect(rgba[3]).toBe(255);
    expect(rgba[7]).toBe(0); // transparent
    expect([rgba[0], rgba[1], rgba[2]]).toEqual(paletteRGB(0x0f));
    const q = new Pix(8, 8).rect(1, 1, 3, 3, 2).line(0, 7, 7, 7, 1).disc(5, 3, 1, 3);
    expect(q.get(2, 2)).toBe(2);
    expect(q.get(7, 7)).toBe(1);
    expect(q.flipX().get(0, 7)).toBe(1);
    const t = tile([0x0f, 0x00, 0x10, 0x20], new Pix(16, 16, 1));
    expect(tileToRGBA(t)[3]).toBe(255);
    expect(NES_PALETTE.length).toBe(64);
  });
});
