# Moonwire: Signal Tuner

An original six-station arcade timing game: identify LOW/MID/HIGH incoming packets, then lock the indicated channel when the rotating needle crosses its lighted arc. Get 15 successful locks per station, collect a constellation, then choose the next station or replay. The first packet is prealigned; misses keep the same packet and widen its band. The stations introduce faster sweeps, narrower arcs and alternating directions. Optional precision scoring and saved station records let players replay at their own pace. No countdown, forced waiting for rewards or ads during gameplay.

## Run and package
```sh
bash build.sh
python3 -m http.server 8832 --bind 127.0.0.1 --directory dist
```
Open http://localhost:8832 (not file://). The ZIP reproduces identically from source; archive SHA-256 in qa/build-results.txt. Use the tested archive for Playgama. All art and audio files are local; the only SDK is the official bundled Bridge 2.5.3, with included licensing. The sound bank and renderer are not required at gameplay runtime. The game interface is English; buttons are identified by text and shapes.

Desktop: click or press 1/2/3. Mobile: tap. Pause/help/mute are always available at appropriate times. Progress and mute saved via Bridge. Interstitial only after completed stations when continuing or replaying; gameplay and sound pause for host, ads, manual pause and hidden page.

## Development
`model.mjs` is deterministic gameplay; `dial.mjs` and `style.css` implement scalable custom instrument design; `game.mjs` connects UI and Bridge; `audio.mjs` and `telemetry.mjs` handle local media and bounded events. No backend or third-party analytics. `qa/score.py` authors original MIDI. See `qa/METADATA.md`, `qa/QA-2026-12-31.md`, `CREDITS.txt` for metadata, scope and limitations.
```sh
node --test tests/model.test.mjs
# With the local HTTP server running, Python Playwright and Chromium installed:
CHROME=/path/to/chromium python tests/smoke.py
CHROME=/path/to/chromium python tests/real_sdk.py
CHROME=/path/to/chromium python tests/lifecycle.py
CHROME=/path/to/chromium python tests/campaign.py
CHROME=/path/to/chromium python tests/covers.py
```
Mock Bridge interception is limited to QA scripts; the bundled archive uses the real SDK.

Official QA: request a fresh agent QA Tool link and read its current guide, then set `QA_URL` for the diagnostic `tests/qa_tool.py`. The diagnostic attempts a fresh sensor script and checks reachability only; it is not a certification run.

## Human visual-refinement handoff
The platform's current 4.3.1 requires substantial human refinement of visuals for fully AI-generated games. This candidate has custom-made instrument art but was built by the automated agent without independent human refinement; a mere approval is not sufficient evidence. Design owner: materially refine the visual presentation (for example, redraw the dial chassis/engraving and constellation motifs, tune the color/material system and icon/typography hierarchy, or supply rights-cleared original instrument artwork), preserving the controls and responsive sizing. `dial.mjs` contains the custom canvas drawing and six constellation patterns; `style.css` contains editable colors, typography and panel layouts. Document actual design changes with before/after evidence and provenance, rebuild, rerun QA and recapture all covers; then recheck the Playgama requirements. Do not simply certify the current version as human-refined.
