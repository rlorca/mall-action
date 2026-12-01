// The model viewer behind ?gallery=1.
import { InputQueue } from '../core/input';
import { createStepper } from '../core/loop';
import { GALLERY_PAGES, GalleryView } from '../render/gallery';
import type { Screen } from '../render/screen';
import { Painter } from '../ui/painter';
import { drawGalleryUi } from '../ui/ui';
import { attachKeyboard, pollGamepads, readGamepads, type ControlHooks } from './controls';
import { loadCrt, saveCrt } from './settings';

export function startGallery(screen: Screen): void {
  const view = new GalleryView();
  const queue = new InputQueue();
  const stepper = createStepper();
  const painter = new Painter(screen.uiContext);
  // The gallery starts without the CRT so models can be inspected cleanly.
  let crt = false;
  const hooks: ControlHooks = {
    activity() {},
    toggle(which) {
      if (which !== 'crt') return;
      crt = !loadCrt();
      saveCrt(crt);
    },
  };
  attachKeyboard(window, queue, hooks);
  const canvas = screen.renderer.domElement;
  let dragging: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => (dragging = { x: e.clientX, y: e.clientY }));
  window.addEventListener('pointerup', () => (dragging = null));
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    view.spinning = false;
    view.yaw += (e.clientX - dragging.x) * 0.012;
    view.tilt = Math.max(-0.1, Math.min(1.45, view.tilt + (e.clientY - dragging.y) * 0.008));
    dragging = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('wheel', (e) => {
    view.zoom = Math.max(0.6, Math.min(3, view.zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
  }, { passive: true });

  let last = 0;
  const frame = (now: number): void => {
    pollGamepads(queue, hooks, readGamepads());
    const steps = stepper.advance(last ? now - last : 0);
    last = now;
    for (let i = 0; i < steps; i++) view.step(queue.step());
    view.sync();
    drawGalleryUi(painter, GALLERY_PAGES[view.page].title, view.page, GALLERY_PAGES.length, view.labels(), view.view);
    screen.render([view.view], crt, view.page);
    requestAnimationFrame(frame);
  };
  (window as unknown as { __gallery: GalleryView }).__gallery = view;
  requestAnimationFrame(frame);
}
