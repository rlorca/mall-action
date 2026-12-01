// The screen-space strip along the top.
import { FLOOR_H, FLOOR_NAMES, HUD_H, ROOF, UI_W } from '../core/constants';
import { HUD_COPY } from '../data/copy';
import { storefront } from '../data/mall';
import { POWERUPS, type PowerupType } from '../data/powerups';
import { packagesFound } from '../rules/score';
import { carOf } from '../rules/mall/world';
import type { Game } from '../rules/types';
import { HEAD_COLOURS, HEAD_ICON, RADAR_ICON, VEST_ICON } from './art';
import { textWidth } from './font';
import type { Painter } from './painter';

export interface Timed {
  type: PowerupType;
  left: number;
}

/** The running timed power-ups, most urgent slot first. */
export function timedPowers(g: Game): Timed[] {
  const p = g.player.powers;
  const out: Timed[] = [];
  if (p.star > 0) out.push({ type: 'cinnabomb', left: p.star / POWERUPS.cinnabomb.duration! });
  if (p.weapon) out.push({ type: p.weapon.type, left: p.weapon.frames / POWERUPS[p.weapon.type].duration! });
  if (p.speed) out.push({ type: p.speed.type, left: p.speed.frames / POWERUPS[p.speed.type].duration! });
  return out;
}

const LED = { x: 402, y: 3, w: 74, h: 22 };

function ledPanel(p: Painter, g: Game): void {
  p.panel(LED.x, LED.y, LED.w, LED.h, '#160a04', '#8d8aa0', 1);
  // The dot grid of an old LED display.
  for (let x = LED.x + 3; x < LED.x + LED.w - 2; x += 4) {
    for (let y = LED.y + 3; y < LED.y + LED.h - 2; y += 4) p.rect(x, y, 1, 1, '#3a1c08');
  }
  p.clip(LED.x + 2, LED.y + 2, LED.w - 4, LED.h - 4, () => {
    const amber = '#ffa62b';
    if (g.scene === 'store' && g.store) {
      // The store name scrolls past like a marquee.
      const name = storefront(g.store.id).name;
      const span = textWidth(name, 2) + LED.w;
      const x = LED.x + LED.w - ((g.frame * 0.9) % span);
      p.text(name, Math.round(x), LED.y + 4, { size: 2, color: amber, shadow: false });
      return;
    }
    const a = g.mall.agent;
    const id = a.inCar ?? a.onRoof;
    const y = id ? carOf(g.mall, id).y : a.y;
    const floor = Math.max(0, Math.min(ROOF, Math.round(y / FLOOR_H)));
    p.text(FLOOR_NAMES[floor], LED.x + LED.w / 2, LED.y + 4, { size: 2, color: amber, align: 'center', shadow: false });
    if (id) {
      const car = carOf(g.mall, id);
      if (car.moving && g.frame % 20 < 14) {
        const arrow = car.dir > 0 ? '↑' : '↓';
        p.text(arrow, LED.x + 8, LED.y + 4, { size: 2, color: amber, shadow: false });
        p.text(arrow, LED.x + LED.w - 18, LED.y + 4, { size: 2, color: amber, shadow: false });
      }
    }
  });
}

export function drawHud(p: Painter, g: Game): void {
  p.rect(0, 0, UI_W, HUD_H, '#0d0820');
  p.rect(0, HUD_H - 2, UI_W, 1, '#e23fa8');
  p.rect(0, HUD_H - 1, UI_W, 1, '#4fe0e8');

  p.text(HUD_COPY.score, 6, 3, { color: '#8fc8ff' });
  p.text(String(g.player.score).padStart(6, '0'), 6, 12, { size: 2 });

  const found = packagesFound(g);
  p.text(HUD_COPY.packages, 94, 3, { color: '#8fc8ff' });
  p.text(`${found}/6`, 94, 12, { size: 2, color: found >= 6 ? '#9be15d' : '#ff4d6d' });

  p.sprite(HEAD_ICON, 142, 7, 2, HEAD_COLOURS);
  p.text(`×${g.player.lives}`, 161, 12, { size: 2 });

  const timed = timedPowers(g);
  timed.slice(0, 3).forEach((t, i) => {
    const y = timed.length === 1 ? 8 : 2 + i * 8;
    const def = POWERUPS[t.type];
    p.text(def.name, 196, y, { color: '#ffd23f' });
    const barY = timed.length === 1 ? y + 10 : y + 1;
    const barX = timed.length === 1 ? 196 : 296;
    const barW = timed.length === 1 ? 96 : 34;
    const urgent = t.left < 0.2 && g.frame % 16 < 8;
    p.rect(barX, barY, barW, 5, '#3c3a4a');
    p.rect(barX, barY, Math.ceil(barW * t.left), 5, urgent ? '#ff4d6d' : '#4fe0e8');
  });

  const powers = g.player.powers;
  if (powers.armor) p.sprite(VEST_ICON, 336, 7, 2, { V: powers.armor === 'pretzel' ? '#cdae7e' : '#a4a2b4', Y: '#ffd23f' });
  if (powers.radar) p.sprite(RADAR_ICON, 354, 6, 2, { G: '#9be15d', W: g.frame % 40 < 20 ? '#fff' : '#2fa36b' });

  if (g.alarm && g.frame % 40 < 26) {
    p.rect(372, 8, 27, 12, '#e0243a');
    p.text(HUD_COPY.alarm, 374, 11, { shadow: false });
  }
  ledPanel(p, g);
}
