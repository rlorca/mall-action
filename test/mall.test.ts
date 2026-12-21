import { describe, expect, it } from 'vitest';
import { CAR_WAIT, newCars, opening, stepCar } from '../src/game/cars';
import { T } from '../src/game/copy';
import { difficulty } from '../src/game/difficulty';
import { BENCHES, BOOTH, CEIL, ESCALATORS, FLOORS, FOUNTAINS, KIOSKS, LAMPS, LEVEL_W, PLANTS, SHAFTS, SHAFT_W, STORES, STORE_W, WAGON, doorX, floorY, openingAt, reachableFloors, serves, storeDef } from '../src/game/layout';
import { BULLET_SPEED, FIRST_SHOT, HIGH_SHOT, JANITOR_RANGE, SELFIE_T, SLIP_W, SPY_BULLET_SPEED, SPY_DUCK_CHANCE, TELEGRAPH } from '../src/game/mall';
import { Rng } from '../src/core/rng';
import { BTN, at, hold, hush, playing, press, put, run, sounds } from './helpers';

const A = SHAFTS[0]!;
const B = SHAFTS[1]!;
const midA = A.x + SHAFT_W / 2;

describe('layout', () => {
  it('has 13 storefronts, 6 of them targets, that overlap nothing', () => {
    expect(STORES).toHaveLength(13);
    expect(STORES.filter((s) => s.role === 'target')).toHaveLength(6);
    expect(STORES.filter((s) => s.role === 'shop')).toHaveLength(4);
    for (const s of STORES) {
      for (const o of STORES) if (o !== s && o.floor === s.floor) expect(Math.abs(o.x - s.x)).toBeGreaterThanOrEqual(STORE_W);
      for (const q of SHAFTS) if (serves(q, s.floor)) expect(q.x + SHAFT_W <= s.x || q.x >= s.x + STORE_W, s.name + '/' + q.name).toBe(true);
      expect(s.x >= 16 && s.x + STORE_W <= LEVEL_W - 16).toBe(true);
    }
  });
  it('keeps lamps, kiosks and fountains in the gaps', () => {
    for (const l of [...LAMPS, ...KIOSKS, BOOTH, ...FOUNTAINS, ...BENCHES, ...PLANTS]) {
      expect(openingAt(l.floor, l.x)).toBe(-1);
      for (const s of STORES) if (s.floor === l.floor) expect(l.x < s.x || l.x >= s.x + STORE_W, s.name + ' ' + l.x).toBe(true);
    }
    expect(LAMPS.filter((l) => l.disco).every((l) => l.floor === 3)).toBe(true);
    expect(new Set(KIOSKS.map((k) => k.floor))).toEqual(new Set([1, 2, 3, 4]));
  });
  it('lets every floor be reached from every floor, P only by shaft B', () => {
    for (let f = 0; f < FLOORS; f++) expect(reachableFloors(f).size).toBe(FLOORS);
    expect(SHAFTS.filter((s) => serves(s, 5)).map((s) => s.name)).toEqual(['B']);
    expect(ESCALATORS.map((e) => [e.lower, e.upper])).toEqual([[2, 1], [4, 3]]);
  });
});

describe('arrival', () => {
  it('slides down the cable, lands in a crouch, poses, then hands over control', () => {
    const g = playing(1);
    expect(g.mall.p.y).toBe(floorY(0));
    const h = playing(2);
    h.startLevel();
    const seen: string[] = [];
    let selfie = 0;
    for (let i = 0; i < 600 && h.mall.p.mode !== 'play'; i++) {
      run(h, 1);
      if (seen.at(-1) !== h.mall.p.mode) seen.push(h.mall.p.mode);
      if (h.mall.p.mode === 'selfie') selfie++;
    }
    expect(seen).toEqual(['zip', 'land', 'selfie', 'play']);
    expect(Math.abs(selfie - SELFIE_T)).toBeLessThan(3);
  });
});

