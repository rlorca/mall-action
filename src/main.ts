/** Browser bootstrap: input, the fixed-step loop, rendering, audio and debug hooks. */
import { InputState, mapGamepad, mapKey, noButtons, type Button, type Pad } from './core/input';
import { advance, createFixedStep } from './core/loop';
import { createGame, stepGame } from './game/game';
import { humming, musicFor } from './game/music';
import { TEXT } from './game/copy';
import { Gfx, SCREEN_H, SCREEN_W } from './render/gfx';
import { Presenter } from './render/presenter';
import { render, TOAST_FRAMES, toastText, type Toast } from './render/renderer';
import { drawGallery, galleryHeight } from './render/gallery';
import { AudioEngine } from './audio/engine';
import { headIcon } from './art/items';
import { hex } from './art/palette';
import type { GameEvent } from './game/events';

const CRT_KEY = 'mallaction.crt';

function loadCrt(): boolean {
  try {
    return localStorage.getItem(CRT_KEY) !== 'off';
  } catch {
    return true;
  }
}
function saveCrt(on: boolean): void {
  try {
    localStorage.setItem(CRT_KEY, on ? 'on' : 'off');
  } catch {
    /* private mode */
  }
}

/** A pixel favicon from the agent's head, so nothing has to be downloaded. */
function favicon(): void {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  const ctx = c.getContext('2d')!;
  const bmp = headIcon.frames[0]!;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const v = bmp.get(x, y);
      if (!v) continue;
      ctx.fillStyle = hex(headIcon.colors[v - 1]!);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (link) link.href = c.toDataURL();
}

function fail(): void {
  const el = document.getElementById('message')!;
  el.textContent = TEXT.noWebgl;
  el.hidden = false;
}

function main(): void {
  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById('screen') as HTMLCanvasElement;
  let presenter: Presenter;
  const frame = document.createElement('canvas');
  frame.width = SCREEN_W;
  frame.height = SCREEN_H;
  const context = frame.getContext('2d');
  try {
    if (!context) throw new Error('no 2d canvas');
    presenter = new Presenter(canvas);
  } catch (error) {
    console.warn(error);
    fail();
    return;
  }
  favicon();
  const g = new Gfx(context);
  const input = new InputState();
  const audio = new AudioEngine();
  let crt = loadCrt();
  let muted = false;
  let toast: Toast | null = null;
  window.addEventListener('resize', () => presenter.resize());

  const gallery = params.get('gallery') === '1';
  const debug = params.get('debug') === '1';
  const requested = Number(params.get('seed'));
  const seed = params.has('seed') && Number.isFinite(requested) ? requested >>> 0 : (Date.now() >>> 0);
  const game = createGame(seed, { skipSplash: debug });
  let scroll = 0;
  /** Debug: stop the real-time simulation so stepping is exact. */
  let frozen = false;

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (mapKey(e.key, e.code)) e.preventDefault();
    audio.unlock();
    const action = input.keyDown(e.key, e.code);
    if (e.repeat) return;
    if (action === 'crt') {
      crt = !crt;
      saveCrt(crt);
      toast = { text: toastText('crt', crt), t: TOAST_FRAMES };
    } else if (action === 'mute') {
      muted = !muted;
      audio.setMuted(muted);
      toast = { text: toastText('sound', !muted), t: TOAST_FRAMES };
    }
  });
  window.addEventListener('keyup', (e) => {
    input.keyUp(e.key, e.code);
    // macOS swallows other keys' releases while Command is held.
    if (e.key === 'Meta') input.releaseAll();
  });
  window.addEventListener('blur', () => input.releaseAll());
  window.addEventListener('pointerdown', () => audio.unlock());
  window.addEventListener('gamepaddisconnected', (e) => input.removeGamepad(e.gamepad.index));

  const seenPads = new Set<number>();
  function pollGamepads(): void {
    const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    const present = new Set<number>();
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      present.add(pad.index);
      const buttons = mapGamepad(pad);
      if (buttons.length) audio.unlock();
      input.setGamepad(pad.index, buttons);
    }
    for (const index of seenPads) if (!present.has(index)) input.removeGamepad(index);
    seenPads.clear();
    for (const index of present) seenPads.add(index);
  }

  function handle(events: readonly GameEvent[]): void {
    for (const e of events) {
      if (e.type === 'sfx') audio.sfx(e.name);
      else audio.splashJingle();
    }
  }

  function syncAudio(): void {
    audio.music(musicFor(game));
    audio.duck(game.overlay !== null);
    audio.hum(humming(game));
    audio.update();
  }

  const stepper = createFixedStep();
  let last = performance.now();
  function loop(now: number): void {
    const steps = advance(stepper, now - last);
    last = now;
    pollGamepads();
    for (let i = 0; i < steps; i++) {
      const pad = input.step();
      if (gallery) {
        if (pad.held.up) scroll = Math.max(0, scroll - 3);
        if (pad.held.down) scroll = Math.min(galleryHeight() - SCREEN_H, scroll + 3);
        game.frame++;
      } else if (!frozen) handle(stepGame(game, pad));
      if (toast && --toast.t <= 0) toast = null;
    }
    if (gallery) drawGallery(g, game.frame, scroll);
    else {
      syncAudio();
      render(g, game, toast);
    }
    presenter.draw(frame, crt, now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  if (debug) {
    let held = noButtons();
    const api = {
      game,
      /** Step the game N frames with the given buttons held, then draw. */
      step(frames: number, buttons: Button[] = []): GameEvent[] {
        const events: GameEvent[] = [];
        for (let i = 0; i < frames; i++) {
          const now = noButtons();
          const pressed = noButtons();
          for (const b of buttons) {
            now[b] = true;
            pressed[b] = !held[b];
          }
          held = now;
          const pad: Pad = { held: now, pressed };
          events.push(...stepGame(game, pad));
        }
        render(g, game, toast);
        presenter.draw(frame, crt, performance.now());
        return events;
      },
      freeze(on: boolean): void {
        frozen = on;
      },
      get crt(): boolean {
        return crt;
      },
      get audio(): boolean {
        return audio.ready;
      },
    };
    (window as unknown as { __mall: typeof api }).__mall = api;
  }
}

main();
