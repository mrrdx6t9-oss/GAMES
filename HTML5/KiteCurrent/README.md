# Kite Current: Wind Relay
**v0.9.1 — playable development candidate, NOT release-ready.** An original 2D precision-flight arcade game for Ritam's HTML5 studio. No Playgama app has been created for this title.

Fly a folded kite through six distinct wind routes. Guide its height and correct for spring inertia and gusts, pass 8–11 of each route's 15 hoops, choose narrower golden double-point lanes, collect streak bonuses and three-tier route medals, then reach the Aurora Crown. A missed hoop is not an immediate loss. There is no timer that blocks a restart, no waiting to make progress, no purchases, no sign-in, no third-party tracking.

## Run and package
- Run `./build.sh` from this directory (Bash and Python 3).
- Serve `dist/` with `python -m http.server 8000 --directory dist`, then open `http://localhost:8000/`. Do not use `file://` for ES modules.
- Desktop: click the sky to start; use pointer height or Up/Down (W/S also supported). Touch: tap a height to launch, then drag or tap new heights. Pause, help, restart and mute controls are accessible in the header.
- The built [kite-current-0.9.1-wip.zip](kite-current-0.9.1-wip.zip) has index.html and Bridge config at the archive root. It is a deterministic **WIP** archive, not an approved submission.
- `node --test tests/model.test.mjs` verifies route math. Install Playwright Python and a suitable Chromium; then run `CHROME=/path/to/chromium GAME_URL=http://127.0.0.1:8000 python tests/smoke.py`, `tests/lifecycle.py`, `tests/real_sdk.py`, `tests/layout_all.py`, `tests/performance.py`, `tests/restart.py`, `tests/campaign.py` and `tests/cover.py`. Mock Bridge tests are isolated from the shipped bundle and never send telemetry to the platform.
- Game state uses only the Bridge storage module and one startup batch read. Official unmodified Bridge 2.5.3 is bundled locally. The game announces readiness only after the first playable frame. Interstitials are requested at completed-route transitions, not while flying; the Bridge owns frequency. On an unsupported or failed ad, the game continues.
- Art: original Canvas 2D illustration, tactile paper grain, layered ridge silhouettes, chart marks, woven hoops and folded-kite shapes. No third-party visual assets. Cached background, adaptive pixel ratio and frame-time-driven resolution reduction, backing store capped at 2.8 MP, idle scene redraw only on state/size changes; no 3D or external backend.

## Mandatory release blocker
Playgama checklist **3.3.1 and 4.3.4** require matching music and effects. This WIP is silent because the Sound plugin is unavailable. No placeholder tones or copied music are included. `audio.mjs` provides centralized state hooks only, not actual audio. **Do not upload or publish the archive yet.**
1. Connect Sound; generate original compressed background tracks and short matching UI, hoop, gold, miss, and finish effects. Use only authorized assets, record provenance and ensure file sizes/quality.
2. Add files under `assets/audio/` and register them in `audio.mjs`; confirm startup, browser autoplay, mute, ad closure/failure, visibility and reload with real audible audio. Follow the live checklist, including 3.3.2–3.3.5. Bump build version before Bridge initialization.
3. Rerun final archive and real browser tests. Complete Playgama QA/analyzer, fill form and submit for qualification only if all required gates pass. Do not modify existing games.
4. After publication verify actual returned playable link and backlog record.

See [QA report](qa/QA.md), [metadata draft](qa/METADATA.md), [cover notes](promo/README.md), and [credits](CREDITS.txt). Real player playtime is unknown; the six-minute design target and test pacing are not actual retention.
