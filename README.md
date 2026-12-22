# MALL ACTION

**A shopping mall espionage.** Spies have stashed six packages in six stores of a
big 1980s mall. Zip in over the roof, ride the lifts, search the shops, then
reach the parking level and drive away in the wood-panelled station wagon. Then
do it all again, faster.

An 8-bit caper from the fictional studio **FLICKERSOFT**, in the spirit of
*Elevator Action*: a side-scrolling mall with elevator shafts, escalators and
spies stepping out of doors, plus top-down, Zelda-style store interiors.

### ▶ [Play in your browser](https://rlorca.github.io/mall-action/sonnet-5.6/)

Desktop browser with WebGL. Keyboard or gamepad. No install.

| | |
|---|---|
| ![Title screen](docs/screenshots/title.jpg) | ![The mall](docs/screenshots/mall.jpg) |
| ![Riding an elevator](docs/screenshots/elevator.jpg) | ![The arrival selfie](docs/screenshots/selfie.jpg) |
| ![Inside KGB Toys](docs/screenshots/store.jpg) | ![The GameStonk cave](docs/screenshots/gamestonk.jpg) |

## Features

- **A three-screen mall on six floors**: roof, four shopping floors and parking.
  Two lifts you drive, one that drives itself, two escalators, and shafts you can
  fall down, ride on top of, or use to flatten spies.
- **13 storefronts** whose window displays tell you what they sell, and **10
  hand-designed store rooms** in 9 themes, each with its own tune.
- **Spies, security bots, a janitor's wet floor, power-walking retirees, a mall
  cop on a Segway**, falling lamps and rolling disco balls.
- **Power-ups** from Rapid Fire to the Cinnabomb.
- **Jokes**: SPYGRAM selfies, mall PA announcements, spy last words, THE DAILY
  MALL front page, and a Konami code.
- **Everything generated from code**: every sprite, tile, glyph, song and sound
  effect. No art or audio files.
- A CRT monitor effect (on by default) and NES-style two-pulse, triangle and
  noise audio.

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | Arrows, WASD | D-pad, left stick |
| Shoot | Z, J | A |
| Jump (mall) / search (store) | X, K, Space | B |
| Map | Shift, Tab | Select |
| Pause / confirm | Enter | Start |
| CRT on/off | C | |
| Mute | M | |

Letter keys go by the letter printed on them, so QWERTZ and AZERTY work.

**Up or Down** also enters shops, boards lifts and escalators, reads directory
kiosks, hides in the photo booth and starts the getaway car.

## Tips

- **Red blinking doors hold a package.** Blue doors are power-up shops.
- Spies aim before they fire. **Duck** high shots and **jump** low ones.
- A moving jump is a **jump-kick** and takes out any spy you hit.
- Stand still by an empty shaft for half a second and the lift is called.
- A lift coming down on a spy waiting at a shaft is worth triple points. So is a
  lamp.
- In a store, walk up to a fixture and **tap X once**. The search runs by itself.
- Kiosks point to the nearest package. The radar power-up marks them all.
- You have three lives, an extra one at 20,000 points and three continues.

## Run, test and build

Needs Node 22.12 or newer.

```sh
npm install
npm run dev        # development server
npm test           # unit, rule and autopilot playthrough tests
npm run build      # type-check, then static build in dist/
npm run preview    # serve the build
npm run playtest   # after a build: full browser playtest (needs Google Chrome)
```

The build uses relative URLs, so `dist/` can be served from any sub-path. CI
(`.github/workflows/pages.yml`) tests, builds and publishes on every push; a
failing test blocks the deploy.

### Debug URL options

| Option | Effect |
|---|---|
| `?seed=N` | Fix the random seed. The same seed and inputs replay exactly. |
| `?debug=1` | Skip the splash and expose `window.__mall`: `game`, `step(frames, buttons)`, `freeze(on)`. |
| `?gallery=1` | Show every sprite, animated (Up/Down scrolls). |

```js
__mall.freeze(true);                // stop real time
__mall.step(60, ['right', 'b']);    // 60 frames holding Right and B
__mall.game.level.player;           // inspect or change anything
```

## Project layout

```
src/
  core/     fixed-step loop, input mapping, seeded RNG, Konami code
  game/     the rules (no browser needed): mall/, store/, scenes, scoring, copy.ts
  art/      palette, fonts, sprites and tiles, all as code
  render/   draws the game state: mall, stores, HUD, screens, CRT shader
  audio/    songs and sound effects as data, plus the Web Audio engine
  splash/   the reusable FLICKERSOFT splash (has its own README)
tests/      rules, art and copy tests, and an autopilot that plays the game
scripts/    the browser playtest
```

## Adding jokes

Every line of text is in [`src/game/copy.ts`](src/game/copy.ts): SPYGRAM posts,
store greetings, last words, PA announcements, headlines and the rest.
`npm test` checks that each line fits where it is shown (speech bubbles 28
characters, captions and comments 21, headlines 26).

## Benchmark notes

This branch is one entry in a one-shot comparison: the same brief
(`one-shot-prompt.md` on `main`) given to different models.

| | |
|---|---|
| Model | Claude Sonnet 5.6 (`claude-sonnet-5-6`) |
| Date | 2026-12-22 |
| Harness | Claude Code 2.1.355, auto permission mode |
| Effort | xhigh |
| Wall-clock time | About 45 minutes to the first published build |
| Interventions | None after the opening message |

The opening message was: *"implement @one-shot-prompt.md - don't look at other
files or any other branches in the repo. at the end, update the pages to include
your implementation"*. The work was done by one agent, with no subagents, from an
empty orphan worktree. No other implementation was read. The harness had loaded
`main`'s `AGENTS.md` (repository layout and publishing steps) into context.

## Disclaimer

A FLICKERSOFT fan homage. Not affiliated with, or endorsed by, Taito or any
parodied brand. All shop names are puns; no real logos or trade dress are used.
All music is original.
