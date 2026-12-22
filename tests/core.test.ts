import { describe, expect, it } from 'vitest';
import { createFixedStep, advance, MAX_CATCH_UP, STEP_MS } from '../src/core/loop';
import { InputState, mapGamepad, mapKey } from '../src/core/input';
import { createRng, int, next, pick, range, weighted } from '../src/core/rng';
import { pushKonami, KONAMI } from '../src/core/konami';
import { noButtons, type Button } from '../src/core/input';

describe('fixed-step loop', () => {
  it('runs one step per 60 Hz frame and accumulates the remainder', () => {
    const s = createFixedStep();
    expect(advance(s, STEP_MS)).toBe(1);
    expect(advance(s, STEP_MS / 2)).toBe(0);
    expect(advance(s, STEP_MS / 2)).toBe(1);
  });

  it('keeps 60 steps per second on a 144 Hz display', () => {
    const s = createFixedStep();
    let total = 0;
    for (let i = 0; i < 144; i++) total += advance(s, 1000 / 144);
    expect(total).toBeGreaterThanOrEqual(59);
    expect(total).toBeLessThanOrEqual(60);
  });

  it('tolerates vsync jitter without stuttering', () => {
    const s = createFixedStep();
    const counts = [16.5, 16.8, 16.6, 16.9, 16.4].map((ms) => advance(s, ms));
    expect(counts).toEqual([1, 1, 1, 1, 1]);
  });

  it('caps catch-up and drops the backlog', () => {
    const s = createFixedStep();
    expect(advance(s, 5000)).toBe(MAX_CATCH_UP);
    expect(advance(s, STEP_MS)).toBe(1);
  });

  it('ignores nonsense frame times', () => {
    const s = createFixedStep();
    expect(advance(s, -10)).toBe(0);
    expect(advance(s, NaN)).toBe(0);
  });
});

describe('key mapping', () => {
  it('matches letters by what is printed on the key (QWERTZ)', () => {
    // On QWERTZ the key printed Z sits where QWERTY has Y.
    expect(mapKey('z', 'KeyY')).toBe('a');
    expect(mapKey('x', 'KeyX')).toBe('b');
  });

  it('falls back to the physical position for unmapped letters (AZERTY)', () => {
    expect(mapKey('q', 'KeyA')).toBe('left');
    expect(mapKey('s', 'KeyS')).toBe('down');
    expect(mapKey('d', 'KeyD')).toBe('right');
    expect(mapKey('a', 'KeyQ')).toBe('left');
    expect(mapKey('w', 'KeyZ')).toBe('up');
    expect(mapKey('m', 'Semicolon')).toBe('mute');
  });

  it('falls back to position for non-Latin layouts', () => {
    expect(mapKey('ц', 'KeyW')).toBe('up');
    expect(mapKey('я', 'KeyZ')).toBe('a');
  });

  it('maps the other keys by position', () => {
    expect(mapKey('ArrowUp', 'ArrowUp')).toBe('up');
    expect(mapKey(' ', 'Space')).toBe('b');
    expect(mapKey('Shift', 'ShiftLeft')).toBe('select');
    expect(mapKey('Tab', 'Tab')).toBe('select');
    expect(mapKey('Enter', 'Enter')).toBe('start');
    expect(mapKey('j', 'KeyJ')).toBe('a');
    expect(mapKey('k', 'KeyK')).toBe('b');
    expect(mapKey('C', 'KeyC')).toBe('crt');
    expect(mapKey('F5', 'F5')).toBeNull();
  });

  it('maps a standard gamepad', () => {
    const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
    for (const i of [0, 1, 8, 9, 12]) buttons[i] = { pressed: true, value: 1 };
    expect(mapGamepad({ buttons, axes: [0, 0] })).toEqual(['up', 'a', 'b', 'select', 'start']);
    const none = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
    expect(mapGamepad({ buttons: none, axes: [-0.9, 0.9] })).toEqual(['down', 'left']);
    expect(mapGamepad({ buttons: none, axes: [0.2, -0.2] })).toEqual([]);
  });
});

