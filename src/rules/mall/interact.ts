// What Up and Down do, depending on where the agent stands.
import { floorY } from '../../core/constants';
import { BANNERS } from '../../data/copy';
import { ESCALATORS, GETAWAY_CAR, KIOSKS, PHOTO_BOOTH, STOREFRONTS } from '../../data/mall';
import { tryExit } from '../level';
import { banner, bubble, emit } from '../messages';
import { enterStore } from '../store/store';
import type { Game } from '../types';
import { callZone } from './agent';
import { callCar } from './elevators';
import { useKiosk } from './npcs';
import { floorAt } from './world';

export const DOOR_REACH = 0.5;

/** Returns true when the press was used up and the agent should not move. */
export function interact(g: Game, dir: 'up' | 'down'): boolean {
  const m = g.mall;
  const a = m.agent;
  const floor = floorAt(a.y);

  const shop = STOREFRONTS.find((s) => s.floor === floor && Math.abs(a.x - s.x) < DOOR_REACH);
  if (shop) {
    if (shop.role === 'closed') {
      banner(g, BANNERS.closed, 'bad', 80);
      emit(g, 'buzzer');
      return false;
    }
    if (g.stores[shop.id].cleared) {
      banner(g, BANNERS.cleared, 'bad', 80);
      emit(g, 'buzzer');
      return false;
    }
    enterStore(g, shop.id);
    return true;
  }

  for (const e of ESCALATORS) {
    const up = dir === 'up' && floor === e.bottom && Math.abs(a.x - e.xb) < 0.55;
    const down = dir === 'down' && floor === e.top && Math.abs(a.x - e.xt) < 0.55;
    if (up || down) {
      a.mode = 'escalator';
      a.timer = 0;
      a.escalator = { id: e.id, t: up ? 0 : 1, dir: up ? 1 : -1 };
      a.x = up ? e.xb : e.xt;
      a.y = floorY(floor);
      a.facing = (e.xt - e.xb) * (up ? 1 : -1) > 0 ? 1 : -1;
      a.ducking = false;
      a.vx = 0;
      return true;
    }
  }

  const kiosk = KIOSKS.findIndex((k) => k.floor === floor && Math.abs(a.x - k.x) < 0.6);
  if (kiosk >= 0) {
    useKiosk(g, kiosk);
    return true;
  }

  if (floor === PHOTO_BOOTH.floor && Math.abs(a.x - PHOTO_BOOTH.x) < 0.6) {
    a.mode = 'booth';
    a.timer = 0;
    a.x = PHOTO_BOOTH.x;
    a.vx = 0;
    a.walking = false;
    a.ducking = false;
    emit(g, 'door');
    return true;
  }

  if (floor === GETAWAY_CAR.floor && Math.abs(a.x - GETAWAY_CAR.x) < 1.8) {
    tryExit(g);
    return true;
  }

  const s = callZone(a.x, floor);
  if (s && m.cars.find((c) => c.id === s.id)!.call !== floor && callCar(g, s.id, floor)) {
    emit(g, 'blip');
    bubble(g, { kind: 'point', x: s.x, y: floorY(floor) + 2.2, z: 0 }, dir === 'up' ? '↑' : '↓', 30);
  }
  return false;
}
