import { describe, expect, it } from 'vitest';
import { Rng } from '../src/core/rng';
import { ESCALATORS, NUM_FLOORS, SHAFTS, STORES, TARGET_STORES, LAMPS, JANITOR, WET_W, shaftOpeningsOn, WALKERS } from '../src/game/layout';
import { ROOM_TEMPLATES, SEARCHABLE, isSolidChar, parseRoom, reachable } from '../src/game/rooms';
import { makeRoomContents, newLevel } from '../src/game/setup';
import { THEMES } from '../src/art/required';

describe('mall layout', () => {
  it('has 6 floors, 13 storefronts, 6 target stores, 3 closed, 4 power-up shops', () => {
    expect(NUM_FLOORS).toBe(6);
    expect(STORES.length).toBe(13);
    expect(TARGET_STORES.length).toBe(6);
    expect(STORES.filter((s) => s.role === 'closed').length).toBe(3);
    expect(STORES.filter((s) => s.role === 'powerup').length).toBe(4);
  });
  it('every floor can be reached from the roof (elevators + escalators)', () => {
    const adj = new Map<number, Set<number>>();
    const link = (a: number, b: number) => {
      if (!adj.has(a)) adj.set(a, new Set());
      if (!adj.has(b)) adj.set(b, new Set());
      adj.get(a)!.add(b);
      adj.get(b)!.add(a);
    };
    for (const s of SHAFTS) for (let f = s.top; f < s.bottom; f++) link(f, f + 1);
    for (const e of ESCALATORS) link(e.floorBottom, e.floorTop);
    const seen = new Set([0]);
    const q = [0];
    while (q.length) for (const n of adj.get(q.shift()!) ?? []) if (!seen.has(n)) (seen.add(n), q.push(n));
    expect(seen.size).toBe(NUM_FLOORS);
    // P is only reachable through shaft B
    expect(SHAFTS.filter((s) => s.bottom === 5).map((s) => s.id)).toEqual(['B']);
  });
  it('stores, shafts and fixtures do not overlap on a floor; lamps avoid signs and shafts', () => {
    for (let f = 1; f <= 4; f++) {
      const spans = [...STORES.filter((s) => s.floor === f).map((s) => [s.x, s.x + s.w]), ...shaftOpeningsOn(f).map((o) => [o.x0, o.x1])].sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < spans.length; i++) expect(spans[i][0]).toBeGreaterThanOrEqual(spans[i - 1][1]);
    }
    for (const l of LAMPS) {
      expect(STORES.some((s) => s.floor === l.floor && l.x > s.x - 4 && l.x < s.x + s.w + 4)).toBe(false);
      expect(shaftOpeningsOn(l.floor).some((o) => l.x > o.x0 - 8 && l.x < o.x1 + 8)).toBe(false);
    }
  });
  it('the janitor can never wet a shaft opening; walkers never cross one', () => {
    for (const o of shaftOpeningsOn(JANITOR.floor)) {
      expect(JANITOR.mopMin - WET_W / 2 > o.x1 || JANITOR.mopMax + WET_W / 2 < o.x0).toBe(true);
    }
    for (const w of WALKERS) for (const o of shaftOpeningsOn(w.floor)) expect(w.minX > o.x1 + 2 || w.maxX < o.x0 - 2).toBe(true);
  });
});

describe('store rooms', () => {
  const open = STORES.filter((s) => s.role !== 'closed');
  it('every open store has a valid hand-designed room', () => {
    const seen = new Set<string>();
    for (const s of open) {
      const tpl = ROOM_TEMPLATES[s.id]!;
      expect(tpl, s.id).toBeDefined();
      expect(seen.has(tpl.join())).toBe(false);
      seen.add(tpl.join());
      const r = parseRoom(tpl);
      expect(r.w).toBe(16);
      expect(r.h).toBe(11);
      for (const row of tpl) expect(row.length).toBe(16);
      // walls all round, door at bottom centre
      expect(tpl[0]).toMatch(/^#+$/);
      for (const row of tpl) expect(row[0] === '#' && row[15] === '#').toBe(true);
      expect(r.door.map((d) => `${d.tx},${d.ty}`)).toEqual(['7,10', '8,10']);
      // guards 1..3
      const guards = r.spies.length + r.bots.length;
      expect(guards >= 1 && guards <= 3, s.id).toBe(true);
      // every searchable fixture can be touched from a reachable tile
      const reach = reachable(r);
      for (const f of r.fixtures) {
        const touch = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has(`${f.tx + dx},${f.ty + dy}`));
        expect(touch, `${s.id} fixture ${f.tx},${f.ty}`).toBe(true);
      }
      for (const sp of [...r.spies, ...r.bots]) expect(reach.has(`${sp.tx},${sp.ty}`), s.id).toBe(true);
      expect(r.fixtures.length).toBeGreaterThanOrEqual(6);
      void isSolidChar;
      void SEARCHABLE;
    }
  });
  it('uses all 9 themes (gadgets twice, with different layouts)', () => {
    expect(new Set(open.map((s) => s.theme))).toEqual(new Set(THEMES));
    expect(open.filter((s) => s.theme === 'gadgets').length).toBe(2);
  });
  it('store extras exist: fitting rooms, toy shelves, listening booth, cave', () => {
    expect(ROOM_TEMPLATES.f12!.join('')).toContain('R');
    expect(ROOM_TEMPLATES.kgb!.join('')).toContain('T');
    expect(ROOM_TEMPLATES.sambaddy!.join('')).toContain('L');
    const gs = ROOM_TEMPLATES.gamestonk!.join('');
    expect(gs).toContain('K');
    expect(gs).toContain('P');
    expect(gs.split('V').length - 1).toBe(2);
  });
});

describe('level setup rules', () => {
  it('exactly one package per target store, none elsewhere; power-up shops never trapped', () => {
    for (let seed = 1; seed < 40; seed++) {
      const l = newLevel(new Rng(seed), 1, false);
      for (const s of STORES) {
        const r = l.rooms[s.id];
        if (s.role === 'closed') {
          expect(r).toBeUndefined();
          continue;
        }
        const pk = r!.contents.filter((c) => c.k === 'package').length;
        expect(pk).toBe(s.role === 'target' ? 1 : 0);
        if (s.role === 'powerup') expect(r!.contents.some((c) => c.k === 'trap')).toBe(false);
      }
    }
  });
  it('Black Friday: every non-package fixture holds a power-up', () => {
    const rng = new Rng(9);
    for (const s of STORES.filter((x) => x.role !== 'closed')) {
      const r = makeRoomContents(rng, s.id, true);
      for (const c of r.contents) expect(c.k === 'package' || c.k === 'power').toBe(true);
    }
  });
  it('the same seed builds the same level', () => {
    const a = newLevel(new Rng(5), 1, false), b = newLevel(new Rng(5), 1, false);
    expect(JSON.stringify(a.rooms)).toBe(JSON.stringify(b.rooms));
    expect(a.cop).toEqual(b.cop);
  });
});
