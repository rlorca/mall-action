import { describe, expect, it } from 'vitest';
import { SEARCH_FRAMES } from '../src/core/constants';
import { searchTarget } from '../src/rules/store/agent';
import { leaveStore } from '../src/rules/store/store';
import { givePowerup } from '../src/rules/powerups';
import type { Content } from '../src/rules/types';
import { Sim, inStore, playing } from './helpers';

/** In Forever 12, below the rack at cell (1,5), facing it, with no guards. */
const atRack = (content: Content = { kind: 'nothing' }) => {
  const sim = playing();
  inStore(sim, 'forever');
  const store = sim.game.store!;
  store.guards = [];
  Object.assign(store.agent, { x: 1.5, z: 6.35, dir: 'up' });
  const index = sim.game.stores.forever.fixtures.findIndex((f) => f.cell[0] === 1 && f.cell[1] === 5);
  sim.game.stores.forever.fixtures[index].content = content;
  return { sim, store, index, fixture: sim.game.stores.forever.fixtures[index] };
};

describe('searching', () => {
  it('a single tap runs the whole search by itself', () => {
    const { sim, store, fixture } = atRack();
    sim.tap('b', 0);
    expect(store.agent.search).not.toBeNull();
    sim.step(SEARCH_FRAMES - 2);
    expect(fixture.opened).toBe(false);
    sim.step(3);
    expect(fixture.opened).toBe(true);
    expect(sim.game.banner?.lines[0]).toBe('NOTHING HERE');
  });

  it('holding B afterwards does not search the next fixture', () => {
    const { sim } = atRack();
    sim.step(SEARCH_FRAMES * 4, ['b']);
    expect(sim.game.stores.forever.fixtures.filter((f) => f.opened)).toHaveLength(1);
  });

  it('counts a fixture touched at the side, and turns to face it', () => {
    const { sim, store, index } = atRack();
    Object.assign(store.agent, { x: 0.7, z: 5.5, dir: 'up' });
    expect(searchTarget(sim.game, store)).toEqual({ fixture: index, dir: 'right' });
    sim.tap('b');
    expect(store.agent.dir).toBe('right');
  });

  it('counts a fixture touched at a gap, with only a sliver of overlap', () => {
    const { sim, store, index } = atRack();
    // Mostly in the aisle between the two pairs of racks.
    Object.assign(store.agent, { x: 3.2, z: 6.35, dir: 'up' });
    expect(searchTarget(sim.game, store)?.fixture).toBe(index + 1);
  });

  it('ignores what is behind, and what is out of reach', () => {
    const { sim, store } = atRack();
    Object.assign(store.agent, { x: 1.5, z: 6.35, dir: 'down' });
    expect(searchTarget(sim.game, store)).toBeNull();
    Object.assign(store.agent, { x: 1.5, z: 6.65, dir: 'up' });
    expect(searchTarget(sim.game, store)).toBeNull();
  });

  it('prefers the fixture in front', () => {
    const { sim, store } = atRack();
    Object.assign(store.agent, { x: 3.3, z: 5.5, dir: 'left' });
    expect(searchTarget(sim.game, store)?.dir).toBe('left');
  });

  it('is cancelled by a fresh press of another direction, or by shooting', () => {
    for (const button of ['left', 'down', 'a'] as const) {
      const { sim, store, fixture } = atRack();
      sim.tap('b', 5);
      sim.tap(button);
      expect(store.agent.search).toBeNull();
      sim.step(60);
      expect(fixture.opened).toBe(false);
    }
  });

  it('is not cancelled by pressing towards the fixture, or by a direction already held', () => {
    const toward = atRack();
    toward.sim.tap('b', 5).tap('up', 60);
    expect(toward.fixture.opened).toBe(true);
    const held = atRack();
    held.sim.step(2, ['left']);
    held.sim.game.store!.agent.x = 1.5;
    held.sim.game.store!.agent.dir = 'up';
    held.sim.step(1, ['left', 'b']).step(60, ['left']);
    expect(held.fixture.opened).toBe(true);
  });

  it('opened fixtures stay open after leaving and coming back', () => {
    const { sim, fixture } = atRack();
    sim.tap('b', SEARCH_FRAMES + 2);
    leaveStore(sim.game);
    inStore(sim, 'forever');
    expect(fixture.opened).toBe(true);
    Object.assign(sim.game.store!.agent, { x: 1.5, z: 6.35, dir: 'up' });
    sim.game.store!.guards = [];
    expect(searchTarget(sim.game, sim.game.store!)?.fixture).not.toBe(
      sim.game.stores.forever.fixtures.indexOf(fixture),
    );
  });

  it('is quicker in sneakers', () => {
    const { sim, fixture } = atRack();
    givePowerup(sim.game, 'sneakers');
    sim.tap('b', SEARCH_FRAMES - 12);
    expect(fixture.opened).toBe(true);
  });

  it('finding the package clears the store, scores 500 and shuts the door', () => {
    const { sim } = atRack({ kind: 'package' });
    sim.tap('b', SEARCH_FRAMES + 2);
    expect(sim.game.stores.forever.cleared).toBe(true);
    expect(sim.game.player.score).toBe(500);
    expect(sim.game.banner?.lines[0]).toBe('PACKAGE 1/6');
    expect(sim.game.store!.agent.holding).toEqual({ kind: 'package' });
    sim.step(90);
    leaveStore(sim.game);
    const a = sim.game.mall.agent;
    sim.game.fade = null;
    a.invuln = 0;
    sim.tap('up', 5);
    expect(sim.game.scene).toBe('mall');
    expect(sim.game.banner?.lines[0]).toContain('CLEANED OUT');
  });

  it('traps stun for a second', () => {
    const { sim, store } = atRack({ kind: 'trap' });
    sim.tap('b', SEARCH_FRAMES + 1);
    expect(store.agent.stun).toBeGreaterThan(50);
    const z = store.agent.z;
    sim.step(30, ['down']);
    expect(store.agent.z).toBe(z);
    sim.step(40, ['down']);
    expect(store.agent.z).toBeGreaterThan(z);
  });

  it('power-ups are granted and announced', () => {
    const { sim } = atRack({ kind: 'powerup', type: 'rapid' });
    sim.tap('b', SEARCH_FRAMES + 1);
    expect(sim.game.player.powers.weapon?.type).toBe('rapid');
    expect(sim.game.banner?.lines[0]).toBe('RAPID FIRE');
    expect(sim.game.player.score).toBe(50);
  });
});

describe('moving through a store', () => {
  it('eases around a corner into a gap', () => {
    const sim = playing();
    inStore(sim, 'forever');
    const store = sim.game.store!;
    store.guards = [];
    // Slightly off the column-3 aisle, pushing up between the racks.
    Object.assign(store.agent, { x: 3.2, z: 6.5 });
    sim.step(40, ['up']);
    expect(store.agent.z).toBeLessThan(5);
    expect(store.agent.x).toBeGreaterThanOrEqual(3.3);
  });

  it('walks out through the door, back to that storefront', () => {
    const sim = playing();
    inStore(sim, 'radio');
    sim.game.store!.guards = [];
    sim.step(2).step(30, ['down']);
    expect(sim.game.scene).toBe('mall');
    expect(sim.game.mall.agent.x).toBe(9);
    expect(sim.game.mall.agent.y).toBe(12);
  });

  it('does not leave at once when Down opened the door', () => {
    const sim: Sim = playing();
    const a = sim.game.mall.agent;
    Object.assign(a, { x: 9, y: 12 });
    sim.step(1).step(40, ['down']);
    expect(sim.game.scene).toBe('store');
  });
});
