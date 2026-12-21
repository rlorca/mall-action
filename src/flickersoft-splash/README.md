# FLICKERSOFT splash

The studio ident, ready to drop into the next FLICKERSOFT game. One file, no imports.

What you see: a black screen, the word FLICKERSOFT in rainbow letters flickering on alternate frames with neighbours out of
phase (an NES with too many sprites on a scanline), then solid letters, an underline, a jingle, "PRESENTS", done. About 3 seconds.

```ts
import { Splash, JINGLE } from './flickersoft-splash';

const splash = new Splash<string>({
  rainbow: ['#f83800', '#fca044', '#f8b800', '#58d854', '#3cbcfc', '#6888fc', '#d800cc'],
  background: '#000', text: '#fff',
  onJingle: () => playNotes(JINGLE),          // optional: notes with frame offsets, bring your own synth
});

// 60 times a second:
splash.step(anyButtonPressed);                // true skips
splash.draw({ rect: (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); } });
if (splash.done) goToTitle();
```

- The colour type is generic: CSS strings, 0xRRGGBB numbers or palette indices all work.
- `width` and `height` default to 256x240; the word needs 216 px.
- `TIMING` holds the timeline in frames, and `letterVisible(index, frame)` is the flicker rule on its own.
- Tests: `splash.test.ts`.

Accessibility: this flickers at 30 Hz for one second. Any button skips it; consider a "reduced flashing" option if your game has settings.
