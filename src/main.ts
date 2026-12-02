/**
 * Browser shell: input -> fixed 60 Hz rules -> events -> audio; render every animation frame.
 * URL options: ?seed=N  ?debug=1 (exposes window.mallDebug, skips the splash)  ?gallery=1
 */
import { AudioEngine } from './audio/index';
import { Btn, VirtualPad, gamepadMask, type PadFrame } from './core/input';
import { FixedStep } from './core/loop';
import { TEXT } from './game/copy';
import { humOn, musicFor, newGameState, stepGame, toTitle } from './game/game';
import type { GameState } from './game/types';
import { runGallery } from './gallery';

const params = new URLSearchParams(location.search);
const DEBUG = params.get('debug') === '1';
const GALLERY = params.get('gallery') === '1';
const seedParam = params.get('seed');
const SEED = seedParam !== null && !Number.isNaN(Number(seedParam)) ? Number(seedParam) >>> 0 : (Date.now() ^ (Math.random() * 1e9)) >>> 0;

const canvas = document.getElementById('game') as HTMLCanvasElement;
const msg = document.getElementById('msg') as HTMLDivElement;

function store(key: string, v?: string): string | null {
  try {
    if (v !== undefined) localStorage.setItem(key, v);
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function showError(lines: string[]): void {
  canvas.style.display = 'none';
  msg.style.display = 'block';
  msg.textContent = lines.join('\n');
}

async function boot(): Promise<void> {
  if (GALLERY) {
    runGallery(canvas);
    return;
  }
  if (!hasWebGL()) {
    showError([TEXT.noWebgl1, TEXT.noWebgl2, TEXT.noWebgl3]);
    return;
  }
  const { Renderer } = await import('./render/renderer');
  let renderer: InstanceType<typeof Renderer>;
  try {
    renderer = new Renderer(canvas);
  } catch (e) {
    console.warn(e);
    showError([TEXT.noWebgl1, TEXT.noWebgl2, TEXT.noWebgl3]);
    return;
  }
  const g: GameState = newGameState(SEED);
  if (DEBUG) toTitle(g);
  const pad = new VirtualPad();
  const loop = new FixedStep();
  const audio = new AudioEngine();
  renderer.crt = store('mallaction.crt') !== 'off';
  audio.setMuted(store('mallaction.sound') === 'off');
  let renderT = 0;

  const unlock = () => {
    try {
      audio.unlock();
    } catch {
      /* audio is optional */
    }
  };

  window.addEventListener('keydown', (e) => {
    unlock();
    const handled = pad.keyDown(e.key, e.code, e.repeat);
    if (handled) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (pad.keyUp(e.code)) e.preventDefault();
  });
  window.addEventListener('blur', () => pad.releaseAll());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pad.releaseAll();
    loop.reset();
  });
  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('gamepadconnected', () => (renderer.toast = { text: 'GAMEPAD ON', t: 90 }));
  window.addEventListener('gamepaddisconnected', () => {
    pad.setGamepad(0);
    renderer.toast = { text: 'GAMEPAD OFF', t: 90 };
  });
  canvas.addEventListener('pointerdown', unlock);

  function pollGamepads(): void {
    let mask = 0;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const gp of pads) if (gp && gp.connected) mask |= gamepadMask(gp.buttons, gp.axes);
    } catch {
      mask = 0;
    }
    if (mask) unlock();
    pad.setGamepad(mask);
  }

  function handleEvents(): void {
    for (const e of g.events) {
      try {
        if (e.t === 'sfx') audio.playSfx(e.id);
        else audio.playJingle(e.id);
      } catch {
        /* ignore */
      }
    }
  }

  function simStep(frame?: PadFrame): void {
    stepGame(g, frame ?? pad.step());
    handleEvents();
  }

  function frame(now: number): void {
    pollGamepads();
    loop.advance(now, () => simStep());
    for (const m of pad.takeMeta()) {
      if (m === 'crt') {
        renderer.crt = !renderer.crt;
        store('mallaction.crt', renderer.crt ? 'on' : 'off');
        renderer.toast = { text: renderer.crt ? TEXT.crtOn : TEXT.crtOff, t: 90 };
      } else {
        audio.setMuted(!audio.muted);
        store('mallaction.sound', audio.muted ? 'off' : 'on');
        renderer.toast = { text: audio.muted ? TEXT.soundOff : TEXT.soundOn, t: 90 };
      }
    }
    try {
      audio.playMusic(musicFor(g));
      audio.setMusicDuck(g.overlay ? 0.3 : 1);
      audio.setHum(humOn(g));
      audio.update();
    } catch {
      /* audio is optional */
    }
    renderT++;
    renderer.render(g, g.frame);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (DEBUG) {
    const names: Record<string, number> = { Up: Btn.Up, Down: Btn.Down, Left: Btn.Left, Right: Btn.Right, A: Btn.A, B: Btn.B, Select: Btn.Select, Start: Btn.Start };
    const mask = (buttons: string[] | number = []) => (typeof buttons === 'number' ? buttons : buttons.reduce((m, b) => m | (names[b] ?? 0), 0));
    (window as unknown as Record<string, unknown>).mallDebug = {
      game: g,
      get ctx() {
        return g;
      },
      seed: SEED,
      Btn,
      /** Step n frames holding `buttons` (first frame counts as a fresh press). */
      step(n: number, buttons: string[] | number = [], pressEvery = false) {
        const m = mask(buttons);
        for (let i = 0; i < n; i++) simStep({ held: m, pressed: i === 0 || pressEvery ? m : 0 });
        return { mode: g.mode, scene: g.scene, frame: g.frame };
      },
      press(buttons: string[] | number) {
        const m = mask(buttons);
        simStep({ held: m, pressed: m });
      },
      renderer,
      audio,
    };
  }
}

boot().catch((e) => {
  console.error(e);
  showError(['MALL ACTION FAILED TO START.', String(e?.message ?? e)]);
});
