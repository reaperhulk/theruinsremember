# The Ruins Remember — Clicker

A cookie-clicker-style incremental. One currency (salvage), dug by hand and
produced by stackable buildings across ten eras; glimmers (internally `echo`) are the
golden-cookie moments; letting the cycle turn is prestige.

## Project Structure
- `src/game/` — Pure game logic and data. No browser dependencies.
  - `data.js` — buildings, upgrades, glimmers, memory lessons, achievements
  - `engine.js` — `tick`, `click`, purchases, glimmers, offline time, the cycle
  - `save.js` — validated saves, backup, export/import, original-game welcome
  - `relics.js` — the thirty relics freed by hand-digging, and their tuning
  - `vows.js` — optional cycles lived under a rule, each kept once for a permanent reward
  - `roads.js` — crossroads: from the second cycle on, one question per era (each era has two, turn and turn about) with two answers, each a gain and a cost, for that cycle only
  - `tunes.js` — the tune each era's four standing stones play, learned once by playing it back (`learnSong`)
  - `craft.js` — what each building's improvements are called, with a line about each
  - `lore.js` — chapters and ruins-ticker text for every era
- `src/ui/` — React components, the canvas era scenes (`scenes/`), music and sound.
  - `iconArt.js`, `relicArt.js`, `vowArt.js` — SVG drawings on a 32×32 grid, tinted by era. Classes name tones, not colors.
  - `scenes/` — one scene per era: `back` and `front` layers painted once (repainted when building counts change) and
    `live` parts drawn every frame. `kit.js` has the shared brushes and the ring of ruins every era keeps. Draw static
    detail in a layer, never in `live`. Later cycles wash the layers in another light (`LIGHTS`). `moods.js` paints glimmer effects over any scene,
    `sights.js` sends a rare passer-by behind the ruins (pointing at one notices it, `noticeSight`), and from the second cycle a stranger one from `strangers.js`, and `remnants.js` leaves the last cycle's buildings half buried.
    `crew.js` stands a few people around the ring, dressed for the era, who swing, look up and cheer with the player, and porters who carry off what is dug,
    and the visitor, who comes by every few minutes and gives advice (`getAdvice`) when pointed at.
    Pointing at any of the others puts what they say (`VOICES`, `MORE_VOICES` when asked again, and `LATER_VOICES` after the first cycle) in the ticker.
    `stones.js` lights and times the four standing stones (`COLUMNS` in `kit.js`; every era must draw them).
    `animals.js` is the dog, on its rounds in front of the ring, and the cat asleep in it. Both can be petted (`petAnimal`, `PET_LINES`), and on some rounds the dog has found something (`FINDS`, `FIND_LINES`).
    `roadside.js` stands what came of the crossroads at the edges of the scene.
    `vowed.js` changes the place to suit the vow being lived under.
    `weather.js` gives each place a minute of weather about every five, which `ambience.js` can be heard following.
    `midwinter.js` hangs lamps in every scene from December 18 to January 3 (the music has bells then, `withBells`), with fireworks on December 31 and January 1, paper crowns on the crew on December 25 and 26, and leaves a parcel by the ring once a year (`openParcel`), whose box the cat then moves into (`drawBox`).
    `seasons.js` has the other three festivals (March 17–26, June 17–26, October 25 to November 2), which only change the look and the ticker.
  - `StoryArt.jsx` — the pictures at the head of the three big story moments, coming back, and crossroads; `Lessons.jsx` — the constellation
  - `postcard.js` — the scene as a picture to download, from the journal
  - `relicDig.js` — the crusted relic drawn over every scene, and the one the player has stood by the ring (`showRelic`); the crust is made of something different in each era (`GRAIN`)
  - `effects.js` — synthesized effects, pitched to the key of the current era's music
  - `pacer.js` — paints the scene softer on slow devices, and sharper again when it can
  - `translated.js` — keeps React and a browser that is translating the page out of each other's way
  - `relicSounds.js` — what each relic sounds like when picked up from its shelf
  - `ambience.js` — each era's place sounds, and `sightSounds.js` what passes by; `score.js` + `MusicPlayer.js` — the soundtrack, which thickens with `activity`
    and retells its theme on every 32-bar pass, on another instrument each cycle. Every pitched note stays in the chord under it (a unit test checks this).
  - `twoThumbs.js` — gives a tap its click while another finger is down (browsers don't), so one thumb can dig and the other buy
  - `useBack.js` — Android's Back closes what is open instead of leaving the game
  - `uncover.js` — scrolls a question into view on phones when it opens below the fold
  - `settings.js`, `useShortcuts.js` — device settings and keyboard shortcuts (listed in Options)
- `public/sw.js` — offline play: the page from the network first, its hashed files from the cache. Production builds only.
- `scripts/pacing.mjs` + `scripts/sim/` — persona simulator, pacing contract, before/after impact.
- `scripts/browser-smoke.mjs` — real-input browser test on desktop, tablet and phone.

## Design rules
- The player is the engine at the start: nothing is bought or dug automatically.
  Buildings are the automation, and players buy them.
- Buildings cost `COST_SCALE` (1.15×) more per purchase. Newer buildings pay back
  more slowly than older ones (a unit test checks this).
- Clicking stays relevant through click-share upgrades (1% of production per click each).
- Nothing can be lost to absence. Offline time only produces (at the offline
  efficiency), never shows glimmers, and never turns the cycle.
- Keep the engine pure and deterministic: every function takes an `rng` where randomness matters.

## Checking changes

Run what matches what you changed. `npm run test:quality` (lint, unit tests,
pacing contract, build, asset budget) runs in CI on every push, plus the browser smoke test.

| Change | Required |
| --- | --- |
| Economy, balance, pacing, glimmers, offline, the cycle (`src/game/data.js`, `src/game/engine.js`) | `npm run test:quality`, and a before/after persona comparison in the commit message |
| Other engine or save changes | `npm run test:unit` |
| UI | `npm run lint`, `npm run build`, and `npm run test:browser` with the dev server running |
| Docs, tests, scripts only | Nothing extra |

Before/after persona comparison (identical seeds and attention schedules):

```bash
node scripts/pacing.mjs --capture /tmp/pacing-before.json   # before the change
node scripts/pacing.mjs --baseline /tmp/pacing-before.json  # after the change
```

Report the milestone time, active attention, manual actions, sessions and
outcome for each persona, and explain any regression. Change the pacing contract
in `scripts/pacing.mjs` only on purpose, and say why in the commit.

## Dev Commands
- `npm run dev` — Vite dev server (http://localhost:5173)
- `npm run test` / `npm run test:unit` — Vitest (watch / once)
- `npm run test:pacing` — eight personas × two seeds against the pacing contract
- `node scripts/pacing.mjs --persona check_in --horizon 720` — long-horizon run (hours)
- `node scripts/growth-trace.mjs engaged` — production, multipliers and memories every 30 minutes of one run
- `npm run test:browser` — browser smoke test (needs the dev server; `PUPPETEER_EXECUTABLE_PATH` to use another Chrome)
- `npm run build` — production build to `dist/`

## Personas (`scripts/sim/personas.js`)
`newcomer`, `engaged`, `optimizer`, `background`, `check_in`, `offline_returner`,
`completionist`, `minimalist`. Each has a click rate, a decision interval, a
glimmer-catch chance, and a session pattern (tab open or closed while away). The
simulated player acts only during its attention windows and uses only the
public engine API.

## Browser access
`window.__game` exposes `getState()`, `setState(fn)`, `fastForward(seconds)`,
`setSpeed(n)` and `getSpeed()` for manual testing in DevTools.
