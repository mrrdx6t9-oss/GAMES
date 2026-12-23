# Parcel and Pine: Lost Property
Original HTML5 hidden-object / visual-matching puzzle. Version 1.0.0 · 23 Dec 2026.

Visit seven railway lost-property offices, match illustrated claim slips by silhouette and color, and return 74 objects. Unassisted returns earn a 25-point care bonus; free optional hints, no countdown, and a newly seeded route on restart. Progress saves at checkpoints (first item, every third item, station completion). Touch, mouse and keyboard support.

## Run and package
`bash build.sh` packages `dist/` and `parcel-and-pine-1.0.0.zip` deterministically (623935 bytes, SHA-256 189a908654dddcff563490c7894926e1e2eaa1f5a81486c8d4a0c514bc8c2a7c). Root index.html, self-contained official Bridge SDK and all fonts/audio/assets. Serve with `python -m http.server 8820 -d dist`. No external game assets, backend, analytics outside Bridge, or third-party IP.
- Model tests: `node --test tests/model.test.mjs`
- Browser tests: Python Playwright and Chromium: `CHROME=/path/to/chromium GAME_URL=http://127.0.0.1:8820 python tests/smoke.py` (same environment for real_sdk.py, checkpoint.py, campaign.py and cover.py). Drive full fast campaign or `PACED=1 python tests/campaign.py` for deliberate active search cadence.
- Real gameplay covers: [square](promo/official/cover-square.jpg), [portrait](promo/official/cover-portrait.jpg), [landscape](promo/official/cover-landscape.jpg).
- [Metadata](qa/METADATA.md) · [QA](qa/QA.md) · [Credits](CREDITS.txt). Original art is rendered by Canvas. Musical score and effects generated offline from original note arrangements, not runtime tones. No paid tooling or service.
- Design target: approximately 5–7 minutes of voluntary active play across the seven stations; actual human average is unverified. Three visible slips keep onboarding immediate, dense later boards have similar silhouettes and colors. Test first action, difficulty progression, checkpoint and restart, and controlled representative session pacing.
- Bridge: official local 2.5.3, loading and game_ready, version set before init, storage, pause and mute, interstitials at every second station break (Bridge controls frequency), bounded progression and active visible frame performance samples. No artificial waits in game.

The full paced automated browser campaign (74 genuine UI clicks, seven stations, simulated search cadence, three mocked natural ad breaks, and restart) completed in 320.2s active browser-test elapsed time. This demonstrates target-duration feasibility and stable play, not human retention or a real player average.

## Release handoff
Playgama application `cmy0ary5603q6lc0hs8v6qc4y`, build `cmy0ath6j03u0lc0hgoqmr7r2`. First qualification publication verified PUBLISHED / ACTIVE on 23 Dec 2026: https://playgama.ai/play/bby6k65anllscc . Content review pending as of verification; separate from catalog publication. Do not republish or update a live title without authorization.
