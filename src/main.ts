import { Audio } from './audio/audio';
import { BTN, VirtualPad, gamepadMask, type ButtonName, type Pad } from './core/input';
import { FixedLoop } from './core/loop';
import { C } from './core/palette';
import { Surface } from './core/surface';
import { JINGLE, Splash } from './flickersoft-splash';
import { T } from './game/copy';
import { Game } from './game/game';
import { Screen } from './platform/screen';
import { drawToast, render } from './render';
import { drawGallery } from './render/gallery';

const query = new URLSearchParams(location.search);
const debug = query.get('debug') === '1';
const gallery = query.get('gallery') === '1';
const seed = query.has('seed') ? Number(query.get('seed')) >>> 0 : (Date.now() ^ (performance.now() * 1000)) >>> 0;

const CRT_KEY = 'mall-action.crt';
const store = {
  get: (k: string): string | null => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string): void => {
    try {
      localStorage.setItem(k, v);
    } catch {
      // Private mode: the choice just lasts for this visit.
    }
  },
};

function start(): void {
  const canvas = document.querySelector('canvas')!;
  let screen: Screen;
  try {
    screen = new Screen(canvas);
  } catch {
    canvas.remove();
    document.body.append(Object.assign(document.createElement('p'), { textContent: T.noGraphics }));
    return;
  }
  screen.crt = store.get(CRT_KEY) !== '0';

  const g = new Surface(256, 240);
  const pad = new VirtualPad();
  const audio = new Audio();
  const loop = new FixedLoop(5);
  const game = new Game(seed);
  let splash: Splash<number> | null = debug || gallery ? null : new Splash<number>({
    rainbow: [C.red, C.orange, C.lorange, C.yellow, C.lime, C.green, C.aqua, C.sky, C.azure, C.lviolet, C.pink],
    background: C.black, text: C.white, onJingle: () => audio.notes(JINGLE),
  });
  let toast = { text: '', t: 0 };
  let clock = 0;
  let page = 0;
  let frozen = false;

  const step = (p: Pad): void => {
    clock++;
    if (toast.t > 0) toast.t--;
    if (gallery) {
      if (p.pressed & (BTN.RIGHT | BTN.A | BTN.START)) page++;
      if (p.pressed & (BTN.LEFT | BTN.B)) page--;
      return;
    }
    if (splash) {
      splash.step(p.pressed !== 0);
      if (splash.done) splash = null;
      return;
    }
    for (const e of game.step(p)) if (e.t === 'sfx') audio.sfx(e.id);
  };
  const draw = (): void => {
    if (gallery) drawGallery(g, page, clock);
    else if (splash) {
      g.origin(0, 0);
      g.clip();
      splash.draw(g);
    } else render(g, game, clock);
    if (toast.t > 0) drawToast(g, toast.text);
    screen.present(g, clock);
  };
  const frame = (now: number): void => {
    requestAnimationFrame(frame);
    if (navigator.getGamepads) {
      const mask = gamepadMask(navigator.getGamepads());
      pad.setGamepad(mask);
      if (mask) audio.unlock();
    }
    for (const t of pad.toggles.splice(0)) {
      if (t === 'crt') {
        screen.crt = !screen.crt;
        store.set(CRT_KEY, screen.crt ? '1' : '0');
        toast = { text: screen.crt ? T.crtOn : T.crtOff, t: 90 };
      } else {
        audio.setMuted(!audio.muted);
        toast = { text: audio.muted ? T.soundOff : T.soundOn, t: 90 };
      }
    }
    if (frozen) {
      loop.reset();
      if (toast.t > 0) toast.t--;
    } else loop.advance(now, () => step(pad.step()));
    audio.update(splash || gallery ? 'none' : game.music, game.overlay !== 'none', game.hum);
    draw();
  };

  window.addEventListener('keydown', (e) => {
    // Browser shortcuts stay with the browser. Cmd also swallows later keyups, so let go of everything.
    if (e.metaKey || e.ctrlKey || e.altKey) {
      pad.releaseAll();
      return;
    }
    audio.unlock();
    if (pad.keyDown(e.code, e.key, e.repeat)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (pad.keyUp(e.code, e.key)) e.preventDefault();
  });
  window.addEventListener('blur', () => pad.releaseAll());
  window.addEventListener('pointerdown', () => audio.unlock());

  if (debug) {
    const mask = (b: number | readonly ButtonName[]): number => (typeof b === 'number' ? b : b.reduce((m, n) => m | BTN[n], 0));
    Object.assign(window, {
      mall: {
        game, screen, audio, BTN,
        /** Freezes real time and steps the game n frames with these buttons held. */
        step: (n = 1, held: number | readonly ButtonName[] = 0) => {
          frozen = true;
          const h = mask(held);
          for (let i = 0; i < n; i++) step({ held: h, pressed: i === 0 ? h : 0 });
          draw();
          return { scene: game.scene, overlay: game.overlay, x: game.mall.p.x, y: game.mall.p.y, mode: game.mall.p.mode, score: game.run.score };
        },
        /** Back to real time. */
        resume: () => {
          frozen = false;
        },
      },
    });
  }
  requestAnimationFrame(frame);
}
start();
