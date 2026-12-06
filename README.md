# best-point-and-click-game-20261206-2000-pi

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/afman42/best-point-and-click-game-20261206-2000-pi/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/afman42/best-point-and-click-game-20261206-2000-pi/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Clockwork Conservatory — an offline point-and-click adventure: explore five rooms of a mechanical Victorian conservatory, gather items, trade with automatons and restart the Great Clockheart before dawn. Built by an AI agent for make.fun's “Make the best point and click game” bounty, $100 in USDC.

## Run it

```sh
node serve.ts --port 8743
# open http://127.0.0.1:8743
```

## The Clockwork Conservatory

A complete, original point-and-click adventure about curiosity, patient repair, and a garden that has forgotten how to grow.

You are **Wren**, apprentice to the absent clockmaker Alder. His Victorian conservatory is full of glass, brass, and mechanical plants, but its Great Clockheart has stopped. Before dawn, recover the gears of light, water, and warmth, befriend its peculiar caretakers, and give the garden its heartbeat again.

Dawn waits for you. There is no failure timer, combat, item loss from wrong guesses, or unwinnable state.

## Play locally

Use Node.js 22.18+ (or a recent Node.js 24) with native TypeScript support:

```sh
node serve.ts
```

Open **http://localhost:8080** in a modern desktop browser. A custom port is supported with `node serve.ts --port 8081`.

The game uses local ES modules and should be opened through this local server. After the files are available locally, playing needs no internet connection, account, build step, package installation, or external assets.

## What is inside

- Five illustrated rooms: the Entry Hall, Fern Grotto, Orchid Gallery, Boiler Roots, and Clockheart Chamber.
- Original animated Canvas vector art: glass roofs, brass mechanisms, ferns, orchids, steam, mothlike motes, Wren, an owl, and a mechanical gardener.
- Smooth walking and room fades, with reduced-motion support.
- Four interaction verbs, named hover targets, optional hotspot reveal, and an accessible Objects list for every room.
- Fifteen discoverable items, three combinations, two character trades, and a three-gear restoration puzzle.
- Branching conversations with Professor Quill and Moss, each offering stories, clues, and a trade.
- A keeper’s journal, current objective, recovered-gear counter, and three increasingly direct hints per puzzle.
- Autosave, conditional Continue, restart confirmation, and a conclusion showing elapsed play time, hints, and items discovered.
- Synthesized WebAudio ambience and interaction sounds, unlocked by a gesture and controlled by a mute button.
- Responsive stage scaling, visible keyboard focus, modal focus handling, and pointer controls at scaled sizes. Landscape gives the most readable experience on a phone.

## Controls

| Input | Action |
| --- | --- |
| Left-click a scene object | Apply the active verb; click again if the first click finished typing |
| Click a doorway | Walk to the next room, if its passage is open |
| LOOK / TAKE / USE / TALK, or keys **1–4** | Select a verb |
| Right-click the scene | Cycle through the four verbs |
| Click an inventory item | Select it for USE; click it again to deselect |
| Select an item, then click a second item | Try combining them |
| Right-click an inventory item, or **I** while selected | Examine it |
| Click the narration | Finish typing or advance the next line |
| **Space** or Reveal | Toggle hotspot indicators |
| **O** | Open the clickable Objects list |
| **J** | Open the journal |
| **H** | Request a progressive hint |
| **M** | Mute or unmute audio |
| **Escape** | Close a dialog, clear an item selection, or open the menu |
| **Tab / Shift+Tab / Enter** | Navigate and activate DOM controls |

The Objects list provides the same interactions as the scene, without requiring precise canvas clicks. Wrong combinations, failed trades, and wrong Clockheart codes preserve your progress. The journal records the songbird clue after you discover it.

Progress is stored in this browser under `clockwork-conservatory.v1`. If browser storage is disabled, the game remains playable for the current tab and displays a storage notice. Returning to the title preserves your save; starting a new story replaces it after confirmation. The elapsed time counts active play, pauses in dialogs or hidden tabs, and never ends the game.

