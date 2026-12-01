// What the camera and the window may and may not affect.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { HUD_H, LEVEL_W, PROMPT_H, SPY_AIM_RANGE, UI_H, UI_W } from '../src/core/constants';
import { STOREFRONTS } from '../src/data/mall';
import { MallView, MALL_PITCH, MALL_VIEW_W } from '../src/render/mallView';
import { STORE_PITCH, STORE_RECT, storeFraming } from '../src/render/storeView';
import { aimCamera, PLAY_RECT, project, type View3D } from '../src/render/view';
import { spawnSpy } from '../src/rules/mall/spies';
import { searchTarget } from '../src/rules/store/agent';
import { bannerBox, bubbleBox, clampBox } from '../src/ui/overlays';
import { inStore, place, playing } from './helpers';

const view = (pitch: number, x: number, y: number, z: number, w: number, rect = PLAY_RECT): View3D => {
  const camera = new THREE.OrthographicCamera();
  aimCamera(camera, x, y, z, pitch, w, (w * rect.h) / rect.w);
  return { scene: new THREE.Scene(), camera, rect };
};

describe('mall camera', () => {
  it('keeps screen-right on +X and up on +Y', () => {
    const v = view(MALL_PITCH, 10, 10, 0, MALL_VIEW_W);
    expect(project(v, 11, 10, 0).x).toBeGreaterThan(project(v, 10, 10, 0).x);
    expect(project(v, 10, 11, 0).y).toBeLessThan(project(v, 10, 10, 0).y);
    expect(project(v, 10, 10, 0)).toEqual({ x: expect.closeTo(240, 3), y: expect.closeTo(PLAY_RECT.y + PLAY_RECT.h / 2, 3) });
  });

  it('tracks the agent and clamps at the level edges, keeping them on screen', () => {
    const sim = playing();
    for (let floor = 0; floor <= 5; floor++) {
      for (const x of [0.4, 8, 24, 47.6]) {
        place(sim, floor, x);
        const [cx, cy] = MallView.target(sim.game);
        expect(cx).toBeGreaterThanOrEqual(MALL_VIEW_W / 2);
        expect(cx).toBeLessThanOrEqual(LEVEL_W - MALL_VIEW_W / 2);
        const v = view(MALL_PITCH, cx, cy, 0, MALL_VIEW_W);
        for (const y of [floor * 3, floor * 3 + 1.5]) {
          const p = project(v, x, y, 0);
          expect(p.x).toBeGreaterThan(5);
          expect(p.x).toBeLessThan(UI_W - 5);
          expect(p.y).toBeGreaterThan(HUD_H + 4);
          expect(p.y).toBeLessThan(UI_H - 4);
        }
      }
    }
  });

  it('keeps anyone close enough to aim inside the frame', () => {
    const sim = playing();
    for (const x of [1, 12, 30, 47]) {
      for (const facing of [1, -1] as const) {
        place(sim, 3, x);
        sim.game.mall.agent.facing = facing;
        const [cx, cy] = MallView.target(sim.game);
        const v = view(MALL_PITCH, cx, cy, 0, MALL_VIEW_W);
        for (const other of [x - SPY_AIM_RANGE, x + SPY_AIM_RANGE]) {
          if (other < 0.4 || other > LEVEL_W - 0.4) continue;
          const p = project(v, other, 9.8, 0);
          expect(p.x).toBeGreaterThan(0);
          expect(p.x).toBeLessThan(UI_W);
        }
      }
    }
  });

  it('does not let a floor slab hide the sign of the floor below', () => {
    const v = view(MALL_PITCH, 9, 13, 0, MALL_VIEW_W);
    for (const s of STOREFRONTS.filter((x) => x.floor === 4)) {
      const signTop = project(v, s.x, 12 + 2.34, -1.13).y;
      // The slab above: its front lower edge.
      const slab = project(v, s.x, 15 - 0.25, 0.9).y;
      expect(signTop).toBeGreaterThan(slab);
    }
  });
});

