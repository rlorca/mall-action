// The mall as a schematic, used by the directory screen and the kiosks.
import { FLOOR_H, FLOOR_NAMES, LEVEL_W, ROOF } from '../core/constants';
import { MAP_SHORT } from '../data/copy';
import { ESCALATORS, GETAWAY_CAR, SHAFTS, STOREFRONTS, STOREFRONT_W, type StoreId } from '../data/mall';
import { carOf } from '../rules/mall/world';
import type { Game } from '../rules/types';
import type { Painter } from './painter';

export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SchematicOptions {
  names: boolean;
  /** A store to pick out (the kiosk's suggestion). */
  highlight?: StoreId | null;
}

export const STORE_FILL = {
  package: '#e0243a',
  cleared: '#6d6b80',
  shop: '#2f6bff',
  closed: '#120c24',
} as const;

export type StoreStatus = keyof typeof STORE_FILL;

export function storeStatus(g: Game, id: StoreId): StoreStatus {
  const def = STOREFRONTS.find((s) => s.id === id)!;
  if (def.role === 'closed') return 'closed';
  if (def.role === 'shop') return 'shop';
  return g.stores[id].cleared ? 'cleared' : 'package';
}

export function drawSchematic(p: Painter, g: Game, area: Area, options: SchematicOptions): void {
  const sx = (x: number): number => Math.round(area.x + (x / LEVEL_W) * area.w);
  const rowH = area.h / (ROOF + 1);
  /** The floor line of a world height. */
  const sy = (y: number): number => Math.round(area.y + area.h - (y / FLOOR_H) * rowH - 2);
  const boxH = Math.max(5, Math.floor(rowH * 0.62));

  for (let f = 0; f <= ROOF; f++) {
    p.rect(area.x, sy(f * FLOOR_H), area.w, 2, '#a4a2b4');
    p.text(FLOOR_NAMES[f], area.x - 4, sy(f * FLOOR_H) - 9, { align: 'right', color: '#ffd23f' });
  }
  for (const e of ESCALATORS) {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      p.rect(sx(e.xb + (e.xt - e.xb) * t) - 1, sy((e.bottom + (e.top - e.bottom) * t) * FLOOR_H) - 1, 3, 2, '#9be15d');
    }
  }
  const radar = g.player.powers.radar;
  for (const s of STOREFRONTS) {
    const status = storeStatus(g, s.id);
    const w = Math.round((STOREFRONT_W / LEVEL_W) * area.w) - 2;
    const x = sx(s.x) - Math.floor(w / 2);
    const y = sy(s.floor * FLOOR_H) - boxH;
    const here = g.scene === 'store' && g.store?.id === s.id;
    const lit = options.highlight === s.id && g.frame % 30 < 18;
    p.panel(x, y, w, boxH, lit ? '#ffd23f' : STORE_FILL[status], status === 'closed' ? '#6d6b80' : '#f6f1e4', 1);
    if (options.names) p.text(MAP_SHORT[s.id], x + Math.ceil(w / 2), y + Math.floor((boxH - 7) / 2), { align: 'center', color: status === 'closed' ? '#6d6b80' : '#fff' });
    if (radar && status === 'package' && g.frame % 30 < 20) {
      p.text('!', x + w - 3, y - (options.names ? 9 : 6), { size: options.names ? 2 : 1, color: '#ffd23f' });
    }
    if (here && g.frame % 30 < 18) p.panel(x - 2, y - 2, w + 4, boxH + 4, '#fff', '#ffd23f', 2);
  }
  for (const s of SHAFTS) {
    const x = sx(s.x);
    const top = sy(s.top * FLOOR_H) - rowH + 2;
    p.rect(x - 5, top, 1, sy(s.bottom * FLOOR_H) - top, '#4fe0e8');
    p.rect(x + 5, top, 1, sy(s.bottom * FLOOR_H) - top, '#4fe0e8');
    const car = carOf(g.mall, s.id);
    const ch = Math.max(5, Math.floor(rowH * 0.7));
    p.panel(x - 5, sy(car.y) - ch, 11, ch, '#ffd23f', '#120c24', 1);
    if (options.names) p.text(s.id, x, top - 9, { align: 'center', color: '#4fe0e8' });
  }
  // The getaway wagon.
  const cx = sx(GETAWAY_CAR.x);
  const cy = sy(0);
  p.rect(cx - 8, cy - 8, 16, 5, '#e9d8b4');
  p.rect(cx - 5, cy - 11, 9, 3, '#e9d8b4');
  p.rect(cx - 7, cy - 6, 13, 1, '#7a4a2b');
  p.rect(cx - 6, cy - 3, 3, 3, '#fff');
  p.rect(cx + 3, cy - 3, 3, 3, '#fff');

  if (g.scene === 'mall' && g.frame % 24 < 15) {
    const a = g.mall.agent;
    const x = sx(a.x);
    const y = sy(Math.max(0, a.y));
    p.panel(x - 4, y - 10, 8, 10, '#ff4d6d', '#fff', 2);
  }
}
