import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/rng';
import { createLevel, createRoom } from '../src/game/level';
import { createRun } from '../src/game/game';
import { fixtureSpots, ROOMS, roomSize, validateRoom } from '../src/game/store/rooms';
import {
  ESCALATORS, FOUNTAINS, KIOSKS, LAMP_SPOTS, SHAFTS, SHAFT_IDS, SHAFT_W, STORES, STORE_W, WAGON,
  WALKER_RANGES, WET_LIMITS, JANITOR_FLOOR, BOOTH, doorX,
} from '../src/game/mall/layout';

const open = STORES.filter((s) => s.role !== 'closed');

describe('store templates', () => {
  it('exist for all ten open stores and none of the closed ones', () => {
    expect(open).toHaveLength(10);
    for (const s of STORES) expect(!!ROOMS[s.id], s.id).toBe(s.role !== 'closed');
  });

  it('are all valid: walls, door, reachable fixtures, guards', () => {
    for (const s of open) expect(validateRoom(ROOMS[s.id]!), s.id).toEqual([]);
  });

  it('are 16x11 and each laid out differently', () => {
    const layouts = new Set(open.map((s) => ROOMS[s.id]!.rows.join('')));
    expect(layouts.size).toBe(10);
    for (const s of open) expect(roomSize(ROOMS[s.id]!)).toEqual({ w: 16, h: 11 });
  });

  it('give Forever 12 fitting rooms, KGB toy shelves and Sam Baddy a booth', () => {
    expect(fixtureSpots(ROOMS.forever12!).some((f) => f.type === 'fitting')).toBe(true);
    expect(fixtureSpots(ROOMS.kgbtoys!).some((f) => f.type === 'toyshelf')).toBe(true);
    expect(ROOMS.sambaddy!.rows.join('')).toContain('L');
  });

  it('catch broken layouts', () => {
    const rows = [...ROOMS.forever12!.rows];
    rows[1] = '.' + rows[1]!.slice(1);
    expect(validateRoom({ ...ROOMS.forever12!, rows }).length).toBeGreaterThan(0);
  });
});

describe('level setup', () => {
  it('hides exactly one package in each of the six target stores', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const level = createLevel(createRng(seed), createRun(false));
      let total = 0;
      for (const s of open) {
        const packages = level.rooms[s.id]!.fixtures.filter((f) => f.content.type === 'package').length;
        expect(packages, s.id).toBe(s.role === 'target' ? 1 : 0);
        total += packages;
      }
      expect(total).toBe(6);
    }
  });

  it('never traps a power-up shop', () => {
    const rng = createRng(5);
    for (let i = 0; i < 300; i++) {
      for (const s of STORES.filter((x) => x.role === 'shop')) {
        for (const f of createRoom(rng, s, false).fixtures) expect(['power', 'nothing']).toContain(f.content.type);
      }
    }
  });

  it('puts a power-up in every non-package fixture on Black Friday', () => {
    const level = createLevel(createRng(3), createRun(true));
    for (const s of open) {
      for (const f of level.rooms[s.id]!.fixtures) expect(['power', 'package']).toContain(f.content.type);
    }
  });

  it('mostly stocks food at Hot Spy on a Stick', () => {
    const rng = createRng(8);
    let food = 0;
    let other = 0;
    const hotspy = STORES.find((s) => s.id === 'hotspy')!;
    for (let i = 0; i < 300; i++) {
      for (const f of createRoom(rng, hotspy, true).fixtures) {
        if (f.content.type !== 'power') continue;
        if (['cinnabomb', 'juice', 'pretzel'].includes(f.content.kind)) food++;
        else other++;
      }
    }
    expect(food).toBeGreaterThan(other * 3);
  });

  it('is identical for the same seed', () => {
    const a = createLevel(createRng(77), createRun(false));
    const b = createLevel(createRng(77), createRun(false));
    expect(a).toEqual(b);
  });
});