describe('walking, jumping, falling', () => {
  it('walks 1 px per frame', () => {
    const g = at(300, 2);
    run(g, 20, BTN.RIGHT);
    expect(g.mall.p.x).toBeCloseTo(320, 5);
  });
  it('jumps about 20 px and lands where it started', () => {
    const g = at(300, 2);
    let top = Infinity;
    g.step(press(BTN.B));
    for (let i = 0; i < 60; i++) { run(g, 1); top = Math.min(top, g.mall.p.y); }
    expect(floorY(2) - top).toBeGreaterThan(18);
    expect(floorY(2) - top).toBeLessThan(22);
    expect(g.mall.p.y).toBe(floorY(2));
    expect(g.mall.p.air).toBe(false);
  });
  it('carries momentum into a kick, but a standing jump is no kick', () => {
    const g = at(300, 2);
    g.step(press(BTN.B | BTN.RIGHT));
    run(g, 5);
    expect(g.mall.p.kick).toBe(true);
    run(g, 40);
    expect(g.mall.p.x).toBeGreaterThan(330);
    expect(g.mall.p.kick).toBe(false);
    g.step(press(BTN.B));
    run(g, 5);
    expect(g.mall.p.kick).toBe(false);
  });
  it('can clear an open shaft with a running jump', () => {
    const g = at(A.x - 3, 1);
    g.mall.cars[0]!.y = floorY(3);
    g.step(press(BTN.B | BTN.RIGHT));
    run(g, 45, BTN.RIGHT);
    expect(g.mall.p.mode).toBe('play');
    expect(g.mall.p.y).toBe(floorY(1));
    expect(g.mall.p.x).toBeGreaterThan(A.x + SHAFT_W);
  });
  it('survives falling onto a car one floor down', () => {
    const g = at(A.x - 6, 1);
    g.mall.cars[0]!.y = floorY(2);
    run(g, 14, BTN.RIGHT);
    run(g, 10);
    expect(g.mall.p.mode).toBe('play');
    expect(g.mall.p.ground).toBe('roof');
  });
  it('dies falling further', () => {
    const g = at(A.x - 6, 1);
    g.mall.cars[0]!.y = floorY(3);
    run(g, 14, BTN.RIGHT);
    run(g, 60);
    expect(g.mall.p.mode).toBe('dying');
  });
  it('ducking dodges high shots, standing does not', () => {
    for (const duck of [true, false]) {
      const g = at(300, 2);
      g.mall.bullets.push({ x: 360, y: floorY(2) - HIGH_SHOT - 1, vx: -SPY_BULLET_SPEED, vy: 0, mine: false, volley: 0, floor: 2, t: 0 });
      run(g, 45, duck ? BTN.DOWN : 0);
      expect(g.mall.p.mode).toBe(duck ? 'play' : 'dying');
    }
  });
  it('a jump clears low shots', () => {
    const g = at(300, 2);
    g.mall.bullets.push({ x: 322, y: floorY(2) - 6, vx: -SPY_BULLET_SPEED, vy: 0, mine: false, volley: 0, floor: 2, t: 0 });
    g.step(press(BTN.B));
    run(g, 45);
    expect(g.mall.p.mode).toBe('play');
  });
  it('armour absorbs one hit', () => {
    const g = at(300, 2);
    g.run.power.armor = true;
    g.mall.hurt();
    expect([g.run.power.armor, g.mall.p.mode]).toEqual([false, 'play']);
    g.mall.p.inv = 0;
    g.mall.hurt();
    expect(g.mall.p.mode).toBe('dying');
  });
  it('respawns at the last safe spot, blinking, with a clean slate', () => {
    const g = at(300, 2);
    run(g, 5);
    g.mall.addSpy(330, 2, -1);
    g.mall.hurt();
    run(g, 90);
    expect(g.run.lives).toBe(2);
    expect(g.mall.p.mode).toBe('play');
    expect(Math.round(g.mall.p.x)).toBe(300);
    expect(g.mall.p.inv).toBeGreaterThan(100);
    expect(g.mall.spies).toHaveLength(0);
  });
});

describe('player bullets', () => {
  it('fly at 4 px per frame, two on screen at most, with a cooldown', () => {
    expect(BULLET_SPEED).toBe(4);
    const g = at(400, 2);
    let most = 0;
    for (let i = 0; i < 60; i++) { g.step(i % 2 ? hold(0) : press(BTN.A)); most = Math.max(most, g.mall.bullets.length); }
    expect(most).toBe(2);
    const b = g.mall.bullets[0]!;
    const x = b.x;
    run(g, 1);
    expect(b.x - x).toBe(4);
  });
  it('kill a spy in one hit for 100', () => {
    const g = at(340, 2);
    const s = g.mall.addSpy(400, 2, 1);
    s.volley = 1e9; // has already decided not to duck
    s.cd = 1e9;
    g.step(press(BTN.A));
    run(g, 25);
    expect(s.state).toBe('dying');
    expect(g.run.score).toBe(100);
  });
});

