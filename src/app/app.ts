// The browser shell: input in, fixed-step rules, events out to sound and
// effects, and one picture per animation frame.
import { UI_H, UI_W } from '../core/constants';
import { AudioDirector } from '../audio/director';
import { AudioEngine } from '../audio/engine';
import { anyPressed, InputQueue, makePad, type Button, type Pad } from '../core/input';
import { createStepper } from '../core/loop';
import { SPLASH_COPY, TOGGLES } from '../data/copy';
import { ClearView } from '../render/clearView';
import { Particles, Shake } from '../render/effects';
import { MallView } from '../render/mallView';
import type { Screen } from '../render/screen';
import { StoreView } from '../render/storeView';
import type { View3D } from '../render/view';
import { createGame, stepGame } from '../rules/game';
import type { Game } from '../rules/types';
import { createSplash, playSplashJingle, type Splash } from '../splash';
import { drawToast } from '../ui/overlays';
import { Painter } from '../ui/painter';
import { TITLE_RECT } from '../ui/screens';
import { drawGameUi } from '../ui/ui';
import { attachKeyboard, pollGamepads, readGamepads, type ControlHooks } from './controls';
import { loadCrt, saveCrt, type Params } from './settings';

export class App {
  readonly game: Game;
  readonly audio = new AudioEngine();
  crt = loadCrt();
  /** False while a debugging script drives the clock by hand. */
  realtime = true;
  splash: Splash | null;

  private readonly screen: Screen;
  private readonly queue = new InputQueue();
  private readonly stepper = createStepper();
  private readonly director = new AudioDirector(this.audio);
  private readonly painter: Painter;
  private readonly mall = new MallView();
  private readonly store = new StoreView();
  private readonly clear = new ClearView();
  private readonly mallFx = new Particles();
  private readonly storeFx = new Particles();
  private readonly shake = new Shake();
  private toast = { text: '', frames: 0 };
  private touched = false;
  private last = 0;
  private ticks = 0;
  private level: unknown = null;
  private debugPad: Pad | undefined;
  private readonly hooks: ControlHooks;

  constructor(screen: Screen, params: Params) {
    this.screen = screen;
    this.game = createGame(params.seed);
    this.painter = new Painter(screen.uiContext);
    this.splash = params.debug ? null : createSplash(SPLASH_COPY);
    this.mall.scene.add(this.mallFx.group);
    this.store.scene.add(this.storeFx.group);
    this.hooks = {
      activity: () => {
        this.touched = true;
        this.audio.unlock();
      },
      toggle: (which) => this.toggle(which),
    };
    attachKeyboard(window, this.queue, this.hooks);
  }

  toggle(which: 'crt' | 'mute'): void {
    if (which === 'crt') {
      this.crt = !this.crt;
      saveCrt(this.crt);
      this.toast = { text: this.crt ? TOGGLES.crtOn : TOGGLES.crtOff, frames: 100 };
    } else {
      this.audio.setMuted(!this.audio.muted);
      this.toast = { text: this.audio.muted ? TOGGLES.soundOff : TOGGLES.soundOn, frames: 100 };
    }
  }

  start(): void {
    const frame = (now: number): void => {
      const elapsed = this.last ? now - this.last : 0;
      this.last = now;
      pollGamepads(this.queue, this.hooks, readGamepads());
      const steps = this.realtime ? this.stepper.advance(elapsed) : 0;
      for (let i = 0; i < steps; i++) this.step(this.queue.step());
      this.render(steps);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /** One simulation frame. */
  private step(pad: Pad): void {
    this.ticks++;
    if (this.toast.frames > 0) this.toast.frames--;
    if (this.splash) {
      const skip = anyPressed(pad) || this.touched;
      this.touched = false;
      for (const event of this.splash.update(skip)) {
        if (event === 'jingle' && this.audio.ready) playSplashJingle(this.audio.context!, this.audio.effects);
      }
      if (this.splash.done) this.splash = null;
      return;
    }
    const paused = this.game.overlay !== null;
    stepGame(this.game, pad);
    this.drain();
    if (!paused) {
      this.mallFx.step();
      this.storeFx.step();
      this.shake.step();
    }
  }

  /** Turn the rules' events into sound and spectacle. */
  private drain(): void {
    const g = this.game;
    if (g.stores !== this.level) {
      this.level = g.stores;
      this.mall.resetLevel();
      this.mallFx.clear();
      this.storeFx.clear();
    }
    for (const event of g.events) {
      this.director.handle(event);
      if (event.type === 'fx') (event.scene === 'store' ? this.storeFx : this.mallFx).burst(event.kind, event.x, event.y, event.z);
      else if (event.type === 'shake') this.shake.add(event.amount);
    }
    g.events.length = 0;
  }

  /** Debugging: advance exactly `frames` frames holding the given buttons. */
  stepManual(frames: number, held: readonly Button[] = []): void {
    for (let i = 0; i < frames; i++) {
      this.debugPad = makePad(held, this.debugPad);
      this.step(this.debugPad);
    }
    this.render(frames);
  }

  render(steps: number): void {
    const g = this.game;
    const views: View3D[] = [];
    if (this.splash) {
      this.painter.clear();
      this.splash.draw(this.screen.uiContext, UI_W, UI_H);
    } else if (g.screen === 'title') {
      this.mall.titlePan(g.title.t, TITLE_RECT);
      this.mall.sync(g, steps, false);
      views.push(this.mall.view);
      drawGameUi(this.painter, g, this.mall.view);
    } else if (g.screen === 'levelclear') {
      this.clear.sync(g);
      views.push(this.clear.view);
      drawGameUi(this.painter, g, this.clear.view);
    } else {
      let view: View3D;
      if (g.scene === 'store' && g.store) {
        this.store.sync(g, steps, this.shake.offset);
        view = this.store.view;
      } else {
        this.mall.follow(g, steps, this.shake.offset);
        this.mall.sync(g, steps);
        view = this.mall.view;
      }
      views.push(view);
      drawGameUi(this.painter, g, view);
    }
    drawToast(this.painter, this.toast.text, this.toast.frames);
    this.director.update(this.splash ? null : g);
    this.screen.render(views, this.crt, this.ticks);
  }
}
