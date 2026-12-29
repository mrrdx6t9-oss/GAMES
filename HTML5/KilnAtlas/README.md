# Kiln Atlas: Mosaic Press

Original HTML5 directional pattern-restoration puzzle. Created 25 December 2026; v1.0.0 release candidate QA 29 December 2026. Select a brass rivet shared by four tiles, then rotate the 2×2 press left or right. Both positions and relief directions change. Match the blueprint over six increasingly complex commissions; inspect, undo, trace or restart freely. Arrow keys select a press, Q/E rotate, U undoes; mouse and touch work too. Checkpoints use Bridge storage. No timer or artificial engagement.

## Reproduce

Run `./build.sh` (bash/Python 3). Produces a deterministic root-index ZIP and `dist/` using the committed original audio assets and official bundled SDK 2.5.3. Exact tested archive: `kiln-atlas-1.0.0-candidate.zip`, 696196 bytes, SHA-256 `5fa9db0d2fd6b423a9add287b3a1f7b2abb9c42276796485e6b71f4e2c3cd622`. All 18 ZIP payload files verified byte-identical to dist. Serve `python3 -m http.server 8825 --directory dist`. Re-render original MIDI with `python qa/score.py` (Debian libfluidsynth3, timgm6mb-soundfont, ffmpeg); rendered MP3s already included. Different renderer versions may not produce byte-identical recordings.

QA: `node --test tests/model.test.mjs`; install Python Playwright and Pillow, set CHROME to local Chromium and GAME_URL to served build; run tests/smoke.py, lifecycle.py, audio.py, real_sdk.py, layout_all.py, covers.py, and campaign.py with THINK_SECONDS=6.4. Measured 343.10s of deliberately paced active puzzle windows over 56 actual turns, excluding transitions/ads. This is not an actual player average. See [current QA](qa/QA-2026-12-29.md) and [historical v0.9.0 QA](qa/QA.md). Three actual gameplay screenshots in promo/ captured from playable checkpoint fixtures after real game inputs, not generated artwork.

Exact application cmy8ve3if0kjvmz0hd8vsta7u, uploaded archive cmy8veh230ymcl40hnbffngr7, confirmed DONE/PASSED and Bridge FOUND 2.5.3. Three covers and form accepted; qualification eligible. See release backlog for verified publication state; never duplicate. Full hardware/browser/provider certification not verified; platform archive QA Tool failed to open in this environment. No backend required.
