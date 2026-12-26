# Kiln Atlas: Mosaic Press

Original HTML5 directional pattern-restoration puzzle; v0.9.0 development build, **HOLD, not qualification-ready**. Created 25 Dec 2026, recovered and checked 26 Dec.

Select a brass rivet shared by four tiles, then rotate the 2×2 press left or right. Both positions and relief directions change. Match the blueprint over six increasingly complex commissions; inspect, undo, trace or restart freely. Arrow keys select a press, Q/E rotate, U undoes; mouse and touch work too. Checkpoints are through Bridge storage; no timer or artificial engagement.

## Reproduce

Run `./build.sh` (bash/Python 3). It produces the deterministic root-index ZIP and `dist/`. Serve `dist` with `python3 -m http.server 8825 --directory dist` and open local port 8825. Use the packaged official SDK; do not publish this development archive. SHA-256: `679e85a980d7ce13e8772617a6fd1a2e10a63494db91a4ded6a3df083dbf07bb` (147336 bytes).

QA: `node --test tests/model.test.mjs`; install Python Playwright and Pillow in your test environment, set `CHROME` to a local Chromium executable and `GAME_URL` to the served build; run `python tests/smoke.py`, `python tests/layout_all.py`, `python tests/lifecycle.py`, `THINK_SECONDS=0 python tests/campaign.py`, `python tests/real_sdk.py`, `python tests/covers.py`. A deliberately paced run uses `THINK_SECONDS=6.4`; not a human engagement measurement. See `qa/QA.md` and raw QA results. `promo/` contains real gameplay snapshots from later checkpoint fixtures after three actual game inputs, not generated artwork.

## Release blocker / handoff

The mandatory audio assets are absent (Playgama 3.3.1/4.3.4); no Sound tool available in this runtime. The game has audio-state hooks, but it is silent. Before qualification, add original authorized compressed music and action/UI effects, validate mute/ad/visibility audio playback, rerun QA on the new exact archive, check every current numbered rule, then follow launch flow including archive pass, real covers, truthful metadata and verified PUBLISHED state. No application, upload or qualification exists. No backend required.
