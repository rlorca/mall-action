/** The 16px status strip. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { ADVANCE } from '../art/font';
import { HUD_POWER_NAMES, TEXT } from '../game/copy';
import { DURATION } from '../game/powerups';
import { FLOOR_NAMES, storeDef, TARGET_COUNT } from '../game/mall/layout';
import type { Gfx } from './gfx';
import type { Game } from '../game/types';

interface Timed {
  name: string;
  left: number;
  total: number;
  color: number;
}

function timedPowers(game: Game): Timed[] {
  const p = game.run!.powers;
  const out: Timed[] = [];
  if (p.star > 0) out.push({ name: HUD_POWER_NAMES.cinnabomb, left: p.star, total: DURATION.cinnabomb, color: C.lightOrange });
  if (p.weapon) out.push({ name: HUD_POWER_NAMES[p.weapon.kind], left: p.weapon.t, total: DURATION[p.weapon.kind], color: C.gold });
  if (p.speed) out.push({ name: HUD_POWER_NAMES[p.speed.kind], left: p.speed.t, total: DURATION[p.speed.kind], color: C.cyan });
  return out;
}

/** The elevator-style LED panel: floor in the mall, a scrolling name in a store. */
function ledPanel(g: Gfx, game: Game): void {
  const x = 207;
  const w = 48;
  g.rect(x, 1, w, 13, C.darkGrey);
  g.rect(x + 1, 2, w - 2, 11, C.black);
  const L = game.level!;
  if (game.scene === 'store' && game.store) {
    const name = storeDef(game.store.id).name + '   ';
    const span = name.length * ADVANCE;
    const offset = Math.floor(game.frame / 3) % span;
    g.ctx.save();
    g.ctx.beginPath();
    g.ctx.rect(x + 2, 2, w - 4, 11);
    g.ctx.clip();
    for (const start of [-offset, span - offset]) g.text(name, x + 4 + start, 4, C.red);
    g.ctx.restore();
    return;
  }
  const p = L.player;
  const car = p.car ?? p.roof;
  g.text(FLOOR_NAMES[p.floor]!, x + w / 2 - 2, 4, C.red, { align: 'center' });
  if (car && L.cars[car].moving) {
    const up = L.cars[car].dir < 0;
    if (Math.floor(game.frame / 8) % 3) g.text(up ? '↑' : '↓', x + 5, 4, C.orange);
  }
  for (let i = 0; i < 3; i++) g.rect(x + w - 8, 4 + i * 3, 2, 2, C.darkRed);
}

export function drawHud(g: Gfx, game: Game): void {
  const run = game.run!;
  const L = game.level!;
  g.rect(0, 0, 256, 16, C.black);
  g.rect(0, 15, 256, 1, C.darkGrey);
  g.text(String(run.score).padStart(6, '0'), 3, 4, C.white);
  g.text(`PKG ${L.packages}/${TARGET_COUNT}`, 43, 4, L.packages >= TARGET_COUNT ? C.lime : C.red);
  g.sprite(SPRITES.headIcon!, 0, 88, 3);
  g.text(String(run.lives), 98, 4, C.white);

  const timed = timedPowers(game);
  if (timed.length) {
    const t = timed[Math.floor(game.frame / 90) % timed.length]!;
    g.text(t.name, 108, 1, t.color);
    g.box(108, 9, 42, 5, C.darkGrey);
    const fill = Math.ceil((40 * t.left) / t.total);
    g.rect(109, 10, fill, 3, t.left < 180 && Math.floor(game.frame / 8) % 2 ? C.red : t.color);
  }
  if (run.powers.armor) g.sprite(SPRITES.armorIcon!, 0, 154, 4);
  if (run.powers.radar) g.sprite(SPRITES.radarIcon!, 0, 164, 4);
  if (L.alarm && Math.floor(game.frame / 16) % 2) g.text(TEXT.hudAlarm, 175, 4, C.red);
  ledPanel(g, game);
}
