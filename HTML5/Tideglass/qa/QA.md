# Tideglass — QA handoff, 21 December 2026

Status: internally tested release candidate; pending Playgama upload certification and publication approval. No Playgama archive upload, application creation, or publication was performed. The packaged archive is available in the repository.

Package: `tideglass-1.0.0.zip`, 489531 bytes. ZIP integrity check passed. SHA-256: `cdf9683e70228c6a125222cb9411a8d79a66986443b3bbfb03022d470fc322af`.

## Verified

- Node tests: 4/4 passed. All 18 deterministic layouts start unsolved; their solutions have zero leaks, no mixed current, all tiles powered and all target lamps lit. Hints lead to a solution and never suggest a fixed tile.
- Chromium 138 + Playwright: actual pointer input, turns, undo, hints, restart, two level completions and unlock persistence; mocked SDK initialize/progress/ready ordering, one startup storage read, pause, mute and interstitial closed/failed paths. Saved progress and mute survived a simulated reload. No uncaught page errors. Narrow 320×568 6x6 endgame, final completion and atlas replay passed.
- Responsive browser checks: 320×568, 390×844, 844×390, 800×800, 1920×1080, 1080×1920; board and footer stayed in viewport; tested real pointer/touch input through Playwright. This is not actual device/browser certification.
- Actual Playgama stable SDK initialized from CDN at version 2.5.3 on its mock platform, and the game accepted a turn.
- Playgama QA Tool harness: loaded game, registered a turn, undid it, and completed First Light; actual completion screenshot reviewed. Second run answered tutorial, representative play, content, rewarded/auth presence, audio and interstitial checks; the audio sensor measured nonzero RMS (peak sample 0.0152). Completing First Light and selecting Next produced the harness interstitial; closing it delivered Beacon 02. The summary has zero reported issues, zero automation issues, and 16 pending checks (see harness-summary.json). No certification result was submitted.
- Actual gameplay capture on level 11 at three exact cover sizes; layout visually inspected. Artwork is original, not copied from research games.
- Offline compressed sampled music and effects shipped; no Web Audio tone generation or external audio loads. Magnific's music/SFX free allowance was unavailable; audio rendered with FluidSynth instead. Listen to the mix before publishing.

## Numbered requirement review

- 1.1.1–1.1.2: SDK stable CDN first script, config shipped, required initialization, locale, storage, event, ready, interstitial flows implemented; local SDK and mock checks passed.
- 1.1.3, 1.2.1–1.2.4, 1.2.6–1.2.7: no undeclared features, account requirement, external analytics, external links, or URL restriction.
- 1.2.5: all game assets bundled, only official Bridge script is external. Static checker warns about URLs in copyright/license text only; no runtime fetch from those URLs.
- 1.3.1–1.3.2: sub-1 MB package, Latin paths, root index. 1.3.3 actual server memory certification pending.
- 1.4.1–1.4.7, 1.5.1–1.5.5, 1.6.1–1.6.8: browser viewport, touch/pointer and layout checks; no keyboard-only hints, pointer lock, page scroll, Esc mapping, or long-press context menu. Actual native mobile fullscreen, real Android/iOS gestures and safe areas, OS browser differences and all small-screen combinations remain pending. No text entry.
- 1.7.1–1.7.2: Chromium gameplay and progression plus deterministic tests; all 18 boards mathematically completable. Rotation/tab/OS and prolonged performance coverage incomplete. 1.7.3 Firefox, Opera, Safari, Edge, Windows/macOS/iOS/Android physical devices not verified. 1.8 not applicable (no video).
- 2.1.1–2.1.7: Bridge interstitial on natural Next transition, no custom cadence, no third-party ads. Local mock close/fail/pause/resume passed. Harness simulated interstitial displayed and closed successfully; production delivery, orientation, full ad-specific pause/audio measurement and placement still require host QA. 2.2–2.5 not applicable (no rewarded/banner/payment/real money).
- 3.1.1–3.1.3: eighteen boards, gradual difficulty, in-game guidance, goal, progress, outcome, medals and replay.
- 3.2.1–3.2.3: Bridge only; batched initial read, writes on unlock/mute. Reload mock proved persistence; platform storage survival needs actual host verification.
- 3.3.1–3.3.5: packaged music/effects, mute button, platform audio/pause and document visibility event handling. QA Tool sensor confirmed nonzero gameplay audio; actual listening quality and audio silence measurements on host still need review.
- 3.4.1–3.4.4: English only; reads Bridge language, English fallback, no external language inference. 3.5.1 draft title matches page and brand.
- 4.1–4.4: no harmful or restricted themes, user accounts, financial flows or player-data collection. Custom puzzle design and tile visuals, generated background only, original offline music; license documentation provided. Final originality/AI/content review belongs to Playgama, and the developer must verify distribution rights including the sampled soundfont terms. Engine-specific Unity item 5.1.1 not applicable.

## Release blockers and next steps

1. Review actual game and cover screenshots. Listen to audio.
2. Verify remaining host/device cases and archive certification (Bridge version, peak memory, content moderation).
3. Review game form, obtain title-specific public qualification approval, and publish only after every required gate passes. Do not represent this candidate as already published.
