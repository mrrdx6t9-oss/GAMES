# Pressmarks: The Folded Gazette
An original word puzzle about restoring an illustrated newspaper with movable type. Read clues, fill the slots around a fixed letter, and print six correct words per edition. The engraving gradually inks as you solve. Six editions (36 words) introduce longer words, hidden-in-the-middle anchors and distractor letters. Hints, removing letters, undo, checkpoint and voluntary replays encourage recovery, not forced waiting. Clean prints are an optional record, not a requirement.

## Run and package
```sh
bash build.sh
python3 -m http.server 8833 --bind 127.0.0.1 --directory dist
```
Open http://localhost:8833, not file://. The deterministic ZIP is produced at the project root; exact SHA-256 in qa/build-results.txt. Game code, artwork, media and runtime SDK files are all local. No API keys, backend, third-party analytics or external asset loads. Save completed editions and mute setting through Bridge storage. In-progress work resumes within the session; after reload, resume the last completed edition checkpoint. Interstitials occur only on player choice to continue after editions 2, 4 and 6, via Bridge support checks. The game and sound pause for host, ads, manual pause and hidden page.

Desktop: click or type letters, Backspace Undo, Enter Print. Mobile: tap. Pause, help and mute controls are available without keyboard. The English localization is the default and fallback.

## Implementation / QA
- `model.mjs`: deterministic clue/rack/anchor logic and saves.
- `art.mjs`: six editable original canvas engravings; `style.css`: paper, book and type design.
- `game.mjs`: UX and SDK lifecycle; `audio.mjs`: compressed original score/cues; `telemetry.mjs`: aggregate bounded visible-active performance/events only.
- Original score MIDI notation and render recipe in `qa/score.py` and `qa/scores/`; FluidSynth, TimGM6mb and FFmpeg for offline rendering. See CREDITS.txt and notices.

```sh
node --test tests/model.test.mjs
# Local HTTP server running; Python Playwright and Chromium installed.
CHROME=/path/to/chromium python3 tests/smoke.py
CHROME=/path/to/chromium python3 tests/lifecycle.py
CHROME=/path/to/chromium python3 tests/mobile_final.py
CHROME=/path/to/chromium python3 tests/extra.py
CHROME=/path/to/chromium python3 tests/campaign.py # ~6 minutes deliberately paced
CHROME=/path/to/chromium python3 tests/covers.py
```
Tests mock the SDK only in the test browser; game archive uses the genuine local SDK. The lifecycle test additionally opens the real bundled SDK with external requests blocked. `tests/qa_tool.py` is a diagnostic, not certification: obtain a fresh agent QA URL and guide before each attempt, supply QA_URL.

## Mandatory human visual-refinement handoff
This original automated build has custom, programmatically drawn art; current Playgama rule 4.3.1 still requires substantial human refinement of the visuals. Mere approval isn't evidence. A human design owner should materially redraw/refine the six engraving panels in art.mjs (e.g. rework the botanical specimens, harbor silhouettes, market fruit shapes and hatching; integrate a distinct rights-cleared woodcut editorial style), improve the type-tray finish and paper typography composition in style.css, then document the actual before/after work and provenance. Check rights and listen to audio. Rebuild, repeat exact-version QA and recapture all real gameplay covers. Re-read current checklist and follow required console publication steps; don't certify the current generation as human-refined.
