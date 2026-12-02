# MALL ACTION (isometric)

**An 8-bit isometric spy caper in an 80s shopping mall.** A spiritual successor to Taito's *Elevator Action*,
"published" by the fictional studio **FLICKERSOFT** — rendered as an isometric diorama in the spirit of
*Syndicate* and *Police Quest: SWAT 2*, but with NES-grade pixel art, a fixed NES palette and chiptune music.

Spies have hidden **6 packages** in 6 stores. Zip-line onto the roof, ride the elevators and escalators down
through the atrium, shoot (or jump-kick) the spies coming out of the doors, raid the stores for the packages,
then reach the parking level and drive off in the wood-panelled station wagon. Then do it again, harder.

**Play in your browser:** https://rlorca.github.io/mall-action/iso-opus-5.5/

| | |
|---|---|
| ![Title](docs/screenshots/title.png) | ![Riding elevator A](docs/screenshots/elevator.png) |
| ![KGB Toys: package found](docs/screenshots/store.png) | ![Mall directory](docs/screenshots/map.png) |
| ![SPYGRAM selfie](docs/screenshots/spygram.png) | ![THE DAILY MALL](docs/screenshots/daily-mall.png) |

## Features

- **The mall** is a 768 px wide, 6-floor cross-section (R, 4F, 3F, 2F, 1F, P) played like *Elevator Action*,
  drawn as an isometric atrium: each floor is a balcony walkway in front of its storefronts, with glass
  elevator shafts punching through the slabs and escalators crossing the atrium.
- **3 elevator shafts** (A and B driven by you, C automatic), grates and pits, crushing, roof riding, calling
  cars, floor announcements, an elevator-muzak arrangement of the theme and a motor hum.
- **13 parody storefronts** whose window displays show what they sell (stacked static TVs, a lava lamp, a
  boombox, teddy bears in fur hats...), with role-coloured doors: blinking red (package inside), blue
  (power-up shop), shutters (closed).
- **Stores switch to an isometric room** (SWAT 2 style cutaway) with 9 themes, forgiving one-tap searching,
  spy guards and 3-hit security bots, Forever 12 fitting rooms, KGB Toys wind-up toys, the Sam Baddy
  listening booth and the GameStonk "It's dangerous to go alone" cave.
- Hanging lamps you can shoot down, **disco balls that roll**, a janitor and his wet floor, power-walking
  retirees, a mall cop on a Segway, kiosks, a photo booth, fountains full of coins, an alarm, PA jokes.
- 9 power-ups including the **Cinnabomb**, **Orange Juli-Ooze** and **Soft Pretzel**.
- FLICKERSOFT splash with authentic sprite-flicker, SPYGRAM posts, THE DAILY MALL, continues, game over
  with closing shutters, a Konami-code **Black Friday Mode**, and 15 original chiptune tracks + 4 jingles
  + 31 sound effects synthesised on two pulse waves, a triangle and noise.
- Optional CRT effect (scanlines, curvature, vignette, noise), on by default.

Everything — sprites, tiles, fonts, music, sound — is generated from source code. No asset files.

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | Arrows, WASD | D-pad, left stick |
| A: shoot | Z, J | A (button 0) |
| B: jump (mall), search (store) | X, K, Space | B (button 1) |
| Select: map | Shift, Tab | Select (button 8) |
| Start: pause, confirm | Enter | Start (button 9) |
| CRT on/off | C | |
| Mute | M | |

In the mall, **Up/Down** enter a store at its door, drive an elevator you're standing in, board an escalator
(Up at the bottom landing, Down at the top), use a kiosk, the photo booth or the getaway car. **Left/Right**
step out of an elevator. In stores, Up moves "north" (screen up-right), as in classic isometric games.

Letter keys follow the printed letter, so QWERTZ and AZERTY layouts work.

## Tips

