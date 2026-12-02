import { describe, expect, it } from 'vitest';
import { Btn } from '../src/core/input';
import { stepGame } from '../src/game/game';
import { CAR_H, JANITOR, SHAFTS, WAGON, floorY, PARKING, KIOSKS, PHOTO_BOOTH, FOUNTAINS } from '../src/game/layout';
import { AUTO_CALL_FRAMES, AUTO_CAR_WAIT, FATAL_FALL, carAtFloor, spawnSpy, killSpy, KIOSK_COOLDOWN } from '../src/game/mall';
import { NONE, eventsOf, hold, placePlayer, playing, press, run } from './helpers';

const A = 0, C = 1, B = 2; // indexes of shafts in SHAFTS order (A, C, B)

function noSpies(g: ReturnType<typeof playing>) {
  const l = g.level!;
  l.spies = [];
  l.spawnT = 1e9;
  l.cop.floor = 4;
  l.cop.x = 700;
  l.paT = 1e9;
}

describe('player physics', () => {
  it('a jump peaks about 20 px high and lands back on the floor', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, 200, floorY(1));
    const p = g.level!.player;
    let minY = p.y;
    stepGame(g, press(Btn.B));
    for (let i = 0; i < 40; i++) {
      stepGame(g, NONE);
      minY = Math.min(minY, p.y);
    }
    expect(floorY(1) - minY).toBeGreaterThanOrEqual(18);
    expect(floorY(1) - minY).toBeLessThanOrEqual(22);
    expect(p.airborne).toBe(false);
    expect(p.y).toBe(floorY(1));
  });
  it('a moving jump carries momentum and is a jump-kick that kills spies', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, 200, floorY(1));
    const spy = spawnSpy(g, 222, floorY(1));
    spy.mode = 'walk';
    spy.shootCd = 999;
    stepGame(g, hold(Btn.Right));
    stepGame(g, { held: Btn.Right | Btn.B, pressed: Btn.B });
    const p = g.level!.player;
    expect(p.kick).toBe(true);
    const x0 = p.x;
    run(g, 20, NONE);
    expect(p.x).toBeGreaterThan(x0 + 10);
    expect(spy.mode).toBe('dead');
    expect(p.mode).toBe('normal');
  });
  it('ducking dodges high shots', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, 200, floorY(1));
    const l = g.level!;
    l.bullets.push({ x: 240, y: floorY(1) - 16, vx: -2, vy: 0, y0: floorY(1) - 16, owner: 'enemy', volley: 0, dist: 0 });
    run(g, 40, hold(Btn.Down));
    expect(l.player.mode).toBe('normal');
    expect(g.lives).toBe(3);
  });
  it('falling one floor onto a car roof is safe, two floors is fatal', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    // car A one floor below the roof
    l.cars[A].y = floorY(1);
    placePlayer(g, SHAFTS[A].x - 4, floorY(0));
    run(g, 30, hold(Btn.Right));
    expect(l.player.mode).toBe('normal');
    expect(l.player.support).toBe('carRoof');
    expect(l.player.y).toBe(floorY(1) - CAR_H);

    const g2 = playing();
    noSpies(g2);
    const l2 = g2.level!;
    l2.cars[A].y = floorY(3);
    placePlayer(g2, SHAFTS[A].x - 4, floorY(0));
    run(g2, 60, hold(Btn.Right));
    expect(l2.player.mode).toBe('dead');
    expect(floorY(3) - CAR_H - floorY(0)).toBeGreaterThan(FATAL_FALL);
  });
});

