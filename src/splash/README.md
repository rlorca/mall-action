# FLICKERSOFT splash

The studio splash used at the start of every FLICKERSOFT game. It has no
dependencies on the rest of this repository: copy the folder into a new game.

The word FLICKERSOFT flickers in rainbow letters (alternate frames, neighbours
out of phase) for about a second, settles with an underline and a jingle, shows
"PRESENTS", and finishes after about three seconds.

## Use

```ts
import { createSplash, stepSplash, drawSplash, playSplashJingle } from './splash';

const splash = createSplash();

// Once per fixed 60 Hz step; pass true when any button was pressed to skip.
for (const signal of stepSplash(splash, anyButtonPressed)) {
  if (signal === 'jingle' && audioContext) playSplashJingle(audioContext, audioContext.destination);
}

// Once per rendered frame.
drawSplash(ctx2d, splash, 256, 240);
if (splash.done) goToTitle();
```

- `splash.ts` - pure timing and the flicker rule (unit testable, no DOM).
- `draw.ts` - draws to anything with `fillStyle` / `fillRect`.
- `jingle.ts` - the jingle as note data plus a tiny Web Audio player.

The jingle can only be heard if the browser has already allowed audio; it is
silently skipped otherwise.