- The roof only connects to shafts **A** (down to 2F) and **C** (down to 1F). Only shaft **B** reaches the parking level.
- Stand still in an empty shaft opening (or press Up/Down beside it) to call the car. A car you called
  picks you up; any other car coming down onto a grate crushes whoever stands on it — spies included (300 pts).
- Jumping while moving is a jump-kick. Land it on the janitor's wet floor and you keep kicking as you slide.
- Duck (Down) under chest-high shots. Spies always hold their aim for half a second before firing.
- Shooting near the mall cop is a bad idea. Shooting a mall walker is worse for your score.
- The kiosk points at the nearest package store. The Radar power-up marks package fixtures with "!".

## Run, test, build

```bash
npm ci
npm run dev        # dev server (http://localhost:5173)
npm test           # vitest: all game rules, art, copy, audio data
npm run build      # type-check + static build into dist/ (works from any sub-path)
npm run preview    # serve dist/
```

URL options:

- `?seed=N` fixes the random seed (same seed, same game).
- `?debug=1` skips the splash and exposes `window.mallDebug`: `mallDebug.game` (the full game state) and
  `mallDebug.step(n, ['Right', 'A'])` which steps the game `n` frames with those buttons held.
- `?gallery=1` shows every sprite (animated) and tile. Scroll with the wheel or arrows.

CI (`.github/workflows/pages.yml`): every push to the `iso-opus-5-5` branch runs `npm test` and `npm run build`, then publishes `dist/` to
GitHub Pages under `/iso-opus-5.5/`. Failing tests block the deploy.

## Project layout

```
src/
  core/      palette, seeded RNG, fixed 60 Hz loop, virtual NES pad (pure)
  art/       pixel-art pipeline, sprite contract, characters, props/displays, tiles, fonts (pure data)
  game/      ALL game rules (pure, testable): layout, mall, room (stores), rules, setup, game state machine, copy
  splash/    the reusable FLICKERSOFT splash module (see src/splash/README.md)
  audio/     NES-style synth: MML song data, SFX data, sequencer, Web Audio engine
  render/    three.js isometric renderer: mall diorama, store rooms, 2D overlay (HUD/text), CRT pass
  main.ts    browser shell: input, loop, audio, debug hooks
  gallery.ts ?gallery=1
tests/       vitest suites (rules, art, copy, audio)
scripts/     contact-sheet.ts: render every sprite/tile to a PNG for review
```

## Where to add jokes

Every line of copy lives in [`src/game/copy.ts`](src/game/copy.ts): SPYGRAM posts, store first-visit lines,
last words, elevator lines, PA announcements, newspaper headlines, joke items and UI text.
`tests/copy.test.ts` checks every line fits on screen (bubbles <= 28 chars, captions/comments <= 21,
headline lines <= 26) and that the pixel font can draw it.

## Benchmark notes

- **Model:** Claude Opus 5.5 (`claude-opus-5-5`) in Claude Code (reasoning effort not recorded).
- **Date:** 2026-12-02.
- **Brief:** [`one-shot-prompt.md`](one-shot-prompt.md) plus one instruction from the user: build it as an
  **isometric** game similar to *Syndicate* and *Police Quest: SWAT 2*, considering three.js. This makes it a
  variant of the benchmark, not directly comparable with the plain 2D entries.
- **How:** the main agent wrote the rules, renderer, tests and docs; four parallel sub-agents drew the
  character sprites, the props/window displays, the tiles, and built the audio engine + songs from written
  contracts. Played and screenshotted in headless Chrome (CRT on) with real key presses.
- **Interpretations:** the mall keeps the *Elevator Action* lane rules (x along the corridor, floors in y) and
  the isometric depth is presentation; floors are drawn 60 px apart (1.25x) so the storefronts are visible
  under the balcony above. Store rooms use full 4-way movement on an isometric grid. The automatic car C can
  be driven by whoever stands inside it (it never leaves on its own while occupied).
- **Interventions:** none.

*A FLICKERSOFT fan homage. Not affiliated with Taito or any parodied brand. All names are parodies.*