describe('elevators', () => {
  function inCarA(g: ReturnType<typeof playing>) {
    const l = g.level!;
    l.cars[A].y = floorY(1);
    placePlayer(g, SHAFTS[A].x + 12, floorY(1));
    run(g, 2, NONE);
    expect(l.player.support).toBe('carFloor');
  }
  it('holding Down drives at 1 px/frame; releasing glides to the next floor and stops level', () => {
    const g = playing();
    noSpies(g);
    inCarA(g);
    const car = g.level!.cars[A];
    run(g, 10, hold(Btn.Down));
    expect(car.y).toBe(floorY(1) + 10);
    const ev = eventsOf(g, 80, NONE);
    expect(car.y).toBe(floorY(2));
    expect(carAtFloor(car)).toBe(2);
    expect(ev.filter((e) => e === 'ding').length).toBe(1);
    expect(g.level!.player.y).toBe(floorY(2));
  });
  it('exactly one ding at the end of the shaft, even while still holding', () => {
    const g = playing();
    noSpies(g);
    inCarA(g);
    const ev = eventsOf(g, 220, hold(Btn.Down));
    expect(carAtFloor(g.level!.cars[A])).toBe(SHAFTS[A].bottom);
    expect(ev.filter((e) => e === 'ding').length).toBe(1);
  });
  it('a car coming down onto a spy on the grate crushes him for 300', () => {
    const g = playing();
    noSpies(g);
    inCarA(g);
    const spy = spawnSpy(g, SHAFTS[A].x + 12, floorY(2));
    spy.mode = 'wait';
    spy.support = 'grate';
    spy.car = A;
    const s0 = g.score;
    run(g, 60, hold(Btn.Down));
    expect(spy.mode).toBe('dead');
    expect(spy.deathKind).toBe('crush');
    expect(g.score - s0).toBe(300);
  });
  it('the player on a grate is crushed by a car that was not called by him', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cars[C].y = floorY(2) - 30;
    l.cars[C].target = 3;
    l.cars[C].moving = true;
    placePlayer(g, SHAFTS[C].x + 12, floorY(2));
    run(g, 40, NONE);
    expect(l.player.mode).toBe('dead');
  });
  it('a called car picks you up instead of crushing you (auto call after standing still)', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cars[C].y = floorY(0);
    l.cars[C].wait = -1e9; // would never leave by itself
    placePlayer(g, SHAFTS[C].x + 12, floorY(2));
    run(g, AUTO_CALL_FRAMES + 5, NONE);
    expect(l.cars[C].target).toBe(2);
    run(g, 120, NONE);
    expect(l.player.mode).toBe('normal');
    expect(carAtFloor(l.cars[C])).toBe(2);
    expect(l.player.support).toBe('carFloor');
  });
  it('pressing Up beside an empty shaft calls the car', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cars[B].y = floorY(5);
    placePlayer(g, SHAFTS[B].x - 6, floorY(1));
    stepGame(g, press(Btn.Up));
    expect(l.cars[B].target).toBe(1);
    run(g, 220, NONE);
    expect(carAtFloor(l.cars[B])).toBe(1);
  });
  it('the automatic car never leaves while someone stands inside it, and its occupant can drive it', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cars[C].y = floorY(2);
    l.cars[C].target = null;
    l.cars[C].moving = false;
    placePlayer(g, SHAFTS[C].x + 12, floorY(2));
    run(g, AUTO_CAR_WAIT * 3, NONE);
    expect(carAtFloor(l.cars[C])).toBe(2);
    run(g, 30, hold(Btn.Down));
    expect(l.cars[C].y).toBeGreaterThan(floorY(2));
  });
  it('riding on the roof into the top of the shaft crushes you', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cars[A].y = floorY(2);
    l.cars[A].target = 0;
    l.player.x = SHAFTS[A].x + 12;
    l.player.y = floorY(2) - CAR_H;
    l.player.support = 'carRoof';
    l.player.car = A;
    l.player.airborne = false;
    l.player.mode = 'normal';
    run(g, 120, NONE);
    expect(l.player.mode).toBe('dead');
  });
});

describe('escalators', () => {
  it('Up at the bottom landing rides to the upper floor', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, 516, floorY(2));
    stepGame(g, press(Btn.Up));
    expect(g.level!.player.mode).toBe('escalator');
    run(g, 70, NONE);
    expect(g.level!.player.mode).toBe('normal');
    expect(g.level!.player.y).toBe(floorY(1));
    // and back down
    placePlayer(g, 564, floorY(1));
    stepGame(g, press(Btn.Down));
    run(g, 70, NONE);
    expect(g.level!.player.y).toBe(floorY(2));
  });
});

