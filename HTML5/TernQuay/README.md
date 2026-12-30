# Tern Quay: Supply Dispatch — v1.0.0

An original single-player turn-based fleet allocation game, not a clone. Dispatch three vessels among illustrated islands, balance cargo capacity, fuel, tide/deadlines and return time, and secure six progressively harder shifts. No real-time countdown. The first manifest and vessel are already selected; every safe decision offers immediate feedback. Optional retry, next shift and replay. English; desktop pointer/keyboard and touch, portrait and landscape. Local persistence via Bridge; no server, accounts or analytics provider beyond Playgama Bridge.

## Run and package

- Python 3 and a browser supporting ES modules and Canvas 2D; run `bash build.sh`, then `python3 -m http.server 8830 --directory dist`. Open http://localhost:8830/.
- Exact **tern-quay-1.0.0.zip** is 650383 bytes, 19 root-relative files. SHA-256 `6b66d576b9f3f81c33d0487e932418fb392aa0ecc98c6f5fac678dd27f6b4bd7`. Build script makes deterministic ZIP timestamps; the generated dist is not committed.
- Official unmodified Playgama Bridge 2.5.3 and config shipped locally. Build version set before initialization; game_ready once, explicit pause/audio state and natural-break interstitial transitions. Bounded progression and active-visible frame samples only. In standalone mode no host is required for play.
- Asset and software provenance: `CREDITS.txt`, `assets/audio/TimGM6mb-NOTICE.txt`, original `qa/score.py` and `qa/scores/*.mid`. Music and four action cues are original MIDI arrangements rendered offline from licensed sampled instruments with FluidSynth, compressed with FFmpeg; shipped files are audio recordings, not the instrument bank. No external imagery or runtime generation.
- Model tests: `node --test tests/model.test.mjs`. Browser tests: install Python Playwright and Chromium, start the server above, set `CHROME` to your browser executable and run `python tests/smoke.py`, `python tests/lifecycle.py`, `python tests/real_sdk.py`, `THINK_SECONDS=0 python tests/campaign.py`, `THINK_SECONDS=5.4 python tests/campaign.py`. `GAME_URL` changes the local server address. Covers generated with `python tests/covers.py` from actual gameplay using test-only checkpoint data. The test mock is never packaged.

## Handoff

Read `qa/QA-2026-12-30.md` and `qa/METADATA.md`. Archive accepted by Playgama but **not published**; portrait cover PUT returned HTTP 503, subsequent confirmation HTTP 409 (nothing received), so the platform requires console handoff. No retry or form change was made. Developer opens the draft, uploads the two missing actual screenshots (`promo/tern-quay-portrait.jpg`, `promo/tern-quay-landscape.jpg`) and presses Save Changes. Then re-read launch steps, complete truthful form, verify exact archive PASSED, all covers, eligibility and first publication once. No catalog submission or update to any existing title. See QA report for limitations.
