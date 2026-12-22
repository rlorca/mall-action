import { describe, expect, it } from 'vitest';
import { Autopilot } from './autopilot';
import { createGame, startRun } from '../src/game/game';
import type { StoreId } from '../src/game/types';

const ROUTE: StoreId[] = ['forever12', 'radioshock', 'kgbtoys', 'sambaddy', 'hotspy', 'footlockpicker'];

function newRun(seed: number, invincible: boolean): Autopilot {
  const g = createGame(seed, { skipSplash: true });
  startRun(g, false);
  const pilot = new Autopilot(g, invincible);
  pilot.skipArrival();
  return pilot;
}

describe('playthrough with button presses only', () => {
  it.each([1, 2, 3, 4, 5])('finishes loop 1 and starts loop 2 (seed %i)', (seed) => {
    const pilot = newRun(seed, true);
    const g = pilot.game;
    for (const id of ROUTE) {
      pilot.enterStore(id);
      pilot.collect();
      pilot.leaveStore();
    }
    expect(g.level!.packages).toBe(6);
    pilot.driveAway();
    expect(g.scene).toBe('clear');
    for (let i = 0; i < 2000 && g.scene === 'clear'; i++) pilot.step(i % 60 === 0 ? ['start'] : []);
    while (g.fade) pilot.step();
    expect(g.scene).toBe('mall');
    expect(g.run!.loop).toBe(2);
    expect(pilot.deaths).toBe(0);
  });

  it('lets a careful new player find a 4F package on the first life, usually', () => {
    let clean = 0;
    const runs = 30;
    for (let seed = 101; seed <= 100 + runs; seed++) {
      const pilot = newRun(seed, false);
      const store: StoreId = seed % 2 ? 'forever12' : 'radioshock';
      try {
        pilot.enterStore(store);
        pilot.collect();
      } catch {
        continue;
      }
      if (pilot.deaths === 0 && pilot.game.level!.cleared[store]) clean++;
    }
    expect(clean / runs).toBeGreaterThanOrEqual(0.7);
  });
});