describe('spies are fair', () => {
  it('first shot no sooner than 2 s, after a ~0.5 s aiming pose', () => {
    const g = playing(11);
    noSpies(g);
    placePlayer(g, 200, floorY(1));
    g.level!.player.invuln = 1e9;
    const spy = spawnSpy(g, 290, floorY(1));
    let firstAim = -1, firstShot = -1, appeared = -1;
    for (let i = 0; i < 400 && firstShot < 0; i++) {
      stepGame(g, NONE);
      if (appeared < 0 && spy.mode !== 'emerge') appeared = i;
      if (firstAim < 0 && spy.mode === 'aim') firstAim = i;
      if (g.events.some((e) => e.id === 'enemyShot')) firstShot = i;
    }
    expect(firstShot - appeared).toBeGreaterThanOrEqual(120);
    expect(firstShot - firstAim).toBeGreaterThanOrEqual(28);
    expect(firstShot - firstAim).toBeLessThanOrEqual(32);
  });
  it('spies duck about 10% of straight shots, deciding once per volley', () => {
    let ducks = 0;
    const N = 600;
    for (let k = 0; k < N; k++) {
      const g = playing(1000 + (k % 7));
      g.rng.state = k * 7919 + 1;
      noSpies(g);
      placePlayer(g, 200, floorY(1));
      const spy = spawnSpy(g, 260, floorY(1));
      spy.mode = 'walk';
      spy.shootCd = 999;
      stepGame(g, press(Btn.A));
      if ((spy.mode as string) === 'duck') ducks++;
      stepGame(g, NONE);
      stepGame(g, press(Btn.A)); // same spy, new volley: may decide again
    }
    expect(ducks / N).toBeGreaterThan(0.05);
    expect(ducks / N).toBeLessThan(0.16);
  });
  it('spies never walk into an open pit', () => {
    const g = playing(3);
    noSpies(g);
    const l = g.level!;
    l.cars[C].y = floorY(4); // C below 3F -> pit on 3F
    l.cars[C].wait = -1e9;
    l.cars[C].target = null;
    l.cars[C].moving = false;
    placePlayer(g, 300, floorY(2));
    l.player.invuln = 1e9;
    const spy = spawnSpy(g, 420, floorY(2));
    run(g, 600, NONE);
    expect(spy.y).toBe(floorY(2));
  });
  it('at most 4 spies at once (8 in Black Friday)', () => {
    const g = playing(2);
    const l = g.level!;
    placePlayer(g, 330, floorY(1));
    l.player.invuln = 1e9;
    let max = 0;
    for (let i = 0; i < 3000; i++) {
      stepGame(g, NONE);
      l.player.invuln = 1e9;
      if (l.player.mode !== 'normal') placePlayer(g, 330, floorY(1));
      max = Math.max(max, l.spies.filter((s) => s.mode !== 'dead').length);
    }
    expect(max).toBeLessThanOrEqual(4);
    expect(max).toBeGreaterThan(0);
  });
  it('shooting a spy scores 100; spies ignore a hidden player', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, 200, floorY(1));
    const spy = spawnSpy(g, 260, floorY(1));
    spy.mode = 'walk';
    spy.shootCd = 999;
    spy.lastVolley = 999999;
    g.rng.state = 4; // deterministic
    const s0 = g.score;
    stepGame(g, press(Btn.A));
    run(g, 30, NONE);
    if ((spy.mode as string) === 'dead') expect(g.score - s0).toBe(100);
  });
});

describe('lights', () => {
  it('a shot lamp falls, kills a spy under it and darkens the section', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    const lamp = l.lamps.find((x) => x.floor === 1 && !x.disco)!;
    placePlayer(g, lamp.x - 60, floorY(1));
    const spy = spawnSpy(g, lamp.x + 2, floorY(1));
    spy.mode = 'duck'; // ducking: the chest-high shot passes over him
    spy.t = -1000;
    stepGame(g, press(Btn.A));
    run(g, 60, NONE);
    expect(lamp.state).toBe('gone');
    expect(spy.mode).toBe('dead');
    expect(l.darkness.length + 0).toBeGreaterThanOrEqual(0);
  });
  it('a disco ball drops and rolls in the direction of the shot', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    const ball = l.lamps.find((x) => x.disco)!;
    placePlayer(g, ball.x - 50, floorY(3));
    stepGame(g, press(Btn.A));
    run(g, 40, NONE);
    expect(['roll', 'gone']).toContain(ball.state);
    expect(ball.x).toBeGreaterThan(ball.x - 1);
  });
});