describe('floor plan', () => {
  it('serves the floors in the brief', () => {
    expect([SHAFTS.A.top, SHAFTS.A.bottom]).toEqual([0, 3]);
    expect([SHAFTS.B.top, SHAFTS.B.bottom]).toEqual([1, 5]);
    expect([SHAFTS.C.top, SHAFTS.C.bottom]).toEqual([0, 4]);
    expect(SHAFTS.C.auto).toBe(true);
    expect(SHAFT_IDS.filter((id) => SHAFTS[id].bottom === 5)).toEqual(['B']);
    expect(STORES).toHaveLength(13);
  });

  it('never overlaps storefronts, shafts and lamps', () => {
    for (const s of STORES) {
      for (const id of SHAFT_IDS) {
        const shaft = SHAFTS[id];
        if (s.floor < shaft.top || s.floor > shaft.bottom) continue;
        expect(s.x + STORE_W <= shaft.x - 2 || s.x >= shaft.x + SHAFT_W + 2, s.id + ' ' + id).toBe(true);
      }
      for (const t of STORES) {
        if (t !== s && t.floor === s.floor) expect(Math.abs(t.x - s.x)).toBeGreaterThanOrEqual(STORE_W);
      }
      for (const lamp of LAMP_SPOTS.filter((l) => l.floor === s.floor)) {
        expect(lamp.x + 6 <= s.x || lamp.x - 6 >= s.x + STORE_W, s.id + ' lamp at ' + lamp.x).toBe(true);
      }
    }
  });

  it('keeps the janitor, walkers and props away from the shafts', () => {
    const clear = (floor: number, a: number, b: number) => SHAFT_IDS.every((id) => {
      const s = SHAFTS[id];
      return floor < s.top || floor > s.bottom || b <= s.x || a >= s.x + SHAFT_W;
    });
    expect(clear(JANITOR_FLOOR, ...WET_LIMITS)).toBe(true);
    for (const [a, b] of WALKER_RANGES) expect(clear(3, a, b)).toBe(true);
    for (const l of [...KIOSKS, ...FOUNTAINS, BOOTH, WAGON]) expect(clear(l.floor, l.x - 10, l.x + 10)).toBe(true);
  });

  it('lets every floor, door, kiosk and the getaway car be reached from the roof', () => {
    // A floor is cut into stretches by the shafts that serve it.
    const stretches = (floor: number) => {
      const cuts = SHAFT_IDS.map((id) => SHAFTS[id]).filter((s) => floor >= s.top && floor <= s.bottom).sort((a, b) => a.x - b.x);
      const edges = [0, ...cuts.flatMap((s) => [s.x, s.x + SHAFT_W]), 768];
      return Array.from({ length: edges.length / 2 }, (_, i) => [edges[i * 2]!, edges[i * 2 + 1]!] as const);
    };
    const node = (floor: number, x: number) => floor + ':' + stretches(floor).findIndex(([a, b]) => x >= a && x <= b);
    const links = new Map<string, Set<string>>();
    const link = (a: string, b: string) => {
      links.set(a, (links.get(a) ?? new Set()).add(b));
      links.set(b, (links.get(b) ?? new Set()).add(a));
    };
    for (const id of SHAFT_IDS) {
      const s = SHAFTS[id];
      const doors: string[] = [];
      for (let f = s.top; f <= s.bottom; f++) doors.push(node(f, s.x - 1), node(f, s.x + SHAFT_W + 1));
      for (const d of doors) link(doors[0]!, d);
    }
    for (const e of ESCALATORS) link(node(e.lower.floor, e.lower.x), node(e.upper.floor, e.upper.x));
    const seen = new Set([node(0, 104)]);
    const queue = [...seen];
    while (queue.length) {
      for (const n of links.get(queue.shift()!) ?? []) {
        if (!seen.has(n)) {
          seen.add(n);
          queue.push(n);
        }
      }
    }
    for (let f = 0; f <= 5; f++) expect([...seen].some((n) => n.startsWith(f + ':')), 'floor ' + f).toBe(true);
    for (const s of open) expect(seen.has(node(s.floor, doorX(s))), s.id).toBe(true);
    for (const k of KIOSKS) expect(seen.has(node(k.floor, k.x))).toBe(true);
    expect(seen.has(node(WAGON.floor, WAGON.x))).toBe(true);
  });
});
