# Gobble Dash — Turkey's Great Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Alim-14-code/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Alim-14-code/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

Entry for the make.fun competition
[turkey-run-game-01](https://make.fun/c/turkey-run-game-01):
make the best turkey escape game.

## The game

Thanksgiving is coming, and the farmer is coming faster. You are the turkey.
Run from the farmyard, through the barn, into the kitchen, and out the forest
gate — before you become dinner.

- **Three stages, one run:** the farmyard, the barn, then the kitchen. Each is
  faster and denser than the last; reaching the forest gate at the end of the
  kitchen means you escaped.
- **The farmer chases you.** Stumble and he gains on you; run clean and he
  falls behind. If he catches you, you are Thanksgiving dinner.
- **Dodge everything:** hay bales, fences, rolling pumpkins, gravy puddles —
  and in the kitchen, the hot oven and the swinging carving knife.
- **Grab corn for points**, a golden feather for an extra life, and a gravy
  boat to slow the whole world down for a few seconds.
- **Controls:** ↑ / W and ↓ / S switch lanes, Space jumps, click or Shift
  dashes, Enter starts, pauses and restarts, M mutes. Mouse and keyboard.
- **HUD:** score, distance, lives, stage, and a progress bar to the forest
  gate. Title screen, pause, caught and escaped end screens, and a best score
  that sticks around between runs.
- **Sound:** every gobble, hop and pickup is synthesized with WebAudio — no
  audio files, no network requests, nothing to download.

## How to play

Serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. The game runs entirely offline from its own
files.

## How to hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library.

## Files

- `game/index.html` + `game/style.css` — the page
- `game/src/config.js` — tuning: lanes, stages, speeds, scoring
- `game/src/world.js` — the run: spawning, collisions, the farmer, stages
- `game/src/render.js` — all the art, drawn in code: turkey, farmer, farm, barn, kitchen
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=title|play|kitchen|end`)
- `game/src/main.js` — the loop and the screen state machine
- `screenshots/` — 4 real renders of the game (title, farmyard run, kitchen run, caught)
- `main.ts` — the hand-in program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT

## License

MIT — see `LICENSE`.
