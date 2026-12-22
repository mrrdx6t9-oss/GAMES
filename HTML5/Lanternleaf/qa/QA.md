# QA — Lanternleaf: Moth Garden, v1.0.0

22 Dec 2026. Actual source and packaged archive; no mockups used.

- Model suite: 8/8 pass, including first rescue, correct/wrong colors, costs, pause, forecast, full six-wave campaign, checkpoint validation, and defeat. Representative controlled model run: 318.7 simulated active seconds, 154 moths guided, score 30020. This is a designed representative completion, not a measurement of human session duration.
- Browser regression: real browser gameplay, mocked Bridge transport, first rescue in <6.5s, true full first wave, user pause, platform pause and mute, progression and performance calls, checkpoint save, interstitial failure/continue, reload and start of second wave. Layout/tap and click passed 360×640, 320×568, 800×800, 740×360, 1920×1080. Previous landscape clipping fixed and retested.
- Static precheck: SDK ready, storage, audio and pause, interstitial, English, no third-party analytics; warnings only license-text URLs. Validated zip root and integrity. SHA-256 ea8b5c5d84d5795e7c8653f42c20e750dcd4659aabae0ba13f3261f5e7234f49.
- Covers: actual browser captures during a flight, title overlay, exact dimensions verified; no generated mockup.
- Engagement design hypotheses: starter bloom, glanceable forecast and immediate feedback aim to ease first-session onboarding; meaningful short waves and checkpoint continuation aim to improve voluntary play without padding. Model and real first-wave UI tested these behaviors. Player telemetry not included in public repository; no causal claim.
- Telemetry: bounded progression events and visible active-play performance sampling implemented; transport mocked in browser test. Live receipt not asserted.
- Remaining: full human playthrough, physical Android/iOS, Safari/Firefox, subjective audio listening, accessibility/rights/content moderation and full platform certification not independently certified. Platform-specific QA report below when available.

## Final local regression and qualification blocker
- Full real-time automated browser UI campaign (actual controls, controlled mock SDK ad transport): all six flights complete, 320.2 seconds of active wave play, final score 30020, final restart verified. See [campaign results](campaign-results.txt) and [test](../tests/campaign_browser.py). This is automated QA evidence, not player analytics.
- Exact v1.0.0 archive uploaded twice to the same draft application (first archive cmxyvn60507r2ku0hbkgtfbbf, retry cmxyvtj2n0bc0ml0heinros76). Both unpacked; both platform automated checks returned NOT_CHECKED / ANALYSIS_FAILED. Exact platform message: "The build check of this archive could not be completed. Upload the archive again to run the check once more."
- All three covers and metadata were saved. The archive did load in the hosted QA environment with live Bridge, but the automated gate is authoritative. Qualification state explicitly denied publication; no publication request was submitted. Do not create a duplicate application. Revisit the existing application and resolve the analyzer failure, then verify PASSED and eligibility before first publication.
- Live QA Tool observations are reported privately in the nightly chat; no certification submission or raw harness results uploaded. Physical-device and human/rights/content review remain unverified.