describe('store framing', () => {
  const aspect = STORE_RECT.w / STORE_RECT.h;

  it('frames the whole 16 x 11 floor between the HUD and the prompt', () => {
    const f = storeFraming(16, 11, aspect, 3, 3);
    const v = view(STORE_PITCH, f.x, 0, f.z, f.viewW, STORE_RECT);
    for (const [x, z] of [[0, 0], [16, 0], [0, 11], [16, 11]]) {
      const p = project(v, x, 0, z);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(UI_W);
      expect(p.y).toBeGreaterThanOrEqual(HUD_H);
      expect(p.y).toBeLessThanOrEqual(UI_H - PROMPT_H);
    }
    // One screen: the camera does not move with the agent.
    expect(storeFraming(16, 11, aspect, 14, 10)).toEqual(f);
  });

  it('follows the agent through a larger room', () => {
    const a = storeFraming(40, 30, aspect, 4, 4);
    const b = storeFraming(40, 30, aspect, 30, 24);
    expect(b.x).toBeGreaterThan(a.x);
    expect(b.z).toBeGreaterThan(a.z);
    for (const [ax, az] of [[0.5, 0.5], [39.5, 29.5], [20, 15]]) {
      const f = storeFraming(40, 30, aspect, ax, az);
      const v = view(STORE_PITCH, f.x, 0, f.z, f.viewW, STORE_RECT);
      const p = project(v, ax, 0.7, az);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(UI_W);
      expect(p.y).toBeGreaterThanOrEqual(HUD_H);
      expect(p.y).toBeLessThanOrEqual(UI_H - PROMPT_H);
    }
  });
});

describe('projection and window size never touch the rules', () => {
  it('gives the same hits and search results however the scene is viewed', () => {
    const outcome = (rect: typeof PLAY_RECT, width: number): string => {
      const sim = playing(21);
      const seen: string[] = [];
      place(sim, 4, 18);
      const spy = spawnSpy(sim.game, 23, 4, 'door');
      Object.assign(spy, { state: 'recover', timer: -1000, shotIn: 1e9, volleySeen: 1 });
      const camera = view(MALL_PITCH, 12, 13, 0, width, rect);
      sim.tap('a', 30);
      project(camera, spy.x, spy.y, 0);
      seen.push(spy.state, String(sim.game.player.score));
      inStore(sim, 'radio');
      sim.game.store!.guards = [];
      Object.assign(sim.game.store!.agent, { x: 2.5, z: 3.35, dir: 'up' });
      seen.push(JSON.stringify(searchTarget(sim.game, sim.game.store!)));
      sim.tap('b', 60);
      seen.push(JSON.stringify(sim.game.stores.radio.fixtures.map((f) => f.opened)));
      return seen.join('/');
    };
    const base = outcome(PLAY_RECT, 16);
    expect(outcome({ x: 0, y: 0, w: 1920, h: 400 }, 40)).toBe(base);
    expect(outcome({ x: 5, y: 5, w: 120, h: 90 }, 7)).toBe(base);
  });

  it('keeps the rules free of the browser, the renderer and Math.random', () => {
    const files: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else files.push(path);
      }
    };
    for (const dir of ['src/rules', 'src/core', 'src/data']) walk(dir);
    expect(files.length).toBeGreaterThan(20);
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).not.toMatch(/from '(three|\.\.\/(\.\.\/)?(render|ui|audio|app|splash))/);
      expect(source, file).not.toMatch(/Math\.random|Date\.now|performance\.now|\bwindow\.|\bdocument\./);
    }
  });
});

describe('screen text stays on screen', () => {
  it('clamps bubbles to the play area wherever the speaker is', () => {
    for (const [x, y] of [[-50, -50], [0, 0], [240, 10], [700, 200], [240, 900]]) {
      const box = bubbleBox(x, y, 'WHAT IS YOUR RETURN POLICY?!');
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(UI_W);
      expect(box.y).toBeGreaterThanOrEqual(HUD_H);
      expect(box.y + box.h).toBeLessThanOrEqual(UI_H);
    }
    const bar = clampBox(900, -90, 50, 9);
    expect(bar.x + bar.w).toBeLessThanOrEqual(UI_W);
    expect(bar.y).toBeGreaterThanOrEqual(HUD_H);
  });

  it('fits a three-line banner at either edge', () => {
    for (const low of [false, true]) {
      const box = bannerBox({ lines: ['X'.repeat(36), 'Y', 'Z'], frames: 1, age: 0, tone: 'pa' }, low);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(UI_W);
      expect(box.y).toBeGreaterThanOrEqual(HUD_H);
      expect(box.y + box.h).toBeLessThanOrEqual(UI_H);
    }
  });
});