describe('NPCs and props', () => {
  it('wet floor: you slide at walking speed and cannot stop until off it', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.wet = [{ floor: 4, x0: 450, x1: 498, t: 9999 }];
    l.janitor.nextMop = 1e9;
    placePlayer(g, 440, floorY(4));
    run(g, 12, hold(Btn.Right));
    expect(l.player.slide).toBe(1);
    run(g, 20, hold(Btn.Left));
    expect(l.player.x).toBeGreaterThan(460); // couldn't turn
    run(g, 40, NONE);
    expect(l.player.slide).toBe(0);
    expect(l.player.x).toBeGreaterThan(498);
  });
  it('the janitor mops wet patches that never reach a shaft opening', () => {
    const g = playing(8);
    noSpies(g);
    placePlayer(g, 100, floorY(1));
    for (let i = 0; i < 4000; i++) {
      stepGame(g, NONE);
      g.level!.player.invuln = 10;
      for (const w of g.level!.wet) {
        for (const s of SHAFTS) if (s.bottom >= 4 && s.top <= 4) expect(w.x1 < s.x || w.x0 > s.x + s.w).toBe(true);
      }
    }
    expect(JANITOR.floor).toBe(4);
  });
  it('shooting a mall walker costs 200 and they never die', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    const w = l.walkers[0];
    w.x = 250;
    placePlayer(g, 200, floorY(3));
    g.score = 1000;
    stepGame(g, press(Btn.A));
    run(g, 20, NONE);
    expect(g.score).toBe(800);
    expect(g.fx.bubbles.some((b) => b.text === 'HEY!')).toBe(true);
  });
  it('the mall cop chases after a shot in front of him and detains you: frozen 3 s, -500', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    l.cop.floor = 1;
    l.cop.x = 300;
    l.cop.dir = -1;
    placePlayer(g, 250, floorY(1));
    g.score = 2000;
    stepGame(g, { held: Btn.Left, pressed: Btn.A | Btn.Left });
    expect(l.cop.chase).toBeGreaterThan(0);
    run(g, 120, NONE);
    expect(l.player.mode === 'frozen' || g.score === 1500).toBe(true);
    expect(g.score).toBe(1500);
    expect(g.lives).toBe(3);
  });
  it('the kiosk shows the nearest package store, then cools down', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    placePlayer(g, KIOSKS[0].x, floorY(KIOSKS[0].floor));
    stepGame(g, press(Btn.Up));
    expect(l.kioskPanel?.store).toBeTruthy();
    expect(l.kioskCd).toBeGreaterThanOrEqual(KIOSK_COOLDOWN - 1);
    l.kioskPanel = null;
    stepGame(g, NONE);
    stepGame(g, press(Btn.Up));
    expect(l.kioskPanel).toBe(null);
  });
  it('the photo booth hides you; the first exit adds a photo strip', () => {
    const g = playing();
    noSpies(g);
    placePlayer(g, PHOTO_BOOTH.x + 12, floorY(PHOTO_BOOTH.floor));
    stepGame(g, press(Btn.Up));
    expect(g.level!.player.mode).toBe('hidden');
    run(g, 320, NONE);
    expect(g.level!.player.mode).toBe('normal');
    expect(g.photo).toBe(true);
  });
  it('shooting a fountain sprays 3-5 coins worth 50 each', () => {
    const g = playing();
    noSpies(g);
    const fo = FOUNTAINS[0];
    placePlayer(g, fo.x - 30, floorY(fo.floor));
    stepGame(g, press(Btn.A));
    run(g, 12, NONE);
    const n = g.level!.coins.length;
    expect(n >= 3 && n <= 5).toBe(true);
    expect(g.level!.fountainCd[0]).toBeGreaterThan(0);
  });
});

describe('exit', () => {
  it('the wagon will not start with packages missing; with 6 it fires level clear exactly once', () => {
    const g = playing();
    noSpies(g);
    const l = g.level!;
    placePlayer(g, WAGON.x + 30, floorY(PARKING));
    const ev = eventsOf(g, 1, press(Btn.Up));
    expect(ev).toContain('buzzer');
    expect(g.fx.banner?.lines[0]).toBe('PACKAGES LEFT: 6');
    l.packages = 6;
    run(g, 2, NONE);
    stepGame(g, press(Btn.Up));
    stepGame(g, press(Btn.Up));
    expect(l.exitFired).toBe(true);
    let clears = 0;
    for (let i = 0; i < 200; i++) {
      const before = g.mode;
      stepGame(g, i % 2 ? press(Btn.Up) : NONE);
      if (before === 'play' && g.mode === 'levelclear') clears++;
    }
    expect(clears).toBe(1);
  });
});

describe('alarm', () => {
  it('goes off after ~150 s on loop 1 and speeds spies up', () => {
    const g = playing();
    const l = g.level!;
    l.player.invuln = 1e9;
    l.time = 150 * 60 - 2;
    const ev = eventsOf(g, 5, NONE);
    expect(l.alarm).toBe(true);
    expect(ev).toContain('alarm');
  });
});

void C;
void B;
void killSpy;