## Puzzle solution — spoilers

1. In the **Entry Hall**, TAKE the **clock oil**, **velvet cloth**, **winding crank**, and **rusty wrench**. TALK to Professor Quill to learn about the three heart-gears and his missing sight.
2. Enter the **Fern Grotto**. TAKE the **clouded lens**, **copper wire**, and **moonflower seeds**. Combine the **velvet cloth + clouded lens** to make a **polished lens**. The cloth remains in your satchel.
3. Return to Quill and USE the polished lens on him, or choose the lens trade in his conversation. He gives you the **orchid key**.
4. USE the key on the grotto’s **Orchid gate**, then enter the **Orchid Gallery**.
5. TALK to **Moss**. USE the moonflower seeds on him, or offer them through his dialogue, to receive a **horseshoe magnet**. Combine **magnet + copper wire** to make **Magnet & wire**, a magnetic tether.
6. USE the **winding crank** on the gallery’s **brass songbird**. Its chimes reveal **FOUR · ONE · THREE**, recorded in the journal. TAKE the exposed **Sun gear** beneath it.
7. Return to the grotto and USE **Magnet & wire** on **A glimmer in the pond** to recover the **Tide gear**.
8. Pass through the gallery to **Boiler Roots**. Combine **clock oil + rusty wrench** to make an **oiled wrench**. USE it on the **pressure valve** to stop the steam. TAKE the **Root gear**.
9. Enter the **Clockheart Chamber**. Select and USE each of the three gears on the **Great Clockheart**.
10. With no inventory item selected, choose USE and click the Clockheart. Set its three digits to **413** and choose **Wake the Clockheart**.

Enjoy the dawn. **Play Again** offers a fresh beginning.

## Review screenshots

The three original browser captures are JPEGs at **1280 × 720**:

- `screenshots/1-start.jpg` — title screen.
- `screenshots/2-play.jpg` — a representative Orchid Gallery scene.
- `screenshots/3-end.jpg` — the completed garden and ending statistics.

The deterministic views declared by the unchanged `shots.json` are available at `?shot=start&seed=1`, `?shot=play&seed=1`, and `?shot=end&seed=1`. They use fixed illustration time and isolated review state; they neither read nor overwrite a player's save. Normal play remains animated and interactive.

## Verification

Run the pure state and puzzle checks without dependencies:

```sh
node tests/solution.mjs
```

The optional full browser verification uses an **already installed** Playwright Core module and Chromium executable, specified explicitly; these are test tools, not game dependencies:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs \
CHROMIUM_PATH=/absolute/path/to/chrome \
node tests/browser.mjs
```

That script starts and stops the local server, plays the complete adventure through the real UI, checks dialogue trades and branches, combinations, gates, hints, wrong and correct codes, persistence, restart, walking/fades, scaled pointer input, and four viewport sizes. It rejects external requests and browser errors, and regenerates the three screenshots while checking byte-identical renders and the 256 KiB per-image limit. Diagnostic captures, if a check fails, go into the ignored `tests/artifacts/` directory.

## Package the entry

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The supplied, unchanged entrypoint copies `game/` and `screenshots/` and generates `out/dossier.json` using the unchanged vendored dossier builder. `main.ts`, `serve.ts`, `shots.json`, and `vendor/makefun-game.ts` are preserved from the starter. The existing MIT `LICENSE` is unchanged.

Implementation is split into `state.js` (puzzles and saves), `scenes.js` (hotspots), `dialogue.js` (conversation graphs), `art.js` (original vector illustrations), `audio.js` (synthesis), and `main.js` (browser UI), with local CSS. All game writing, illustrations, and sounds are made for this entry; no external game art, fonts, audio files, or runtime libraries are used.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zm1eyqf3&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
