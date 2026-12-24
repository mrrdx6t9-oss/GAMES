# Kite Current v0.9.1 — local QA, 2026-12-24
**Status: WIP / DO NOT UPLOAD.** The playable candidate does not meet the mandatory sound requirement. No Playgama app, archive upload, qualification, moderation or public playable URL exists for this game. This is local engineering evidence, not platform certification.

## Build and runtime
- Reproducible archive: `./build.sh` → `kite-current-0.9.1-wip.zip`, 148,077 bytes; archive SHA-256 `704eb8b6e9deb8111a59084fb5b3c1e68d6e502f59e1f5d2d425d38abc17af19`.
- Official Bridge 2.5.3 file SHA-256 `8b96f22ebdd984d57f799b1b8c3bd0f7e4d934e0796608ba9e2b3e45d6cea82a`; local startup works when all non-local HTTP requests are blocked.
- Target 60 FPS. Canvas backs the responsive CSS field, DPR capped at 2 and backing pixels at 2.8 MP; actual frame-time stress can reduce the render ratio, while motion and hit rules remain unchanged. Terrain, gradient and paper grain are cached; clouds, wind and gameplay stay animated. The idle/paused scene redraws only on state/size changes.
- Seven model tests cover route determinism, clearance of all six paths, gold branches, miss/fail/retry, saved route state, physical wind bounds and idle resistance.
- Chromium 138 headless tests on the **dist** build: six desktop/mobile/square layouts; 320×568 and 740×360 all route names and cards; pointer, real CDP touch drag/long press, and keyboard-only start/steering. First successful hoop under five seconds in all six layouts. User and mock platform pause/resume, mock platform mute startup/reload and saved mute, visibility-event injection, rotation and restart pass. Actual audio cannot be checked without assets.
- Campaign results: see `campaign-optimized-results.txt` (six routes with 15 hoops each, actual pointer input and elapsed wall flight time; ad close/fail mock branches; completion reload and restart). The final v0.9.1 full real-time Chromium campaign passed 90/90 hoops in 331.53 seconds (5m 31.53s) of measured wall flight time, excluding between-route waits; 10 active-visible performance samples, average sample FPS 58.7 and minimum sample FPS 56.6. The route model spans approximately 5m 29s active, with optional retries and pauses. Test wall flight duration is not a real-user average. The controller requires player steering; there is no ad-padding or enforced idle time.
- Bounded analytics are sent via the existing Bridge: progression_started/completed/failed with step indexes 1–6, a first-hoop tutorial event, relay completion, and one performance_sample per ~30s visible active gameplay. Standard session/ads events are not duplicated. The mock confirms schema, bounded event counts, and sample delivery; no production telemetry yet.
- High-DPR performance test on revised build (headless Chromium, software rendering, parallel tests): mobile 360×640 DPR 3: avg 59.2 FPS, p10 59.88 FPS, 1 frame >100ms; desktop 1920×1080 DPR 2: avg 52.97 FPS, p10 30.12 FPS, 1 frame >100ms; adaptive backing store ~1.88 MP by end. Earlier 0.9.0 under concurrent load measured ~38.21 / 13.18 FPS, motivating cache and adaptive resolution. Workload not controlled between samples, so do not treat the contrast as a hardware benchmark or causal performance guarantee. See `performance-optimized-results.txt`. Physical-device FPS remains unverified.
- All external URLs reported by static precheck are source/license references; they are not fetched by game code. Code reads platform.language, English only fallback. No custom external analytics, storage bypass, or sign-in. Official precheck is not a substitute for sound review or analyzer.
- Exact three cover sizes verified. All cover captures show actual gameplay from test Bridge checkpoints and real input. No cover has been uploaded.

## Rule-by-rule review
The live Playgama checklist and Required steps were read before development. Scope is the Playgama qualification candidate, not partner-specific distribution. "Local pass" is bounded to the inspected code and tested Chromium profiles.

