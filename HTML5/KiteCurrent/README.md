# Kite Current: Wind Relay
**v1.0.0 — audio-complete development candidate; platform and final cross-device QA pending.** An original 2D precision-flight arcade game for Ritam's HTML5 studio. No Playgama app has been created for this title.

Fly a folded kite through six distinct wind routes. Guide its height and correct for spring inertia and gusts, pass 8–11 of each route's 15 hoops, choose narrower golden double-point lanes, collect streak bonuses and three-tier route medals, then reach the Aurora Crown. A missed hoop is not an immediate loss. There is no timer that blocks a restart, no waiting to make progress, no purchases, no sign-in, no third-party tracking.

## Run and package
- Run `./build.sh` from this directory (Bash and Python 3).
- Serve `dist/` with `python -m http.server 8000 --directory dist`, then open `http://localhost:8000/`. Do not use `file://` for ES modules.
- Desktop: click the sky to start; use pointer height or Up/Down (W/S also supported). Touch: tap a height to launch, then drag or tap new heights. Pause, help, restart and mute controls are accessible in the header.
- The built [kite-current-1.0.0-candidate.zip](kite-current-1.0.0-candidate.zip) has index.html and Bridge config at the archive root. It is a deterministic **candidate** archive, not an approved submission.
- `node --test tests/model.test.mjs` verifies route math. Install Playwright Python and a suitable Chromium; then run `CHROME=/path/to/chromium GAME_URL=http://127.0.0.1:8000 python tests/smoke.py`, `tests/lifecycle.py`, `tests/real_sdk.py`, `tests/layout_all.py`, `tests/performance.py`, `tests/restart.py`, `tests/campaign.py` and `tests/cover.py`. Mock Bridge tests are isolated from the shipped bundle and never send telemetry to the platform.
- Game state uses only the Bridge storage module and one startup batch read. Official unmodified Bridge 2.5.3 is bundled locally. The game announces readiness only after the first playable frame. Interstitials are requested at completed-route transitions, not while flying; the Bridge owns frequency. On an unsupported or failed ad, the game continues.
- Art: original Canvas 2D illustration, tactile paper grain, layered ridge silhouettes, chart marks, woven hoops and folded-kite shapes. No third-party visual assets. Cached background, adaptive pixel ratio and frame-time-driven resolution reduction, backing store capped at 2.8 MP, idle scene redraw only on state/size changes; no 3D or external backend.

## Release handoff — 27 December
The Sound plugin is unavailable. New original MIDI notation was written for this title; its sampled-instrument music and cues were rendered offline by the FluidSynth MIDI-file renderer and compressed into MP3 files. No runtime synthesis, reused game music or placeholder tones. `qa/score.py` and `qa/scores/` preserve the arrangement and reproducible audio workflow (Debian libfluidsynth3, TimGM6mb GPL-2 sample bank, ffmpeg; license and notice in assets/audio). `./build.sh` needs no audio tool because the rendered assets are committed.

Seven model tests, six browser profiles, bundled SDK startup, real first-route audio/pause/visibility/ad-failure/reload tests and static precheck passed for the v1.0.0 candidate. Full six-route 331.53 s browser campaign is evidence from unchanged gameplay in v0.9.1, not this exact revision or player data. Review `qa/QA-1.0.0.md` for exact evidence and remaining gates. No public release or application yet. Proceed with the full revised campaign, audible/device checks and Playgama archive/qualification checks before publishing.

See [current QA report](qa/QA-1.0.0.md), [baseline QA](qa/QA.md), [metadata draft](qa/METADATA.md), [cover notes](promo/README.md), and [credits](CREDITS.txt). Real player playtime is unknown; the six-minute design target and test pacing are not actual retention.
