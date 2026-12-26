# QA handoff — v0.9.0 WIP (25–26 Dec 2026)

**Decision: HOLD**. Exact build ZIP SHA-256 `679e85a980d7ce13e8772617a6fd1a2e10a63494db91a4ded6a3df083dbf07bb`; size 147336 bytes. Root index and Bridge config present; ZIP is locally packaged, not validated or uploaded by Playgama. Mandatory 3.3.1 / 4.3.4 sound criteria fail: no recorded music or action/UI audio; mute state is wired, playback tests impossible. Full current browser/device and platform QA Tool / content checks unverified. No application created.

## Evidence

- [Model](model-results.txt): 7 tests pass including all six deterministic unsolved commissions, orientation and exact reversibility, legitimate solves, safe progress decode, undo and no illegal turn.
- [Smoke](smoke-results.txt): first real input under five seconds on 6 desktop/touch viewport profiles; responsive layout, press/undo/trace/help, pause and mute state reload (mock).
- [Layouts](layout-results.txt): each of 6 commissions at 4 profiles, blueprint dialog and real first turn. [Lifecycle](lifecycle-results.txt): keyboard, pointer, long press, hidden pause, rotation, retry, mute-state startup/reload.
- [Full fast campaign](campaign-fast-results.txt): 56 real 2×2 UI turns, exact targets, all six commissions, 6.38s active puzzle windows (no deliberate think time), mocked ad close/failure, save/reload/restart, bounded progression events. Not representative human session duration.
- [Real SDK](real-sdk-results.txt): bundled unmodified Bridge 2.5.3 initialized and first actual turn with nonlocal HTTP denied. Build version assignment before initialization in packaged HTML (setter-only API). This does not verify live telemetry, storage or native ads.
- [Covers](cover-results.txt): 800×800, 1080×1920 and 1920×1080 JPEGs captured from actual browser game, after three real moves in checkpoint-loaded later commissions. Not generated mockups.

## Pacing and design

Six escalating commissions across 3×3, 4×4 and 5×5 mosaics; 56 reference solution moves. Aim for ~5–7 minutes voluntary play, immediate first action, matched motif feedback, optional undo/trace and completion rewards/checkpoints. No forced timeout, idle gate, or artificial ad time. Fast QA is mechanical, not human pacing. Deliberate paced campaign check was started on 26 Dec; record its outcome separately if finished. Real human average and return retention not yet available.

## Numbered checklist disposition

Live game checklist and required Plain JS Bridge steps read 25/26 Dec. Local evidence covers 1.6 responsive layout and 1.7.1–2 stability/playthrough in emulated Chromium; 1.7.3 physical browsers and OSs unverified. 2.1 natural-break interstitial and close/failure/paused gameplay exercised with mock; real provider and audio during ad unverified. No banners/rewarded/purchases. 3.1 gameplay, escalating difficulty and onboarding implemented; 3.2 Bridge-only storage and reload exercised via mock; 3.3.1 mandatory sound **FAIL**, 3.3.2 sound quality unavailable, 3.3.3–5 mute/pause event logic tested with mock but actual audio unverified. 4.3.4 sound **FAIL**; final platform-specific, complete numbered checklist and certification NOT verified. Bridge config at archive root, pre-init version, initialize then load, language read, batched storage, pause/audio state, first playable game_ready and interstitial at natural breaks; no duplicate standard telemetry. Progression plus active-visible performance adapter present, production backend delivery unverified. Do not upload until deficits fixed; test exact revised archive, physical device/browser and every required numbered item.
