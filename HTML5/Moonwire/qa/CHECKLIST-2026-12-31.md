# Live Playgama checklist review — 31 Dec 2026

Read the live Game Requirements (all six non-partner-specific pages; none unavailable) and Bridge API required steps before coding and again the evening of the build. This is a developer self-review, not official certification.

| Rule IDs | Evidence / scope |
|---|---|
| 1.1.1–1.1.3, SDK required steps | Included unmodified 2.5.3, initialized before rendering; version before initialize; loading and game_ready mock checks and actual local SDK first goal with external HTTP blocked; no extra features claimed. Live archive startup/check, partner APIs and host integration unverified. |
| 1.2.1–1.2.7 | No sign-in, external backend, external runtime asset links, external analytics or origin restrictions; licence/comment URLs are not requests. Real SDK startup tested with outside HTTP blocked. |
| 1.3.1–1.3.3 | ZIP root index, Latin filenames, 20 entries, 624585 bytes and byte-equivalence with dist. Official local precheck no failures. Platform startup memory and automated archive check not performed. |
| 1.4.1–1.4.7, 1.5.1–1.5.5 | Touch and desktop control schemes; uses Bridge device.type plus pointer fallback, both orientations, no text input or pointer lock or Esc; viewport fully filled; contextmenu suppressed and selection/touch callout styles set. Six Chromium responsive profiles and simulated touch checked. Actual iOS magnifier and physical full-screen behavior unverified. |
| 1.6.1–1.6.8 | Six layouts include compact portrait, landscape, square and high-resolution; no page scroll, tested panel extents/clipping, optional help/pause close buttons, readable controls, one-hand taps. Actual covers reviewed. Not exhaustive every possible screen. |
| 1.7.1–1.7.3 | Chromium model/lifecycle/visible gameplay evidence; rotation, visibility injection, touch, SDK mock ads. Other engines, physical devices, browser history, all real platform interactions not independently verified. See campaign logs for actual play status. |
| 1.8.1–1.8.2 | No video or player. |
| 2.1.1–2.1.7 | Bridge interstitial requested only on post-completion choice; no custom timing/network, game/audio pause on opening, close/fail and absence handling. Mock tested; real ad placement/orientation/hardware and production demand unverified (2.1.4–2.1.5). |
| 2.2–2.5 | No rewarded ads, banners, payments, wagers, transactions or real-world prizes. |
| 3.1.1–3.1.3 | Six escalating stations with 15 signals each, precise lock/streak score, visible tutorial, distinctive feedback and replay; first meaningful input tested in six profiles. |
| 3.2.1–3.2.3 | Game uses only Bridge storage for completed stations, records/mute; mock tests reload/resize/ads. In-progress station is intentionally restartable at last completed station checkpoint after reload. True host storage and physical rotation unverified. Mock and tests only use sessionStorage; they are excluded from ZIP. |
| 3.3.1–3.3.5 | Six compressed MP3 files, original MIDI score sampled-instrument render offline, actual HTML media decode/playback, tested action cue and host/user mute/pause/visibility. Subjective listening/audio quality and real host audio need human/device review. |
| 3.4.1–3.4.4, 3.5.1 | English only, reads Bridge platform language with optional chaining, English fallback; precheck's text-search warning 3.4.2 is a false positive due optional chaining. Header and HTML title correspond to metadata. No language selector. |
| 4.1.1–4.1.12 | Nonviolent, no restricted content, text inputs, wagering or social features. |
| 4.2.1–4.2.5 | Original radio receiver concept and custom drawings, no copied names, branding, assets or game levels. SDK/sample licensing provenance in CREDITS. Independent rights/commercial review not performed. |
| 4.3.1–4.3.5 | Custom procedural dial, original visual layout, drawn icons, score and effects, progression and skill mechanic. **4.3.1 expressly says fully AI-generated games without substantial human refinement of the visuals are not accepted. No substantial human visual refinement is evidenced in this automated build; do not claim satisfaction or upload/publish until actually resolved.** No rule bypass. |
| 4.4.1 | Only aggregate bounded Bridge gameplay/performance events, no PII, fingerprinting, player IDs, third-party analytics or personal-data storage. Production telemetry transmission not independently verified. |
| 5.1.1 | Not Unity, N/A. |

Official QA Tool guide and fresh sensor script fetched. Local agent harness navigation returned ERR_EMPTY_RESPONSE; no certification or submitted QA results. Partner-specific requirements are separate and no partner launch/catalog action requested. Developer must substantively refine visuals (not just approve this build), then repackage/retest exact version and reassess checklist. No Playgama draft/archival upload/qualification created by this run until the unresolved mandatory gate is satisfied.
