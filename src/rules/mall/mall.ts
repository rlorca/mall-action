// One frame of the mall, in order.
import { FOUNTAINS, KIOSKS, LAMPS, ZIPLINE } from '../../data/mall';
import { LAMP_BOTTOM, ROOF } from '../../core/constants';
import type { Pad } from '../../core/input';
import type { Rng } from '../../core/rng';
import { FLOOR_BANNERS } from '../../data/copy';
import { banner } from '../messages';
import type { Game, MallState } from '../types';
import { createAgent, driveIntent, stepAgent, updateSafeSpot } from './agent';
import { stepBullets, stepContacts } from './combat';
import { createCars, stepCars } from './elevators';
import { createCop, createJanitor, createWalkers, stepNpcs, updateSlide } from './npcs';
import { stepCoins, stepCrush, stepFountains, stepItems, stepLamps } from './props';
import { spyFromCar, stepSpawner, stepSpies } from './spies';

export function createMall(rng: Rng): MallState {
  return {
    agent: createAgent(),
    cars: createCars(),
    spies: [],
    bullets: [],
    items: [],
    coins: [],
    lamps: LAMPS.map((l) => ({
      x: l.x, floor: l.floor, kind: l.kind, state: 'hanging', h: LAMP_BOTTOM, vy: 0, dir: 1,
    })),
    dark: [],
    fountains: FOUNTAINS.map((f) => ({ ...f, cooldown: 0, spray: 0 })),
    kioskCooldown: KIOSKS.map(() => 0),
    kioskPanel: null,
    janitor: createJanitor(),
    patch: null,
    walkers: createWalkers(),
    cop: createCop(rng),
    spawnIn: 300,
    nextId: 1,
    volleyCount: 0,
    safe: { x: ZIPLINE.releaseX, floor: ROOF },
    photo: 0,
  };
}

export function stepMall(g: Game, pad: Pad): void {
  const drive = driveIntent(g, pad);
  const motion = stepCars(g, drive);
  for (const stop of motion.stops) {
    if (stop.ridden && g.mall.agent.mode !== 'dying') banner(g, FLOOR_BANNERS[stop.floor], 'info', 100);
    else spyFromCar(g, stop);
  }
  stepAgent(g, pad, motion);
  stepCrush(g, motion);
  stepSpawner(g);
  stepSpies(g);
  stepNpcs(g);
  updateSlide(g);
  stepContacts(g);
  stepBullets(g);
  stepLamps(g);
  stepFountains(g);
  stepItems(g);
  stepCoins(g);
  updateSafeSpot(g);
}
