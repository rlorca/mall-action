// Everyone who is not a spy: the janitor, the mall walkers, the mall cop, and
// the helpful furniture (kiosks and the photo booth).
import {
  BODY_HALF, BOOTH_FRAMES, COP_CHASE_FRAMES, COP_FREEZE_FRAMES, COP_SIGHT, KIOSK_COOLDOWN, LEVEL_W,
  MOP_PATCH_FRAMES, MOP_PATCH_HALF, POINTS, floorY, secs,
} from '../../core/constants';
import { int, type Rng } from '../../core/rng';
import { BANNERS, BUBBLES, PHOTO_STRIP_ITEM } from '../../data/copy';
import { JANITOR_BEAT, KIOSKS, STOREFRONTS, WALKER_BEATS, type StoreId } from '../../data/mall';
import { banner, bubble, emit, fx, popup } from '../messages';
import { addScore } from '../score';
import type { Cop, Facing, Game, Janitor, Walker } from '../types';
import { floorAt, floorSegments, walkable } from './world';

export const PATCH_LO = 29.9;
export const PATCH_HI = 37.1;

export const createJanitor = (): Janitor => ({ x: JANITOR_BEAT.lo + 1, dir: 1, state: 'walk', timer: secs(5) });

export const createWalkers = (): Walker[] =>
  WALKER_BEATS.map((b, i) => ({
    x: i === 0 ? b.lo : b.hi, floor: b.floor, dir: (i === 0 ? 1 : -1) as Facing, lo: b.lo, hi: b.hi, hey: 0,
  }));

/** The cop patrols the longest stretch of a random shopping floor. */
export function createCop(rng: Rng): Cop {
  const floor = int(rng, 1, 4);
  const longest = floorSegments(floor).slice().sort((a, b) => b.hi - b.lo - (a.hi - a.lo))[0];
  const lo = Math.max(1, longest.lo + 0.8);
  const hi = Math.min(LEVEL_W - 1, longest.hi - 0.8);
  return { x: hi, floor, dir: -1, lo, hi, chase: 0, calm: 0 };
}

function stepJanitor(g: Game): void {
  const m = g.mall;
  const j = m.janitor;
  if (m.patch && --m.patch.frames <= 0) m.patch = null;
  j.timer--;
  if (j.state === 'walk') {
    j.x += j.dir * 0.018;
    if (j.x >= JANITOR_BEAT.hi) j.dir = -1;
    if (j.x <= JANITOR_BEAT.lo) j.dir = 1;
    if (j.timer <= 0 && !m.patch) {
      j.state = 'mop';
      j.timer = secs(1.5);
    }
  } else if (j.timer <= 0) {
    // The wet patch never reaches a shaft opening.
    m.patch = { x: Math.max(PATCH_LO, Math.min(PATCH_HI, j.x)), frames: MOP_PATCH_FRAMES };
    j.state = 'walk';
    j.timer = int(g.rng, secs(12), secs(18));
    fx(g, 'splash', m.patch.x, floorY(JANITOR_BEAT.floor) + 0.2, 0, 'mall');
  }
}

/** Start sliding when the agent is on the wet patch, stop when off it. */
export function updateSlide(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  const patch = m.patch;
  const on = patch !== null && a.mode === 'normal' && a.grounded && !a.inCar && !a.onRoof
    && floorAt(a.y) === JANITOR_BEAT.floor && Math.abs(a.x - patch.x) < MOP_PATCH_HALF;
  if (!on) {
    if (a.grounded) a.slide = null;
  } else if (!a.slide) {
    const dir: Facing = a.vx > 0 ? 1 : a.vx < 0 ? -1 : a.facing;
    // Landing mid jump-kick keeps the boot out for the whole slide.
    a.slide = { dir, kick: a.kick };
    emit(g, 'zip');
  }
  // A kick ends on landing (the slide remembers its own).
  if (a.grounded) a.kick = false;
}

function stepWalkers(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  m.walkers.forEach((w) => {
    if (w.hey > 0) w.hey--;
    const step = 0.032;
    w.x += w.dir * step;
    if (w.x >= w.hi) w.dir = -1;
    if (w.x <= w.lo) w.dir = 1;
    // Touching a walker just nudges the agent along.
    if (a.mode === 'normal' && !a.inCar && !a.onRoof && floorAt(a.y) === w.floor
      && a.y - floorY(w.floor) < 1 && Math.abs(a.x - w.x) < BODY_HALF * 2 - 0.05) {
      const next = a.x + w.dir * step + (a.x >= w.x ? 0.006 : -0.006);
      if (walkable(m, next, w.floor)) a.x = next;
    }
  });
}

export function walkerHit(g: Game, index: number, owner: 'player' | 'spy'): void {
  const w = g.mall.walkers[index];
  emit(g, 'hurt');
  if (owner !== 'player') return;
  addScore(g, POINTS.walker);
  popup(g, w.x, floorY(w.floor) + 1.7, 0, String(POINTS.walker), 'mall');
  w.hey = 60;
  bubble(g, { kind: 'walker', index }, BUBBLES.hey, 70);
}

