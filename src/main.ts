import { App } from './app/app';
import { exposeDebug } from './app/debug';
import { startGallery } from './app/gallery';
import { readParams } from './app/settings';
import { Screen } from './render/screen';

function boot(): void {
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  let screen: Screen;
  try {
    screen = new Screen(canvas);
  } catch (error) {
    console.warn('Mall Action could not start WebGL:', error);
    canvas.style.display = 'none';
    document.getElementById('fail')!.style.display = 'block';
    return;
  }
  const resize = (): void => screen.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  window.addEventListener('resize', resize);
  // Moving to a screen with another pixel density does not fire resize everywhere.
  const watchDensity = (): void => {
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change', () => {
      resize();
      watchDensity();
    }, { once: true });
  };
  watchDensity();

  const params = readParams(window.location.search, Date.now());
  canvas.focus();
  if (params.gallery) {
    startGallery(screen);
    return;
  }
  const app = new App(screen, params);
  if (params.debug) exposeDebug(app);
  app.start();
}

boot();
