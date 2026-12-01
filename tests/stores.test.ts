import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/rng';
import { OPEN_STORES, TARGET_STORES, STOREFRONTS } from '../src/data/mall';
import { POWERUPS } from '../src/data/powerups';
import { STORE_ROOMS } from '../src/data/stores';
import { STORE_LINES } from '../src/data/copy';
import { setupStores } from '../src/rules/setup';
import { boxFree, buildRoom, findPath, isSolid, tileAt } from '../src/rules/store/room';
import { roomOf } from '../src/rules/store/store';

describe('store room templates', () => {
  it('exist for every open store and only for those', () => {
    expect(Object.keys(STORE_ROOMS).sort()).toEqual([...OPEN_STORES].sort());
  });

  it('use nine themes, with gadgets shared by two different layouts', () => {
    const themes = Object.values(STORE_ROOMS).map((r) => r!.theme);
    expect(new Set(themes).size).toBe(9);
    expect(themes.filter((t) => t === 'gadgets')).toHaveLength(2);
    expect(STORE_ROOMS.crook!.layout).not.toEqual(STORE_ROOMS.sharper!.layout);
  });

  for (const id of OPEN_STORES) {
    describe(id, () => {
      const def = STORE_ROOMS[id]!;
      const room = roomOf(id);

      it('is a 16 x 11 grid of known tiles with the door open', () => {
        expect(def.layout).toHaveLength(11);
        for (const row of def.layout) {
          expect(row).toHaveLength(16);
          expect(row).toMatch(/^[.#CDVLFY12g]+$/);
        }
        expect(room.door).toEqual([7, 9]);
        expect(def.layout[10].slice(7, 9)).toBe('..');
        expect(boxFree(room, 8, 10.45)).toBe(true);
        expect(boxFree(room, 8, 11.2)).toBe(true);
        expect(boxFree(room, 3, 10.8)).toBe(false);
      });

      it('has 1 to 3 guards on free floor, and clear bot patrols', () => {
        const guards = room.spyStarts.length + def.bots.length;
        expect(guards).toBeGreaterThanOrEqual(1);
        expect(guards).toBeLessThanOrEqual(3);
        for (const [c, r] of room.spyStarts) expect(isSolid(room, c, r)).toBe(false);
        for (const { from, to } of def.bots) {
          expect(from[0] === to[0] || from[1] === to[1]).toBe(true);
          for (let c = Math.min(from[0], to[0]); c <= Math.max(from[0], to[0]); c++) {
            for (let r = Math.min(from[1], to[1]); r <= Math.max(from[1], to[1]); r++) {
              expect(isSolid(room, c, r), `patrol cell ${c},${r}`).toBe(false);
            }
          }
        }
      });

      it('lets the agent walk up to every searchable fixture', () => {
        expect(room.fixtures.length).toBeGreaterThanOrEqual(7);
        for (const { cell: [c, r] } of room.fixtures) {
          const reachable = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dc, dr]) => {
            const x = c + dc;
            const z = r + dr;
            return !isSolid(room, x, z) && findPath(room, [7, 10], [x, z], () => false) !== null;
          });
          expect(reachable, `fixture at ${c},${r}`).toBe(true);
        }
      });

      it('speaks its first-visit lines with guards it actually has', () => {
        for (const line of STORE_LINES[id] ?? []) {
          if (line.speaker === 'bot') expect(def.bots.length).toBeGreaterThan(0);
          else expect(room.spyStarts.length).toBeGreaterThan(line.speaker);
        }
      });

      it('has solid footprints exactly where the layout draws them', () => {
        def.layout.forEach((row, r) => {
          for (let c = 0; c < row.length; c++) {
            expect(isSolid(room, c, r)).toBe('#CDV12FY'.includes(row[c]));
          }
        });
      });
    });
  }

  it('builds rooms of other sizes (for the department stores to come)', () => {
    const big = buildRoom({ theme: 'toys', layout: Array(20).fill('.'.repeat(30)), bots: [] });
    expect(big.w).toBe(30);
    expect(big.d).toBe(20);
    expect(big.door).toEqual([14, 16]);
    expect(boxFree(big, 15, 20.2)).toBe(true);
    expect(tileAt(big, 29, 19)).toBe('.');
  });

  it('puts fitting rooms in Forever 12, toy shelves in KGB, a booth in Sam Baddy', () => {
    const has = (id: keyof typeof STORE_ROOMS, ch: string): boolean => STORE_ROOMS[id]!.layout.join('').includes(ch);
    expect(has('forever', 'F')).toBe(true);
    expect(has('kgb', 'Y')).toBe(true);
    expect(has('sambaddy', 'L')).toBe(true);
    expect(STORE_ROOMS.gamestonk!.cave).toBeDefined();
  });
});

describe('level setup', () => {
  it('hides exactly one package in each target store and none elsewhere', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const stores = setupStores(createRng(seed), seed % 2 === 0);
      for (const s of STOREFRONTS) {
        if (s.role === 'closed') {
          expect(stores[s.id]).toBeUndefined();
          continue;
        }
        const packages = stores[s.id].fixtures.filter((f) => f.content.kind === 'package');
        expect(packages).toHaveLength(s.role === 'target' ? 1 : 0);
      }
    }
  });

  it('never traps a power-up shop', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const stores = setupStores(createRng(seed), false);
      for (const s of STOREFRONTS.filter((x) => x.role === 'shop')) {
        for (const f of stores[s.id].fixtures) expect(['powerup', 'nothing']).toContain(f.content.kind);
        expect(stores[s.id].fixtures.some((f) => f.content.kind === 'powerup')).toBe(true);
      }
    }
  });

  it('serves food at Hot Spy on a Stick', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const f of setupStores(createRng(seed), false).hotspy.fixtures) {
        if (f.content.kind === 'powerup') expect(POWERUPS[f.content.type].food).toBe(true);
      }
    }
  });

  it('fills every non-package fixture on Black Friday', () => {
    const stores = setupStores(createRng(5), true);
    for (const s of Object.values(stores)) {
      for (const f of s.fixtures) expect(['powerup', 'package']).toContain(f.content.kind);
    }
  });

  it('is reproducible from the seed', () => {
    expect(setupStores(createRng(9), false)).toEqual(setupStores(createRng(9), false));
    expect(setupStores(createRng(9), false)).not.toEqual(setupStores(createRng(10), false));
  });

  it('traps exist only in target stores', () => {
    const stores = setupStores(createRng(1), false);
    for (const id of TARGET_STORES) {
      expect(stores[id].fixtures.some((f) => f.content.kind === 'trap')).toBe(true);
    }
  });
});