export function copHit(g: Game, y: number): void {
  emit(g, 'ping');
  fx(g, 'ping', g.mall.cop.x, y, 0.2, 'mall');
}

/** Firing in front of the cop gets his attention. */
export function onPlayerShot(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  const c = m.cop;
  if (c.chase > 0 || c.calm > 0 || floorAt(a.y) !== c.floor) return;
  const dx = a.x - c.x;
  if (Math.abs(dx) > COP_SIGHT || Math.sign(dx) !== c.dir) return;
  c.chase = COP_CHASE_FRAMES;
  emit(g, 'whistle');
  bubble(g, { kind: 'cop' }, BUBBLES.cop, 120);
}

function stepCop(g: Game): void {
  const m = g.mall;
  const c = m.cop;
  const a = m.agent;
  if (c.calm > 0) c.calm--;
  if (c.chase > 0) {
    c.chase--;
    const dx = a.x - c.x;
    const sameFloor = floorAt(a.y) === c.floor && Math.abs(a.y - floorY(c.floor)) < 1.4;
    const target = a.mode === 'normal' && sameFloor;
    if (target && Math.abs(dx) < 0.65) {
      c.chase = 0;
      c.calm = secs(10);
      a.mode = 'frozen';
      a.timer = 0;
      a.vx = 0;
      a.slide = null;
      addScore(g, POINTS.cop);
      emit(g, 'whistle');
      bubble(g, { kind: 'agent' }, BUBBLES.detained, 150);
    } else if (target) {
      c.dir = dx > 0 ? 1 : -1;
      const next = c.x + c.dir * 0.072;
      if (walkable(m, next, c.floor) && walkable(m, next + c.dir * 0.35, c.floor)) c.x = next;
    }
    if (c.chase === 0 && c.calm === 0) c.calm = secs(5);
    return;
  }
  // Waiting beside the agent while they cool their heels.
  if (a.mode === 'frozen' && c.calm > secs(10) - COP_FREEZE_FRAMES) return;
  // Ride back to the beat if a chase led elsewhere.
  if (c.x > c.hi) c.dir = -1;
  else if (c.x < c.lo) c.dir = 1;
  const next = c.x + c.dir * 0.028;
  if (walkable(m, next, c.floor) && walkable(m, next + c.dir * 0.35, c.floor)) c.x = next;
  else c.dir = c.dir > 0 ? -1 : 1;
}

export function stepFreeze(g: Game): void {
  const a = g.mall.agent;
  if (a.mode === 'frozen' && a.timer >= COP_FREEZE_FRAMES) {
    a.mode = 'normal';
    a.timer = 0;
  }
}

/** The nearest store that still holds a package. */
export function nearestPackageStore(g: Game): StoreId | null {
  const a = g.mall.agent;
  const floor = floorAt(a.y);
  let best: StoreId | null = null;
  let cost = Infinity;
  for (const s of STOREFRONTS) {
    if (s.role !== 'target' || g.stores[s.id].cleared) continue;
    const c = Math.abs(s.floor - floor) * 14 + Math.abs(s.x - a.x);
    if (c < cost) {
      cost = c;
      best = s.id;
    }
  }
  return best;
}

export function useKiosk(g: Game, index: number): void {
  const m = g.mall;
  if (m.kioskCooldown[index] > 0) {
    bubble(g, { kind: 'point', x: KIOSKS[index].x, y: floorY(KIOSKS[index].floor) + 1.9, z: 0 }, BANNERS.kioskBusy, 70);
    emit(g, 'buzzer');
    return;
  }
  m.kioskCooldown[index] = KIOSK_COOLDOWN;
  m.kioskPanel = { frames: secs(4), store: nearestPackageStore(g) };
  emit(g, 'blip');
}

function stepBooth(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  if (a.mode !== 'booth' || a.timer < BOOTH_FRAMES) return;
  a.mode = 'normal';
  a.timer = 0;
  a.invuln = secs(0.5);
  emit(g, 'door');
  if (!g.photoDone) {
    g.photoDone = true;
    m.photo = secs(3.5);
    g.player.inventory.push(PHOTO_STRIP_ITEM);
    banner(g, BANNERS.photoSaved, 'good');
    fx(g, 'flash', a.x, a.y + 1.2, 0.3, 'mall');
    emit(g, 'beep');
  }
}

export function stepNpcs(g: Game): void {
  const m = g.mall;
  stepJanitor(g);
  stepWalkers(g);
  stepCop(g);
  stepFreeze(g);
  stepBooth(g);
  for (let i = 0; i < m.kioskCooldown.length; i++) if (m.kioskCooldown[i] > 0) m.kioskCooldown[i]--;
  if (m.kioskPanel && --m.kioskPanel.frames <= 0) m.kioskPanel = null;
  if (m.photo > 0) m.photo--;
}
