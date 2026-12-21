# Tideglass: Beacon Works

An original, calm nautical logic game: restore eighteen coastal beacons by turning brass-and-glass conduits. Early levels teach the single amber current; later puzzles introduce two independent currents, amber and azure. Keep them separate, light every correctly colored lantern, and seal every unmatched port. Fixed source and lock tiles add constraints. Players can revisit completed beacons to improve their medals.

![Actual game capture](promo/cover-landscape.jpg)

## Run and package

No framework, package install, backend, or external resources other than the official Playgama Bridge v2 stable script. Requires Bash, zip, and Python 3 for the local server.

```sh
./build.sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8765/ in a browser. The Bridge initializes on its mock platform when opened outside a portal. If the SDK is unavailable the game is playable but does not save persistently or request ads. Persistent storage inside the Playgama build is exclusively via Bridge storage. The [ready-built archive](tideglass-1.0.0.zip) (also reproducible using the command above) contains `index.html` and `playgama-bridge-config.json` at root.

## Controls and progress

Click/tap any unlocked tile to turn clockwise. Fixed tiles show a small lock. Tab/Enter and arrow navigation support keyboard users; the same puzzle UI works on touch and mouse. Undo reverses the last rotation, Restart restores the current initial board, and Hint highlights a tile without solving it. The Atlas opens unlocked beacons. Three medals require solving near the intended par with no hints; one medal always rewards a solved board. Sound and pause controls sit in the header.

## Tests and release handoff

```sh
node --test tests/puzzle.test.mjs
./build.sh
# With local server already running, Playwright Python installed, and Chromium:
CHROME=/path/to/chromium python tests/browser.py http://127.0.0.1:8765/
```

- `puzzle.mjs`: deterministic seeded connected-forest generator, rotations, analysis and hint system.
- `game.mjs`: UI, Canvas tile art, keyboard/pointer interactions, progress, audio, platform lifecycle, Bridge saves and ads. The actual game loads only after initialization.
- `style.css`: accessible responsive layouts for small phones, square and large desktop viewports. Tile drawing scales with device pixel ratio (capped at 2).
- `qa/QA.md`: dated results, checklist limitations and next steps.
- `qa/METADATA.md`: draft form/marketing copy; no application created or public release performed.
- `promo/cover-square.jpg`, `cover-portrait.jpg`, `cover-landscape.jpg`: real gameplay captures at the exact requested cover dimensions.
- `CREDITS.txt`, asset-specific license files and `qa/render_audio.py`: origin and audio build instructions.

Release candidate only. Re-read Playgama's current checklist and required Bridge steps before any archive upload. Verify exact packaging, actual host ads, device coverage, covers/form review, and qualification approval. No leaderboard, payments, rewarded ads, external analytics, sign-in, third-party requests, or other features are declared.

## Market research (21 December 2026)

Playgama's [Top Playgama FAQ](https://playgama.com/category/top_playgama) listed its most popular Top Playgama titles in this order: Piece of Cake: Merge & Bake; Hidden Object: Clues and Mysteries; TB World; Hedgies; Sprunki World Online RP - Play with Friends! The [Trending Now category](https://playgama.com/category/trending_now) separately featured Piece of Cake, Arrow Puzzle, TB World, Mahjong Classic and PVZ Fusion Cheats as its first five visible entries. Neither exposes raw active-player counts; these are the site's published list orders, not independently measured rankings.

Puzzle and logic games gave a clear low-friction niche signal. [Arrow Puzzle](https://playgama.com/game/arrow-puzzle) is categorized as trending logic/brain play; [Wonder Puzzle](https://playgama.com/EN/game/wonder-puzzle) illustrates the appeal of simple tap rotation. Existing games are research references only. Tideglass does not use their assets, branding, levels, art or exact mechanics; the original two-current forest puzzles, leaks, colored targets, fixed tiles, and coastal workshop are independently implemented. The generated observatory illustration is only scenery; tile objects, controls, puzzle designs and lighting are built for this title.
