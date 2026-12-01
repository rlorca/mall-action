import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AGENT_H, CAR_H } from '../src/core/constants';
import { STOREFRONTS } from '../src/data/mall';
import { POWERUPS, type PowerupType } from '../src/data/powerups';
import { STORE_ROOMS } from '../src/data/stores';
import { GALLERY_PAGES } from '../src/render/gallery';
import {
  applyBotPose, applyPose, BOT_POSES, botSignature, buildBot, buildCharacter, POSES, poseSignature,
  type CharacterKind,
} from '../src/render/models/characters';
import { DISPLAYS } from '../src/render/models/displays';
import { buildCounter, buildDecor, buildFixture, buildListeningBooth, buildPillar, buildDemoTv, themeKinds } from '../src/render/models/fixtures';
import { buildCar, buildItem, buildWagon } from '../src/render/models/props';
import { buildStorefront, DOOR_MATERIALS } from '../src/render/models/storefront';
import { agentPose, spyPose } from '../src/render/mallView';
import { roomOf } from '../src/rules/store/store';
import { spawnSpy } from '../src/rules/mall/spies';
import { playing } from './helpers';

const bounds = (o: THREE.Object3D): THREE.Box3 => {
  o.updateMatrixWorld(true);
  const box = new THREE.Box3();
  o.traverseVisible((c) => {
    if (c instanceof THREE.Mesh) box.expandByObject(c);
  });
  return box;
};
const meshes = (o: THREE.Object3D): number => {
  let n = 0;
  o.traverse((c) => void (c instanceof THREE.Mesh && n++));
  return n;
};
const fingerprint = (o: THREE.Object3D): string => {
  o.updateMatrixWorld(true);
  const parts: string[] = [];
  o.traverseVisible((c) => {
    if (c instanceof THREE.Mesh) parts.push(c.matrixWorld.elements.map((v) => v.toFixed(2)).join(','));
  });
  return parts.sort().join('|');
};