describe('input state', () => {
  it('releases exactly the key that was pressed even if its letter changed', () => {
    const input = new InputState();
    input.keyDown('z', 'KeyZ');
    expect(input.step().held.a).toBe(true);
    // Shift went down meanwhile: the browser now reports "Z" (or another layout entirely).
    input.keyUp('Y', 'KeyZ');
    expect(input.step().held.a).toBe(false);
  });

  it('never leaves a key stuck after losing focus', () => {
    const input = new InputState();
    input.keyDown('ArrowLeft', 'ArrowLeft');
    input.keyDown('ArrowUp', 'ArrowUp');
    input.step();
    input.releaseAll();
    const pad = input.step();
    expect(pad.held.left || pad.held.up).toBe(false);
  });

  it('holds a button while any of its keys is down', () => {
    const input = new InputState();
    input.keyDown('z', 'KeyZ');
    input.keyDown('j', 'KeyJ');
    input.step();
    input.keyUp('z', 'KeyZ');
    expect(input.step().held.a).toBe(true);
    input.keyUp('j', 'KeyJ');
    expect(input.step().held.a).toBe(false);
  });

  it('ignores auto-repeat', () => {
    const input = new InputState();
    input.keyDown('z', 'KeyZ');
    expect(input.step().pressed.a).toBe(true);
    input.keyDown('z', 'KeyZ');
    expect(input.step().pressed.a).toBe(false);
  });

  it('keeps a tap that starts and ends between two steps', () => {
    const input = new InputState();
    input.keyDown('x', 'KeyX');
    input.keyUp('x', 'KeyX');
    const first = input.step();
    expect(first.pressed.b).toBe(true);
    expect(first.held.b).toBe(true);
    expect(input.step().held.b).toBe(false);
  });

  it('delivers several fast taps one by one', () => {
    const input = new InputState();
    for (let i = 0; i < 3; i++) {
      input.keyDown('z', 'KeyZ');
      input.keyUp('z', 'KeyZ');
    }
    let presses = 0;
    for (let i = 0; i < 10; i++) if (input.step().pressed.a) presses++;
    expect(presses).toBe(3);
  });

  it('merges keyboard and gamepad and survives a disconnect', () => {
    const input = new InputState();
    input.setGamepad(0, ['right']);
    expect(input.step().held.right).toBe(true);
    input.keyDown('ArrowRight', 'ArrowRight');
    input.removeGamepad(0);
    expect(input.step().held.right).toBe(true);
    input.keyUp('ArrowRight', 'ArrowRight');
    expect(input.step().held.right).toBe(false);
  });
});

describe('seeded randomness', () => {
  it('replays exactly from the same seed', () => {
    const a = createRng(1234);
    const b = createRng(1234);
    const seqA = Array.from({ length: 50 }, () => next(a));
    const seqB = Array.from({ length: 50 }, () => next(b));
    expect(seqA).toEqual(seqB);
    expect(seqA.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  it('differs between seeds and respects ranges and weights', () => {
    expect(next(createRng(1))).not.toBe(next(createRng(2)));
    const r = createRng(9);
    for (let i = 0; i < 500; i++) {
      expect(int(r, 6)).toBeLessThan(6);
      const v = range(r, 3, 5);
      expect(v >= 3 && v <= 5).toBe(true);
      expect(['a', 'b']).toContain(pick(r, ['a', 'b']));
      expect(weighted(r, [['never', 0], ['always', 1]])).toBe('always');
    }
  });
});

describe('Konami code', () => {
  const feed = (buttons: readonly Button[]) => {
    const history: Button[] = [];
    let hits = 0;
    for (const b of buttons) {
      if (pushKonami(history, { ...noButtons(), [b]: true })) hits++;
    }
    return hits;
  };

  it('is detected', () => expect(feed(KONAMI)).toBe(1));
  it('tolerates extra leading presses of Up', () => expect(feed(['up', 'up', 'up', ...KONAMI])).toBe(1));
  it('rejects a wrong order', () => expect(feed([...KONAMI.slice(0, 8), 'a', 'b'])).toBe(0));
});