| Rules | Result / evidence |
|---|---|
| 1.1.1 | Local pass — unmodified current SDK bundled, matched 2.5.3 startup. |
| 1.1.2 | Partial — required config, ordered startup, readiness, locale, Bridge saving, pauses, interstitials, unsupported features handled. Actual audio is missing. |
| 1.1.3 | Local pass — no multiplayer, leaderboards, IAP or social features declared. |
| 1.2.1, 1.2.2, 1.2.3 | No registration or sign-in. Optional sign-in not applicable. |
| 1.2.4, 1.2.5, 1.2.6, 1.2.7 | No third-party tracking or resource loads; offline external-block test passes; no external player links or URL locks. |
| 1.3.1, 1.3.2 | Local pass — 0.5 MB unpacked, root index and Latin names. |
| 1.3.3 | Unverified — platform memory peak / automatic analyzer not run. |
| 1.4.1–1.4.7 | Full available viewport in responsive layout; no text-entry fields; both orientations tested; gestures/touch long press checked; no engine warnings; mobile hints use touch and Bridge device type. Physical mobile host fullscreen, iOS magnifier and actual OS/browser behaviors unverified. |
| 1.5.1–1.5.5 | Pointer and keyboard tested; no Esc capture; Bridge device type drives hints; no touch-only movement UI or pointer lock. |
| 1.6.1–1.6.8 | Six viewport tests, all route cards in two small mobile profiles, no page scroll; panels have exit/action buttons; one-hand play. Physical devices not checked. |
| 1.7.1, 1.7.2, 1.7.3 | Local route campaign, pause/restart, rotation, injected hidden state, long press and ad mocks. Full physical device, browser history, real minimize, Firefox, Safari, Edge, Opera, OS combinations unverified. |
| 1.8.1, 1.8.2 | Not applicable — no video. |
| 2.1.1, 2.1.2, 2.1.3 | Bridge-only interstitial after a successful route transition; no custom ad interval, no ads during flight. |
| 2.1.4, 2.1.5, 2.1.6, 2.1.7 | Local close/fail mock paths and input freeze/resume checked; real ad placement/orientation, real audio pause/resume and production ad rendering unverified. |
| 2.2.1–2.2.5 | Not applicable — no rewarded ads. |
| 2.3.1, 2.3.2 | Not applicable — no banners. |
| 2.4.1–2.4.6, 2.5.1, 2.5.2 | No payments, purchases, wagering or real prizes. |
| 3.1.1.1, 3.1.1.2, 3.1.1.3, 3.1.2, 3.1.3 | Route progress, active steering, escalating currents/hoop apertures and setting; immediate launch/steering guidance. Plot not required; progression criterion met. |
| 3.2.1, 3.2.2, 3.2.3 | Bridge batch startup read and checkpoint/settings writes; completion reload, rotation and ad mocks tested. Actual platform cloud save unverified. |
| **3.3.1** | **FAIL — no background music, action or interface sound effects.** |
| 3.3.2 | Blocked — no production audio assets; no code synthesis or placeholder tones. |
| 3.3.3, 3.3.4, 3.3.5 | UI mute/save and host audio/pause/visibility state shell verified locally. Audible quality, actual audio pause/mute/hide/reload wholly unverified until assets exist. |
| 3.4.1–3.4.4 | English only, Bridge language with English fallback; no unsupported declared localization or language selector. |
| 3.5.1 | Local pass — in-game brand + subtitle and HTML title match metadata draft. |
| 4.1.1–4.1.12 | Original nonviolent abstract nature scenery and gliding; no sensitive/illegal content, external brands, user-generated text, money or gambling. |
| 4.2.1–4.2.5 | Original art/levels/rules; official SDK licensing included, no copied game assets or outside protected content. Human rights/moderation review still unverified. |
| 4.3.1, 4.3.2, 4.3.3, 4.3.5 | Bespoke illustrated art and HUD; no unedited stock/generated visual assets or exact game clones; original steering and fork mechanics. Platform editorial originality judgment unverified. |
| **4.3.4** | **FAIL — silent WIP, does not meet finished-feel criterion; visual goal/feedback/progression pass locally.** |
| 4.4.1 | No personal data, account, user text or custom IDs; Bridge aggregate telemetry only, no custom PII. |
| 5.1.1 | Not applicable, plain JS not Unity. |

Platform-specific partner requirements read but not selected/verified; do not claim readiness for any distribution partner. Platform automatic archive validation and qualification eligibility were not attempted because mandatory sound is missing. Any official QA Tool observations are private chat only, not a platform certification upload.
