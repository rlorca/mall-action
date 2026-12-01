# FLICKERSOFT splash

The studio splash shown before a FLICKERSOFT game: the name appears in rainbow
letters that flicker on alternate frames (neighbours out of phase, like an NES
scene with too many sprites on a scanline), settles solid with an underline and
a jingle, adds "PRESENTS", and ends after about three seconds. Any button skips.

The folder has **no dependencies** on any game. Copy it as it is.

## Use

```ts
import { createSplash, playSplashJingle } from './splash';

const splash = createSplash(); // or createSplash({ name: 'FLICKERSOFT', presents: 'PRESENTS' })

// Once per 60 Hz simulation frame:
for (const event of splash.update(anyButtonWasPressed)) {
  if (event === 'jingle' && audioContext) playSplashJingle(audioContext, audioContext.destination);
}

// Whenever you render (any 2D canvas, any size):
splash.draw(ctx, width, height);

if (splash.done) showTitleScreen();
```

## Parts

| File | Contents |
|---|---|
| `index.ts` | Timing (`SPLASH_TIMING`), flicker rule (`letterVisible`), drawing, jingle |
| `glyphs.ts` | The 5 x 7 pixel alphabet (A-Z and space) |

Timings are in 60 Hz frames, so the splash is deterministic and testable
without a browser. Audio is optional: skip the jingle if Web Audio is not
available.
