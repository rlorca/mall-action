// What a fixture turns out to hold.
import { FITTING_SPY_CHANCE, POINTS, STORE_GRACE, TRAP_STUN, secs } from '../../core/constants';
import { chance } from '../../core/rng';
import { BANNERS, BUBBLES } from '../../data/copy';
import { POWERUPS } from '../../data/powerups';
import { banner, bubble, emit, fx, popup } from '../messages';
import { givePowerup } from '../powerups';
import { addScore, packagesFound } from '../score';
import type { Game, StoreState } from '../types';
import { makeGuard } from './guards';
import { boxFree } from './room';
import { roomOf } from './store';

/** A free cell beside a fixture, preferring the side away from the agent. */
function cellBeside(store: StoreState, c: number, r: number): [number, number] | null {
  const room = roomOf(store.id);
  const a = store.agent;
  const options: Array<[number, number]> = [[c, r + 1], [c + 1, r], [c - 1, r], [c, r - 1], [c + 1, r + 1], [c - 1, r + 1], [c + 2, r], [c, r + 2]];
  const free = options.filter(([x, z]) => boxFree(room, x + 0.5, z + 0.5, 0.3) && z < room.d);
  free.sort((p, q) => Math.hypot(q[0] + 0.5 - a.x, q[1] + 0.5 - a.z) - Math.hypot(p[0] + 0.5 - a.x, p[1] + 0.5 - a.z));
  return free[0] ?? null;
}

/** Forever 12: someone was still changing in there. */
function surpriseSpy(g: Game, store: StoreState, index: number): boolean {
  const [c, r] = g.stores[store.id].fixtures[index].cell;
  const cell = cellBeside(store, c, r);
  if (!cell) return false;
  const guard = makeGuard(store.nextId++, 'spy', cell[0] + 0.5, cell[1] + 0.5, null, secs(1.8));
  guard.surprised = true;
  guard.stun = secs(0.6);
  store.guards.push(guard);
  bubble(g, { kind: 'guard', id: guard.id }, BUBBLES.occupied, 90);
  emit(g, 'shriek');
  fx(g, 'smoke', guard.x, 0.9, guard.z, 'store');
  const a = store.agent;
  const d = Math.hypot(a.x - guard.x, a.z - guard.z) || 1;
  store.bullets.push({
    id: store.nextId++, owner: 'shoe', x: guard.x, z: guard.z,
    vx: ((a.x - guard.x) / d) * 0.09, vz: ((a.z - guard.z) / d) * 0.09, life: 90,
  });
  store.grace = Math.max(store.grace, STORE_GRACE / 2);
  return true;
}

export function revealFixture(g: Game, store: StoreState, index: number): void {
  const progress = g.stores[store.id];
  const fixture = progress.fixtures[index];
  const a = store.agent;
  const x = fixture.cell[0] + 0.5;
  const z = fixture.cell[1] + 0.5;

  if (fixture.kind === 'F' && !fixture.fittingRolled) {
    fixture.fittingRolled = true;
    // The fitting room's real contents stay unsearched.
    if (chance(g.rng, FITTING_SPY_CHANCE) && surpriseSpy(g, store, index)) return;
  }

  fixture.opened = true;
  const content = fixture.content;
  const hold = (frames: number): void => {
    a.mode = 'holding';
    a.timer = 60 - frames;
    a.holding = content;
    a.dir = 'down';
    a.invuln = Math.max(a.invuln, frames + 20);
  };

  if (content.kind === 'package') {
    progress.cleared = true;
    const n = packagesFound(g);
    addScore(g, POINTS.package);
    popup(g, a.x, 2, a.z, String(POINTS.package), 'store');
    banner(g, n >= 6 ? [BANNERS.packageFound(n), BANNERS.allPackages] : BANNERS.packageFound(n), 'good', 150);
    g.events.push({ type: 'jingle', name: 'package' });
    fx(g, 'confetti', a.x, 1.8, a.z, 'store');
    hold(60);
  } else if (content.kind === 'powerup') {
    popup(g, a.x, 2, a.z, `${POWERUPS[content.type].name}`, 'store');
    givePowerup(g, content.type);
    hold(40);
  } else if (content.kind === 'trap') {
    banner(g, BANNERS.trap, 'bad', 90);
    emit(g, 'smoke');
    fx(g, 'smoke', x, 0.8, z, 'store');
    store.smoke.push({ x, z, frames: 70 });
    a.stun = TRAP_STUN;
  } else {
    banner(g, BANNERS.nothing, 'info', 70);
    fx(g, 'puff', x, 1, z, 'store');
    emit(g, 'blip');
  }
}