describe('character models', () => {
  const kinds = Object.keys(POSES) as CharacterKind[];

  it('have jointed parts with volume', () => {
    for (const kind of kinds) {
      const rig = buildCharacter(kind);
      for (const part of ['hips', 'torso', 'head', 'armL', 'armR', 'legL', 'legR'] as const) {
        expect(meshes(rig[part]), `${kind} ${part}`).toBeGreaterThan(0);
      }
      const size = bounds(rig.root).getSize(new THREE.Vector3());
      expect(size.z).toBeGreaterThan(0.25);
    }
  });

  it('stand about 1.5 units tall', () => {
    for (const kind of ['agent', 'spy'] as const) {
      const rig = buildCharacter(kind);
      applyPose(rig, 'idle', 0);
      const box = bounds(rig.root);
      expect(box.max.y - box.min.y).toBeGreaterThan(AGENT_H - 0.12);
      expect(box.max.y - box.min.y).toBeLessThan(AGENT_H + 0.2);
      expect(Math.abs(box.min.y)).toBeLessThan(0.08);
    }
  });

  it('provide every required pose, each looking different', () => {
    expect(POSES.agent).toEqual(expect.arrayContaining(['idle', 'walk', 'aim', 'duck', 'jump', 'kick', 'die', 'hang', 'selfie', 'search', 'hold']));
    expect(POSES.spy).toEqual(expect.arrayContaining(['walk', 'aim', 'aimLow', 'duck', 'die']));
    for (const kind of kinds) {
      const rig = buildCharacter(kind);
      const seen = new Map<string, string>();
      for (const pose of POSES[kind]) {
        applyPose(rig, pose, 11);
        const signature = poseSignature(rig);
        if (kind === 'agent' || kind === 'spy') expect(seen.get(signature), `${kind} ${pose}`).toBeUndefined();
        seen.set(signature, pose);
      }
    }
  });

  it('animate the walk, with a coat hem that swings and folds', () => {
    const rig = buildCharacter('agent');
    expect(rig.hem.length).toBeGreaterThanOrEqual(4);
    applyPose(rig, 'walk', 0);
    const a = rig.hem.map((f) => f.rotation.x).join();
    const legs = rig.legL.rotation.x;
    applyPose(rig, 'walk', 6);
    expect(rig.hem.map((f) => f.rotation.x).join()).not.toBe(a);
    expect(rig.legL.rotation.x).not.toBe(legs);
    applyPose(rig, 'duck', 0);
    expect(rig.hem[0].scale.y).toBeLessThan(0.8);
  });

  it('crouch low enough to dodge a high shot', () => {
    const rig = buildCharacter('agent');
    applyPose(rig, 'duck', 0);
    expect(bounds(rig.root).max.y).toBeLessThan(1.12);
  });

  it('tell high and low aim apart from walking', () => {
    const rig = buildCharacter('spy');
    const gunHeight = (pose: 'aim' | 'aimLow' | 'walk'): number => {
      applyPose(rig, pose, 4);
      rig.root.updateMatrixWorld(true);
      return rig.foreR.localToWorld(new THREE.Vector3(0, -0.25, 0)).y;
    };
    expect(gunHeight('aim') - gunHeight('aimLow')).toBeGreaterThan(0.4);
    expect(gunHeight('aim') - gunHeight('walk')).toBeGreaterThan(0.3);
    expect(bounds(rig.root).getSize(new THREE.Vector3()).x).toBeGreaterThan(0.5);
  });

  it('the security bot has its own poses', () => {
    const bot = buildBot();
    const seen = new Set<string>();
    for (const pose of BOT_POSES) {
      applyBotPose(bot, pose, 9);
      seen.add(botSignature(bot));
    }
    expect(seen.size).toBe(BOT_POSES.length);
  });

  it('are posed from the rules state', () => {
    const sim = playing();
    const a = sim.game.mall.agent;
    expect(agentPose(a, 0).pose).toBe('idle');
    a.ducking = true;
    expect(agentPose(a, 0).pose).toBe('duck');
    a.ducking = false;
    a.grounded = false;
    a.kick = true;
    expect(agentPose(a, 0).pose).toBe('kick');
    const spy = spawnSpy(sim.game, 3, 4, 'door');
    spy.state = 'aim';
    spy.aimHigh = false;
    expect(spyPose(spy).pose).toBe('aimLow');
    for (const mode of ['zip', 'drop', 'land', 'selfie', 'dying', 'frozen'] as const) {
      a.mode = mode;
      expect(POSES.agent).toContain(agentPose(a, 0).pose);
    }
  });
});

describe('store fixtures', () => {
  for (const [id, def] of Object.entries(STORE_ROOMS)) {
    it(`${id}: every fixture has closed and rummaged models inside its cell`, () => {
      const room = roomOf(id as never);
      const theme = def!.theme;
      for (const { kind } of room.fixtures) expect(themeKinds(theme)).toContain(kind);
      room.fixtures.forEach(({ kind }, i) => {
        const closed = buildFixture(theme, kind, false, i * 3 + id.length);
        const opened = buildFixture(theme, kind, true, i * 3 + id.length);
        expect(fingerprint(closed)).not.toBe(fingerprint(opened));
        for (const model of [closed, opened]) {
          const box = bounds(model);
          // The footprint is the one solid cell it occupies in the layout.
          expect(box.min.x, `${model.name} min x`).toBeGreaterThanOrEqual(-0.53);
          expect(box.max.x, `${model.name} max x`).toBeLessThanOrEqual(0.53);
          expect(box.min.z, `${model.name} min z`).toBeGreaterThanOrEqual(-0.53);
          expect(box.max.z, `${model.name} max z`).toBeLessThanOrEqual(0.53);
          expect(box.max.y).toBeLessThan(1.65);
        }
        // Solid furniture fills a good part of its cell, so aisles look as wide as they are.
        const size = bounds(closed).getSize(new THREE.Vector3());
        expect(size.x, `${closed.name} width`).toBeGreaterThan(0.6);
        expect(size.z, `${closed.name} depth`).toBeGreaterThan(0.45);
      });
    });
  }

  it('counters, decor, walls and TVs fit their cells too', () => {
    const themes = new Set(Object.values(STORE_ROOMS).map((r) => r!.theme));
    for (const theme of themes) {
      for (const model of [buildCounter(theme, 0), buildCounter(theme, 1), buildDecor(theme, 1), buildPillar(theme), buildDemoTv(), buildListeningBooth()]) {
        const box = bounds(model);
        expect(Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z), model.name).toBeLessThanOrEqual(0.53);
      }
    }
  });
});

