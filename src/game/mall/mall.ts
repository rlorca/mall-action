/** One 60th of a second in the mall. */
import { int } from '../../core/rng';
import type { Pad } from '../../core/input';
import { showBanner } from '../fx';
import { sfx } from '../common';
import { PA_LINES, TEXT } from '../copy';
import { difficulty } from '../difficulty';
import { tickPowers } from '../powerups';
import { FLOOR_Y, MALL_H, MALL_W, VIEW_H, VIEW_W } from './layout';
import { stepArrival } from './arrival';
import { stepBullets } from './bullets';
import { stepCars } from './elevator';
import { hurtPlayer } from './hurt';
import { stepLights } from './lights';
import { stepNpcs } from './npcs';
import { stepPickups } from './pickups';
import { rememberSafeSpot, stepMallPlayer } from './player';
import { killSpy, stepSpawner, stepSpies } from './spies';
import type { Game, Level } from '../types';

export const PA_PERIOD = 3600;

/** Camera follows on both axes and never leaves the level. */
export function updateCamera(L: Level, snap = false): void {
  const p = L.player;
  const tx = Math.max(0, Math.min(MALL_W - VIEW_W, p.x - VIEW_W / 2));
  // Follow the floor rather than every hop.
  const focus = p.state === 'air' && p.y <= p.fallFrom ? FLOOR_Y[p.floor]! : p.y;
  const ty = Math.max(0, Math.min(MALL_H - VIEW_H, focus - 140));
  L.cam.x = Math.round(tx);
  L.cam.y = snap ? Math.round(ty) : L.cam.y + Math.max(-3, Math.min(3, Math.round(ty) - L.cam.y));
}

export function raiseAlarm(game: Game, L: Level): void {
  L.alarm = true;
  showBanner(game.fx, [TEXT.alarm], 180, 'alarm');
  sfx(game, 'buzzer');
}

function contacts(game: Game, L: Level): void {
  const p = L.player;
  if (p.state === 'dying' || p.state === 'booth') return;
  // Closed doors: nobody outside a moving car can touch you.
  if (p.car && L.cars[p.car].moving) return;
  const run = game.run!;
  for (const spy of L.spies) {
    if (spy.state === 'die' || spy.state === 'emerge') continue;
    const fy = FLOOR_Y[spy.floor]!;
    if (Math.abs(spy.x - p.x) >= 9 || p.y < fy - 24 || p.y > fy + 18) continue;
    if (run.powers.star > 0) killSpy(game, L, spy, 'star');
    else if (p.kick && p.state === 'air') killSpy(game, L, spy, 'kick');
    else if (p.kick && p.slide !== 0) killSpy(game, L, spy, 'slide');
    else hurtPlayer(game, 'touch');
  }
}

function announcements(game: Game, L: Level): void {
  if (--L.paT > 0) return;
  let i = int(game.rng, PA_LINES.length);
  if (i === L.paLast) i = (i + 1) % PA_LINES.length;
  L.paLast = i;
  L.paT = PA_PERIOD + int(game.rng, 600) - 300;
  showBanner(game.fx, PA_LINES[i]!, 260, 'pa');
  sfx(game, 'chime');
}

export function stepMall(game: Game, pad: Pad): void {
  const L = game.level!;
  const run = game.run!;
  if (L.arrival) {
    stepArrival(game, L, pad);
    stepNpcs(game, L);
    stepCars(game, L, { held: { ...pad.held, up: false, down: false }, pressed: { ...pad.pressed, up: false, down: false } });
    updateCamera(L, true);
    return;
  }
  L.t++;
  tickPowers(run.powers);
  stepMallPlayer(game, L, pad);
  // Walking through a door freezes the mall until the fade is done.
  if (game.fade) {
    updateCamera(L);
    return;
  }
  stepCars(game, L, pad);
  stepSpawner(game, L);
  stepSpies(game, L);
  stepBullets(game, L);
  stepLights(game, L);
  stepNpcs(game, L);
  stepPickups(game, L);
  contacts(game, L);
  if (!L.alarm && L.t >= difficulty(run.loop, false, run.blackFriday).alarmAt) raiseAlarm(game, L);
  announcements(game, L);
  rememberSafeSpot(L);
  updateCamera(L);
}
