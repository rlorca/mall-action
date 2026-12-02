# FLICKERSOFT splash

A reusable studio splash for FLICKERSOFT games. It has no dependencies on the rest of the game.

- `splashInfo(frame)` is a pure timing function: which letters of `FLICKERSOFT` are visible,
  the underline sweep, whether `PRESENTS` shows, the single `jingle` frame and `done`.
- `drawSplash(ctx, frame, w, h)` draws a frame on any 2D canvas context (turn image smoothing off).

Behaviour: black screen; the rainbow letters flicker on **alternate frames** with neighbouring letters
out of phase (like an NES scene with too many sprites on one scanline) for about a second; then they
settle solid, an underline sweeps in and the host plays its jingle (`info.jingle`); `PRESENTS` follows;
`done` after about 3 s. Any button should skip it — that is up to the host.

```ts
import { splashInfo, drawSplash } from './splash/flickersoft';
let f = 0;
function tick() {
  f++;
  const info = splashInfo(f);
  if (info.jingle) playMyJingle();
  drawSplash(ctx, f);
  if (info.done || anyButtonPressed()) goToTitle();
}
```

Timings live in `SPLASH_TIMING`; colours in `SPLASH_COLORS`. Tests: `tests/splash.test.ts`.