describe('elevators', () => {
  it('drives at 1 px per frame, glides on to the next floor and dings once', () => {
    const g = at(midA, 0);
    g.mall.cars[0]!.y = floorY(0);
    run(g, 2);
    expect(g.mall.riding).toBe('stopped');
    let ev = run(g, 10, BTN.DOWN);
    expect(g.mall.cars[0]!.y).toBe(floorY(0) + 10);
    ev = ev.concat(run(g, 80));
    expect(g.mall.cars[0]!.y).toBe(floorY(1));
    expect(g.mall.p.y).toBe(floorY(1));
    expect(sounds(ev, 'ding')).toBe(1);
  });
  it('passes floors while held and does not repeat the ding at the end of the shaft', () => {
    const g = at(midA, 0);
    run(g, 2);
    const ev = run(g, 48 * 3 + 200, BTN.DOWN);
    expect(g.mall.cars[0]!.y).toBe(floorY(3));
    expect(sounds(ev, 'ding')).toBe(1);
  });
  it('announces the floor when it stops with the player inside', () => {
    const g = at(midA, 0);
    run(g, 2);
    run(g, 10, BTN.DOWN);
    run(g, 45);
    expect(g.run.banner?.lines[0]).toBe('4F - FASHION & GADGETS, SPIES');
  });
  it('keeps its passenger in while moving and switches the music', () => {
    const g = at(midA, 0);
    run(g, 2);
    run(g, 5, BTN.DOWN);
    expect(g.music).toBe('elevator');
    expect(g.hum).toBe(true);
    run(g, 20, BTN.RIGHT);
    expect(Math.abs(g.mall.p.x - midA)).toBeLessThan(1);
  });
  it('comes when called and picks the caller up from above and below', () => {
    for (const from of [0, 2, 3]) {
      const g = at(midA, 1);
      g.mall.cars[0]!.y = floorY(from);
      if (from === 3) put(g, A.x - 8, 1);
      const ev = [...g.step(press(BTN.UP)), ...run(g, 200)];
      expect(g.mall.p.mode, 'from ' + from).toBe('play');
      expect(opening(g.mall.cars[0]!, 1)).toBe('here');
      expect(sounds(ev, 'ding')).toBe(1);
      expect(g.mall.p.y).toBe(floorY(1));
    }
  });
  it('is called automatically by standing still at the opening', () => {
    const g = at(A.x - 8, 1);
    g.mall.cars[0]!.y = floorY(3);
    run(g, 20);
    expect(g.mall.cars[0]!.dir).toBe(0);
    run(g, 200);
    expect(opening(g.mall.cars[0]!, 1)).toBe('here');
  });
  it('every shaft can be called from every floor it serves, wherever the car was left', () => {
    SHAFTS.forEach((s, i) => {
      for (let f = s.top; f <= s.bottom; f++) for (let c = s.top; c <= s.bottom; c++) {
        const g = at(s.x - 9, f);
        g.mall.cars[i]!.y = floorY(c);
        let came = false;
        for (let n = 0; n < 40 + 48 * 5 && !came; n++) { run(g, 1); came = opening(g.mall.cars[i]!, f) === 'here'; }
        expect(came, s.name + f + c).toBe(true);
        expect(g.mall.p.mode).toBe('play');
      }
    });
  });
  it('crushes a player on a grate when it was not called', () => {
    const g = at(SHAFTS[2]!.x + 16, 3);
    const c = g.mall.cars[2]!;
    c.y = floorY(2);
    c.dir = 1;
    c.target = 4;
    run(g, 30);
    expect(g.mall.p.mode).toBe('dying');
  });
  it('crushes a roof rider at the top of the shaft', () => {
    const g = at(midA, 0);
    g.mall.cars[0]!.y = floorY(1);
    put(g, midA, 0);
    g.mall.p.y = floorY(1) - CEIL;
    run(g, 2);
    expect(g.mall.p.ground).toBe('roof');
    Object.assign(g.mall.cars[0]!, { dir: -1, target: 0, called: true });
    // Called by somebody else: pretend the player is not the one waiting.
    g.mall.cars[0]!.called = false;
    run(g, 40);
    expect(g.mall.p.mode).toBe('dying');
  });
  it('crushes a spy waiting on a grate for 300', () => {
    const g = at(380, 3);
    const s = g.mall.addSpy(midA, 3, 1);
    s.state = 'wait';
    s.wanderT = 1e9;
    const c = g.mall.cars[0]!;
    c.y = floorY(2);
    c.dir = 1;
    c.target = 3;
    run(g, 40);
    expect(g.run.score).toBe(300);
  });
  it('the automatic car waits about 2 s, then visits random other floors, but never leaves with someone inside', () => {
    const cars = newCars();
    const rng = new Rng(5);
    const io = { drive: 0 as const, playerInside: false, occupied: false };
    let n = 0;
    const moving = (): boolean => cars[2]!.dir !== 0;
    while (!moving()) { stepCar(cars[2]!, 2, rng, io); n++; }
    expect(n).toBe(CAR_WAIT);
    const seen = new Set<number>();
    for (let i = 0; i < 20000; i++) if (stepCar(cars[2]!, 2, rng, io)) seen.add(cars[2]!.y);
    expect(seen.size).toBe(5);
    while (moving()) stepCar(cars[2]!, 2, rng, io);
    const y = cars[2]!.y;
    for (let i = 0; i < 1000; i++) stepCar(cars[2]!, 2, rng, { ...io, occupied: true });
    expect(cars[2]!.y).toBe(y);
  });
  it('manual cars stay where they are left', () => {
    const g = at(300, 1);
    run(g, 1000);
    expect(g.mall.cars[1]!.y).toBe(floorY(B.start));
  });
});

