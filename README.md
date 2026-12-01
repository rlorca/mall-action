# MALL ACTION

**A spy caper in a 3D 80s shopping mall**, by the fictional studio **FLICKERSOFT**. A spiritual successor to *Elevator
Action*: ride the lifts down a cutaway mall, trade shots with men in black, search ten stores for six hidden packages,
then drive away in the wood-panelled getaway wagon. Built with Three.js; every model, glyph, song and sound is generated
from source.

**[▶ Play in your browser](https://rlorca.github.io/mall-action/3d-sonnet-5.5-xhigh/)**

| | |
|---|---|
| ![Title screen](screenshots/title.jpg) | ![Zip-line arrival and SPYGRAM selfie](screenshots/arrival.jpg) |
| ![A spy aiming beside a storefront](screenshots/shootout.jpg) | ![Riding a lift between floors](screenshots/elevator.jpg) |
| ![Forever 12 from above](screenshots/forever12.jpg) | ![Searching behind a tall toy shelf](screenshots/search.jpg) |
| ![It's dangerous to go alone](screenshots/clerk.jpg) | ![Coins from a fountain](screenshots/fountain.jpg) |
| ![Mall directory](screenshots/directory.jpg) | ![The Daily Mall](screenshots/newspaper.jpg) |
| ![Detained by the mall cop](screenshots/detained.jpg) | ![The model gallery](screenshots/gallery.jpg) |

## The mission

Six spies have hidden six packages in six stores (the ones with **blinking red doors**). Find them all, ride shaft B down
to the parking level and leave in the station wagon. The next loop is faster, busier and more trigger-happy.

## Features

- **A playable 3D cutaway mall**: six floors, 13 storefronts whose animated window displays show what they sell, three
  lifts (two driven by you, one automatic), two escalators, and a zip-line arrival.
- **Ten store interiors** with raised-camera, four-way, Zelda-style play: nine visual themes, searchable furniture with
  rummaged looks, spy guards and security bots.
- **Elevator Action physics**: grates, open pits, riding the roof, crushing (and being crushed), calling a car, lamps and
  rolling disco balls to drop on people.
- **Mall life**: a mopping janitor, power-walking retirees, a mall cop on a Segway, kiosks, a photo booth, fountains,
  PA announcements and an alarm.
- **Nine power-ups**, including the Cinnabomb, Orange Juli-Ooze and Soft Pretzel.
- **Jokes**: SPYGRAM selfies, THE DAILY MALL, first-visit guard chatter, spy last words, fitting-room surprises,
  KGB wind-up toys, a listening booth, and an old clerk at GameStonk.
- **NES-style audio**: two pulse voices, a triangle and noise; original music for the title, mall, alarm, lift and every
  store.
- An optional **CRT monitor effect** (on by default), keyboard and gamepad, Konami-code **Black Friday Mode**.

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | Arrows, WASD | D-pad, left stick |
| A: shoot | Z, J | A |
| B: jump (mall), search (store) | X, K, Space | B |
| Map | Shift, Tab | Select |
| Pause, confirm | Enter | Start |
| CRT on/off | C | |
| Mute | M | |

Letters are matched by what is printed on the key, so QWERTZ and AZERTY work; other keys and unmapped letters are matched
by position.

**In the mall**, Up or Down enters a store at its door, boards an escalator (Up at the bottom, Down at the top), uses a
kiosk, the photo booth or the getaway car, and summons a lift when you stand in or beside an empty shaft. Hold Down to
duck. Jumping while moving is a jump-kick.

**In a lift**, hold Up or Down to drive (let go and it glides to the next floor). Step out with Left or Right once it has
stopped. The automatic car (C) never leaves by itself while someone is inside: tap Up or Down to send it a floor.

## Tips

- Lift A is waiting on the roof. Only lift B reaches the parking level.
- Stand still beside an empty shaft for half a second and the car comes to you.
- Spies raise their gun half a second before firing. Arm up: duck. Down on one knee: jump.
- A standing shot drops a lamp (or a disco ball) on whoever is underneath.
- Searching needs one tap. Touching a fixture from the front or the side is enough.
- Shoot a toy shelf in KGB Toys: the wind-up toys stun guards and set off traps.
- Do not fire in front of the mall cop.
- A jump-kick that lands on a wet floor keeps kicking all the way across.
- The photo booth hides you while spies stroll past.
- On the title screen, an old code still works: ↑↑↓↓←→←→ B A.

## Run, test and build

Needs Node 22.12 or newer.

```bash
npm ci
npm run dev          # development server
npm test             # rules, models, layout, copy and playthrough tests
npm run build        # type check, then a static build in dist/
npm run preview      # serve the build

# real-time browser playtest of the production build (Chromium via Playwright)
npx playwright install chromium
npm run build && npm run playtest      # screenshots land in playtest-output/
```

`dist/` is plain static files with relative URLs, so it works from any sub-path. It needs to be served over HTTP.

## Debug URL options

| Option | Effect |
|---|---|
| `?seed=N` | Fix the random seed: the same seed and inputs replay the same game |
| `?debug=1` | Skip the studio splash and expose `window.__mall` |
| `?gallery=1` | Model viewer: characters and poses, fixtures closed and rummaged, storefronts, props |

`window.__mall` holds `game` (every rule's state) and `step(frames, heldButtons)`, for example
`__mall.step(60, ['right'])`. It also has `realtime(false)`, `start()`, `skipArrival()`, `teleport(floor, x)`,
`enterStore(id)`, `give(powerup)`, `collectPackages(n)` and more (see `src/app/debug.ts`).

In the gallery: arrows turn the models, Z/X change page, Shift stops the spin, drag to orbit, wheel to zoom.

## Project layout

```
src/
  core/     fixed-step loop, seeded RNG, virtual pad, key mapping, constants
  data/     all copy, the mall layout, store room templates, power-ups
  rules/    the whole game as pure logic (no browser, no renderer)
  render/   Three.js models and views, particles, CRT pass
  ui/       pixel font, HUD, bubbles, menus and cards on a 2D canvas
  audio/    Web Audio synth, songs and effects
  app/      browser shell: input, loop, settings, debug hooks, gallery
  splash/   the reusable FLICKERSOFT splash (has its own README)
tests/      Vitest suites, including an automated player
tools/      sub-path static server, screenshot helper, browser playtest and soak test
```

## Where to add jokes

Every line of text is in [`src/data/copy.ts`](src/data/copy.ts): headlines, SPYGRAM posts, guard chatter, last words, PA
announcements, banners and menus. Write in capitals and keep to the limits (speech bubbles 28 characters, caption lines
21 and two at most, comments 21, headline lines 26). `npm test` fails if a line would not fit or uses a character the
pixel font cannot draw.

## Publishing

`.github/workflows/pages.yml` runs on every push to `main` or to this implementation's branch: `npm ci`, `npm test`,
`npm run build`, and only if all pass copies `dist/` into `gh-pages/3d-sonnet-5.5-xhigh/`. Pages must be served from the
`gh-pages` branch.

## Known limits

- Browser playtests ran in Chromium only (Apple Silicon, WebGL through Metal). Firefox and Safari are untested.
- Gamepads were tested through a mocked Gamepad API, not on hardware.
- Sound was checked for starting, scheduling and errors by automation; it has not been judged by ear.
- The real-time browser playtest takes shortcuts: it clears the guards before searching its store, removes spies and
  teleports between set pieces, wears a vest for the spy duel, and grants the other five packages by debug hook.
- Collecting all six through the controls is covered by a rules-level test in which the agent cannot be hurt.
- Loop 1 fairness is measured by an automated player with guards present (100/100 first-try packages in RadioShock,
  93/100 in Forever 12). It aims faster and more exactly than a person, and no human has played it yet.

## Benchmark notes

| | |
|---|---|
| Model | Claude Sonnet 5.5 (`claude-sonnet-5-5`) |
| Date | 2026-12-01 |
| Harness | Claude Code 2.1.333 |
| Effort | xhigh |
| Duration | about 1.5 hours of wall-clock time (from 13:25 UTC) |
| Subagents | none |
| Human interventions | none after the one-line request to implement the brief |

Context worth knowing when comparing runs:

- The brief is `one_shot_prompt_3d.md` as committed in `5ba5ba2`, copied unchanged into this branch.
- The session was started in the benchmark repository rather than an empty folder, so the repository's `AGENTS.md` was
  in context and `main`'s README was read. The game was written in an empty orphan worktree.
- The `3d_mall` branch already held another implementation. Its file names showed up while locating the brief; none of
  its files were opened. The only thing read from another entry was the shared publish workflow, as `AGENTS.md` directs.
- The harness sent a few automated reminders to post a progress note.
- The first commit on this branch is the run as delivered. Publishing was requested afterwards; the changes made for it
  are a longer test timeout for CI runners and the README's play link and notes.

## Disclaimer

A FLICKERSOFT fan homage. Not affiliated with Taito or any parodied brand. All names are parodies; all art, text and
music are original and generated by this code.
