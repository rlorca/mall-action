// A 3D view: a scene, a camera and the rectangle of the screen it fills.
import * as THREE from 'three';
import { HUD_H, UI_H, UI_W } from '../core/constants';

/** A rectangle in logical UI pixels (480 x 360, origin top left). */
export interface ViewRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const PLAY_RECT: ViewRect = { x: 0, y: HUD_H, w: UI_W, h: UI_H - HUD_H };
export const FULL_RECT: ViewRect = { x: 0, y: 0, w: UI_W, h: UI_H };

export interface View3D {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  rect: ViewRect;
}

/**
 * Aim a fixed-heading orthographic camera: it looks along -Z, tipped down by
 * `pitch`, showing viewW x viewH world units centred on the target.
 */
export function aimCamera(
  camera: THREE.OrthographicCamera, x: number, y: number, z: number, pitch: number, viewW: number, viewH: number,
): void {
  const distance = 40;
  camera.left = -viewW / 2;
  camera.right = viewW / 2;
  camera.top = viewH / 2;
  camera.bottom = -viewH / 2;
  camera.near = 0.5;
  camera.far = 120;
  camera.position.set(x, y + Math.sin(pitch) * distance, z + Math.cos(pitch) * distance);
  camera.rotation.set(-pitch, 0, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

const scratch = new THREE.Vector3();

/** Where a world point appears on the logical screen. */
export function project(view: View3D, x: number, y: number, z: number): { x: number; y: number } {
  scratch.set(x, y, z).project(view.camera);
  return {
    x: view.rect.x + ((scratch.x + 1) / 2) * view.rect.w,
    y: view.rect.y + ((1 - scratch.y) / 2) * view.rect.h,
  };
}