describe('escalators', () => {
  it('carry the player up and down', () => {
    for (const e of ESCALATORS) {
      const g = at(e.bottomX + 3, e.lower);
      g.step(press(BTN.UP));
      run(g, 90);
      expect([g.mall.p.y, Math.round(g.mall.p.x)]).toEqual([floorY(e.upper), e.topX]);
      g.step(press(BTN.DOWN));
      run(g, 90);
      expect([g.mall.p.y, Math.round(g.mall.p.x)]).toEqual([floorY(e.lower), e.bottomX]);
    }
  });
});

describe('spies', () => {
  it('first appear about 5 s in, 64 to 200 px away, at most four', () => {
    const g = at(300, 2, 3, false);
    g.mall.spawnT = 300;
    let first = 0;
    for (let i = 1; i < 4000; i++) {
      const before = new Set(g.mall.spies.map((s) => s.id));
      g.mall.p.inv = 100;
      run(g, 1);
      for (const s of g.mall.spies) if (!before.has(s.id)) {
        first ||= i;
        expect(Math.abs(s.x - g.mall.p.x)).toBeGreaterThanOrEqual(63);
        expect(Math.abs(s.x - g.mall.p.x)).toBeLessThanOrEqual(201);
      }
      expect(g.mall.spies.filter((s) => s.state !== 'dying').length).toBeLessThanOrEqual(4);
    }
    expect(first).toBeGreaterThan(280);
    expect(first).toBeLessThan(700);
  });
  it('shoot no sooner than 2 s after appearing, after a half-second telegraph, about every 2.5 s', () => {
    for (let seed = 1; seed < 12; seed++) {
      const g = at(300, 2, seed);
      const s = g.mall.addSpy(400, 2, -1);
      const shots: number[] = [];
      let aim = 0;
      for (let i = 1; i < 900; i++) {
        g.mall.p.inv = 100;
        const n = sounds(run(g, 1), 'enemyShot');
        if (n) {
          shots.push(i);
          expect(aim).toBeGreaterThanOrEqual(TELEGRAPH - 1);
        }
        aim = s.state === 'aim' ? aim + 1 : 0;
      }
      expect(shots[0]).toBeGreaterThanOrEqual(FIRST_SHOT - 1);
      for (let i = 1; i < shots.length; i++) expect(shots[i]! - shots[i - 1]!).toBeGreaterThanOrEqual(120);
      expect(shots.length).toBeGreaterThanOrEqual(4);
    }
  });
  it('never shoot more often than once a second, and get faster every loop up to a cap', () => {
    let last = difficulty(1);
    for (let l = 2; l < 30; l++) {
      const d = difficulty(l);
      expect(d.spySpeed).toBeGreaterThanOrEqual(last.spySpeed);
      expect(d.shootEvery).toBeLessThanOrEqual(last.shootEvery);
      expect(d.spawnEvery).toBeLessThanOrEqual(last.spawnEvery);
      expect(d.alarmAt).toBeLessThanOrEqual(last.alarmAt);
      expect(d.shootEvery).toBeGreaterThanOrEqual(60);
      last = d;
    }
    expect(difficulty(2).spySpeed / difficulty(1).spySpeed).toBeCloseTo(1.1, 5);
    expect(difficulty(1).spawnEvery / difficulty(2).spawnEvery).toBeCloseTo(1.15, 5);
    expect(difficulty(1).alarmAt - difficulty(2).alarmAt).toBe(1200);
    expect(difficulty(50).spySpeed).toBeLessThanOrEqual(1);
    expect(difficulty(1, true).maxSpies).toBe(8);
    expect(difficulty(1, true).spawnEvery).toBe(difficulty(1).spawnEvery / 2);
  });
  it('duck about one volley in ten', () => {
    expect(SPY_DUCK_CHANCE).toBe(0.1);
    let ducks = 0;
    const n = 600;
    const g = at(300, 2, 5);
    for (let i = 0; i < n; i++) {
      g.mall.spies = [];
      g.mall.bullets = [];
      g.mall.bubbles = [];
      g.mall.drops = [];
      Object.assign(g.mall.p, { x: 300, cooldown: 0, inv: 100, face: 1 });
      run(g, 32);
      const s = g.mall.addSpy(370, 2, 1);
      s.state = 'walk';
      s.cd = 1e9;
      g.step(press(BTN.A));
      run(g, 25);
      if (g.mall.spies.some((q) => q.state !== 'dying' && q === s)) ducks++;
    }
    expect(ducks / n).toBeGreaterThan(0.05);
    expect(ducks / n).toBeLessThan(0.16);
  });
  it('never walk into a pit', () => {
    for (let seed = 1; seed < 15; seed++) {
      const g = at(500, 1, seed);
      g.mall.cars[0]!.y = floorY(3);
      const spies = [g.mall.addSpy(130, 1, 1), g.mall.addSpy(230, 1, -1)];
      for (let i = 0; i < 900; i++) {
        run(g, 1);
        for (const s of spies) { s.far = 0; expect(s.y).toBe(floorY(1)); }
      }
    }
  });
  it('ignore a hidden player, and touching one kills', () => {
    const g = at(BOOTH.x, 2);
    g.step(press(BTN.UP));
    expect(g.mall.p.mode).toBe('booth');
    const s = g.mall.addSpy(BOOTH.x, 2, 1);
    s.state = 'walk';
    run(g, 60);
    expect(g.mall.p.mode).toBe('booth');
    const h = at(300, 2);
    h.mall.addSpy(304, 2, -1).state = 'walk';
    run(h, 3);
    expect(h.mall.p.mode).toBe('dying');
  });
  it('fall to a jump-kick for 100', () => {
    const g = at(300, 2);
    g.mall.addSpy(328, 2, 1).state = 'walk';
    g.step(press(BTN.B | BTN.RIGHT));
    run(g, 20, BTN.RIGHT);
    expect(g.run.score).toBe(100);
    expect(g.mall.p.mode).toBe('play');
  });
});

