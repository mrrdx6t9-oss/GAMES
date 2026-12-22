# Lanternleaf: Moth Garden
Version 1.0.0 · 22 Dec 2026

An original noncombat strategy game: cultivate a moonlit garden and match the incoming moths to luminous lantern blooms. Choose a glow, click/tap a plot to plant for 3 nectar or retune for free, and harmonize blooms for 5 nectar. Six escalating flights; finish with at least one leaf. Keyboard users can Tab through controls and activate them with Enter/Space.

## Run / package
Run `python3 -m http.server 8812` in this directory, then open http://localhost:8812/. Internet access to the official Playgama Bridge CDN is used on the platform; standalone offline startup has a limited fallback. No backend, third-party tracking, or remote asset fetches besides the Bridge.

Build with `bash build.sh`, which generates `dist/` and the reproducible root-level ZIP `lanternleaf-1.0.0.zip` (615135 bytes, SHA-256 ea8b5c5d84d5795e7c8653f42c20e750dcd4659aabae0ba13f3261f5e7234f49).
Run `node --test tests/model.test.mjs`; for real UI regression install Python Playwright and run `CHROME=/path/to/chromium GAME_URL=http://localhost:8812 python tests/browser.py` against the local server.

## Design & evidence
- Six flights with ~5–7 minutes active-play target, immediate starter rescue, rising difficulty, forecast, free retuning, streak rewards and optional replay. Representative full model campaign 318.7 seconds; actual player retention is not assumed.
- Adaptive Canvas 2D pixel ratios, desktop/touch controls, landscape/portrait/square layouts, pause and audio controls, checkpoint saves and natural break ads.
- Original procedural artwork and offline score; see [credits](CREDITS.txt). No external generated assets, 3D models or backend needed.
- [QA evidence](qa/QA.md), [metadata](qa/METADATA.md), [model results](qa/model-results.txt), [UI results](qa/browser-results.txt).
- Actual gameplay covers: [square](promo/cover-square.jpg), [portrait](promo/cover-portrait.jpg), [landscape](promo/cover-landscape.jpg).

## Handoff
Source, tests, packaged assets and reproducible archive recipe supplied. Platform qualification is separate from catalog moderation. Do not re-publish existing titles or change live catalog entries without authorization.

Full real-time browser campaign: [320.2-second successful run and final restart](qa/campaign-results.txt). Run `python tests/campaign_browser.py` with the same local server and CHROME/GAME_URL settings. Qualification is blocked by the platform's automated archive check despite both uploads unpacking successfully; see QA. Existing application ID: cmxyvmq6k0akuml0hix88ui6b.