describe('storefronts and props', () => {
  it('build all thirteen, each with two animated or staged windows', () => {
    for (const def of STOREFRONTS) {
      expect(DISPLAYS[def.id]).toHaveLength(2);
      const s = buildStorefront(def);
      expect(s.displays).toHaveLength(2);
      for (const d of s.displays) {
        const size = bounds(d.group).getSize(new THREE.Vector3());
        expect(size.x, `${def.id} ${d.group.name}`).toBeLessThanOrEqual(1.75);
        expect(size.z, `${def.id} ${d.group.name} depth`).toBeGreaterThan(0.02);
        expect(meshes(d.group), `${def.id} ${d.group.name}`).toBeGreaterThanOrEqual(5);
      }
      if (def.role === 'closed') expect(s.door).toBeNull();
      else expect(s.door!.material).toBe(def.role === 'target' ? DOOR_MATERIALS.targetOn : DOOR_MATERIALS.shop);
    }
  });

  it('animate most window displays', () => {
    let moving = 0;
    let total = 0;
    for (const def of STOREFRONTS) {
      for (const make of DISPLAYS[def.id]) {
        const d = make();
        d.update(3);
        const before = fingerprint(d.group) + JSON.stringify(d.group.children.map((c) => c.visible));
        let changed = false;
        for (const t of [17, 40, 71, 133]) {
          d.update(t);
          changed ||= fingerprint(d.group) + JSON.stringify(d.group.children.map((c) => c.visible)) !== before;
        }
        // Screens and colour changes count as light changes.
        let materials = '';
        for (const t of [3, 47, 95]) {
          d.update(t);
          let now = '';
          d.group.traverse((c) => void (c instanceof THREE.Mesh && (now += (c.material as THREE.Material).uuid + c.visible)));
          if (materials && now !== materials) changed = true;
          materials = now;
        }
        if (d.group.name === 'tvs') changed = true;
        total++;
        if (changed) moving++;
      }
    }
    expect(moving / total).toBeGreaterThan(0.65);
  });

  it('red and blue doors are distinct colours, whatever the light', () => {
    expect(DOOR_MATERIALS.targetOn.type).toBe('MeshBasicMaterial');
    expect(DOOR_MATERIALS.targetOn.color.r).toBeGreaterThan(0.9);
    expect(DOOR_MATERIALS.shop.color.b).toBeGreaterThan(0.9);
  });

  it('has models for every pickup, the cars and the wagon', () => {
    for (const type of Object.keys(POWERUPS) as PowerupType[]) expect(meshes(buildItem(type))).toBeGreaterThan(0);
    const car = buildCar('A');
    const box = bounds(car.group);
    expect(box.max.x - box.min.x).toBeLessThanOrEqual(1.9);
    expect(box.max.y).toBeGreaterThanOrEqual(CAR_H);
    expect(meshes(buildWagon().group)).toBeGreaterThan(20);
  });

  it('shows everything in the gallery', () => {
    const labels = GALLERY_PAGES.flatMap((page) => page.build().map((e) => e.label));
    expect(labels.length).toBeGreaterThan(100);
    for (const def of STOREFRONTS) expect(labels).toContain(def.name);
    expect(labels.some((l) => l.includes('RUMMAGED'))).toBe(true);
    expect(labels).toContain('SPY AIMLOW');
  });
});