describe('lights', () => {
  it('a standing shot drops a lamp, which kills for 300 and darkens the floor', () => {
    const l = LAMPS.findIndex((q) => q.floor === 2 && q.x === 320);
    const g = at(260, 2);
    g.mall.addSpy(320, 2, 1).cd = 1e9;
    g.mall.spies[0]!.volley = 1e9;
    // Shoot the lamp, not the spy: aim is the same height, so put the spy down on one knee first.
    g.mall.spies[0]!.state = 'duck';
    g.mall.spies[0]!.t = -100;
    g.step(press(BTN.A));
    run(g, 40);
    expect(g.mall.lamps[l]!.state).toBe('gone');
    expect(g.run.score).toBe(300);
    expect(g.mall.dark).toHaveLength(1);
    run(g, 130);
    expect(g.mall.dark).toHaveLength(0);
  });
  it('a ducking shot misses the lamp', () => {
    const g = at(260, 2);
    run(g, 2, BTN.DOWN);
    g.step({ held: BTN.DOWN | BTN.A, pressed: BTN.A });
    run(g, 40, BTN.DOWN);
    expect(g.mall.lamps.find((q) => q.floor === 2 && q.x === 320)!.state).toBe('hang');
  });
  it('a disco ball rolls the way it was shot, flattens spies and drops into pits', () => {
    const g = at(360, 3);
    g.mall.cars[2]!.y = floorY(4);
    const l = g.mall.lamps.find((q) => q.floor === 3 && q.x === 432)!;
    const s = g.mall.addSpy(446, 3, 1);
    s.state = 'duck';
    s.t = -200;
    s.volley = 1e9;
    g.step(press(BTN.A));
    run(g, 90);
    expect(g.run.score).toBe(300);
    expect(l.state).toBe('gone');
    expect(l.y).toBeGreaterThan(floorY(3));
  });
  it('a rolling ball kills the player too', () => {
    const g = at(360, 3);
    Object.assign(g.mall.lamps.find((q) => q.floor === 3 && q.x === 298)!, { state: 'roll', y: floorY(3), dir: 1, vy: 0 });
    run(g, 40);
    expect(g.mall.p.mode).toBe('dying');
  });
});

describe('mall life', () => {
  it('wet floor: slides at walking speed without control, and the kick keeps kicking', () => {
    const g = at(290, 4);
    g.mall.wet.push({ x: 300, t: 600 });
    run(g, 12, BTN.RIGHT);
    expect(g.mall.p.slide).toBe(1);
    const x = g.mall.p.x;
    run(g, 20, BTN.LEFT);
    expect(g.mall.p.x).toBeCloseTo(x + 20, 5);
    run(g, 40);
    expect(g.mall.p.slide).toBe(0);
    expect(g.mall.p.x).toBeGreaterThanOrEqual(300 + SLIP_W);
    const h = at(278, 4);
    h.mall.wet.push({ x: 300, t: 600 });
    h.mall.addSpy(342, 4, 1).state = 'duck';
    h.mall.spies[0]!.t = -200;
    h.step(press(BTN.B | BTN.RIGHT));
    run(h, 50);
    expect(h.run.score).toBe(300);
  });
  it('the janitor never mops a shaft opening, and bullets pass through him', () => {
    const g = at(100, 1, 4);
    g.mall.janitor.t = 1;
    for (let i = 0; i < 20000; i++) {
      run(g, 1);
      g.run.paT = 1e9;
      for (const w of g.mall.wet) for (const s of SHAFTS) if (serves(s, 4)) expect(w.x + SLIP_W <= s.x || w.x >= s.x + SHAFT_W).toBe(true);
    }
    expect(JANITOR_RANGE[1]).toBeLessThan(SHAFTS[2]!.x);
  });
  it('walkers block bullets, cost 200 points and never die', () => {
    const g = at(300, 3);
    g.run.score = 1000;
    g.mall.walkers.push({ x: 350, dir: 1, x0: 340, x1: 360, anim: 0, hey: 0 });
    g.step(press(BTN.A));
    run(g, 20);
    expect(g.run.score).toBe(800);
    expect(g.mall.bubbles.some((b) => b.text === T.hey)).toBe(true);
    expect(g.mall.walkers).toHaveLength(1);
    expect(g.mall.bullets).toHaveLength(0);
  });
  it('walkers push the player along but never into a shaft', () => {
    const g = at(300, 3);
    g.mall.walkers.push({ x: 296, dir: 1, x0: 204, x1: 436, anim: 0, hey: 0 });
    run(g, 200);
    expect(g.mall.p.x).toBeGreaterThan(320);
    expect(g.mall.p.x).toBeLessThan(SHAFTS[2]!.x);
    expect(g.mall.p.mode).toBe('play');
  });
  it('the cop chases whoever shoots in front of him, detains for 3 s and 500 points, and cannot be shot', () => {
    const g = at(300, 2);
    g.run.score = 1000;
    Object.assign(g.mall.cop, { floor: 2, x: 240, dir: 1, x0: 200, x1: 430 });
    g.step(press(BTN.A));
    expect(g.mall.cop.chase).toBeGreaterThan(0);
    run(g, 90);
    expect(g.mall.p.mode).toBe('frozen');
    expect(g.run.score).toBe(500);
    expect(g.run.lives).toBe(3);
    run(g, 180);
    expect(g.mall.p.mode).toBe('play');
    const h = at(340, 2);
    Object.assign(h.mall.cop, { floor: 2, x: 400, dir: 1, x0: 390, x1: 430 });
    const ev = [...h.step(press(BTN.A)), ...run(h, 20)];
    expect(h.mall.cop.chase).toBe(0);
    expect(sounds(ev, 'ping')).toBe(1);
  });
  it('a death lifts the freeze', () => {
    const g = at(300, 2);
    g.mall.p.mode = 'frozen';
    g.mall.p.t = 0;
    g.mall.hurt();
    run(g, 90);
    expect(g.mall.p.mode).toBe('play');
  });
  it('kiosks point at the nearest package store, then cool down', () => {
    const g = at(KIOSKS[1]!.x, 2);
    g.step(press(BTN.UP));
    expect(g.mall.kioskPanel?.target).toBe('kgb');
    run(g, 210);
    expect(g.mall.kioskPanel).toBeNull();
    g.step(press(BTN.UP));
    expect(g.mall.kioskPanel).toBeNull();
    g.mall.kiosks[1]!.cooldown = 0;
    g.run.stores.get('kgb')!.cleared = true;
    run(g, 1);
    g.step(press(BTN.UP));
    expect(g.mall.kioskPanel?.target).not.toBe('kgb');
  });
  it('the photo booth hides for 5 s and gives one strip per game', () => {
    const g = at(BOOTH.x, 2);
    g.step(press(BTN.UP));
    run(g, 290);
    expect(g.mall.p.mode).toBe('booth');
    run(g, 15);
    expect(g.mall.p.mode).toBe('play');
    expect(g.run.inventory).toEqual(['PHOTO STRIP']);
    g.step(press(BTN.UP));
    run(g, 310);
    expect(g.run.inventory).toHaveLength(1);
  });
  it('fountains spray 3 to 5 coins, then rest', () => {
    const g = at(FOUNTAINS[0]!.x + 60, 2);
    g.mall.p.face = -1;
    g.step(press(BTN.A));
    run(g, 16);
    const n = g.mall.coins.length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
    g.step(press(BTN.A));
    run(g, 16);
    expect(g.mall.coins.length).toBeLessThanOrEqual(n);
    put(g, g.mall.coins[0]!.x, 2);
    run(g, 40);
    expect(g.run.score).toBeGreaterThanOrEqual(50);
  });
  it('gold coins turn up about once in twenty sprays', () => {
    const g = at(FOUNTAINS[0]!.x + 60, 2, 11);
    let gold = 0;
    g.mall.p.face = -1;
    for (let i = 0; i < 800; i++) {
      g.mall.coins = [];
      g.mall.bullets = [];
      g.mall.fountains[0]!.cooldown = 0;
      g.mall.p.cooldown = 0;
      g.step(press(BTN.A));
      run(g, 14);
      if (g.mall.coins.some((c) => c.gold)) gold++;
    }
    expect(gold / 800).toBeGreaterThan(0.025);
    expect(gold / 800).toBeLessThan(0.08);
  });
});

describe('the exit', () => {
  it('refuses to start with packages missing', () => {
    const g = at(WAGON.x, 5);
    g.run.packages = 4;
    const ev = g.step(press(BTN.UP));
    expect(g.run.banner?.lines).toEqual(['PACKAGES LEFT: 2']);
    expect(sounds(ev, 'buzzer')).toBe(1);
    expect(g.scene).toBe('mall');
  });
  it('clears the level exactly once', () => {
    const g = at(WAGON.x, 5);
    g.run.packages = 6;
    const ev = [...g.step(press(BTN.UP)), ...g.step(press(BTN.UP)), ...g.step(press(BTN.UP)), ...run(g, 100, BTN.UP)];
    expect(ev.filter((e) => e.t === 'levelClear')).toHaveLength(1);
    expect(g.scene).toBe('clear');
  });
  it('store doors open only for open stores', () => {
    const g = at(doorX(storeDef('forever12')), 1);
    g.step(press(BTN.UP));
    run(g, 40);
    expect(g.scene).toBe('store');
    const h = at(doorX(storeDef('blockbluster')), 2);
    h.step(press(BTN.UP));
    run(h, 40);
    expect(h.scene).toBe('mall');
    const k = at(doorX(storeDef('kgb')), 2);
    k.run.stores.get('kgb')!.cleared = true;
    k.step(press(BTN.UP));
    run(k, 40);
    expect(k.scene).toBe('mall');
    hush(k);
  });
});
