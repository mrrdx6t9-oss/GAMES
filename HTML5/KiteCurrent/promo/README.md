# Actual gameplay covers, development candidate
Three source screenshots were captured by `tests/cover.py` from real browser play against the tested build at distinct device viewports. The Bridge test mock restores valid checkpoint fixtures for Routes 2, 3 and 5. Every visible ring result and score was then earned by real pointer or touch input. No scene mockups, title overlays, generated assets or simulated score labels were used.

The Playgama publish skill's `covers.mjs` produced the three exact sizes, then the PNGs were compressed to JPEG without cropping or altering content:
- cover-square.jpg — 800×800, Jade Updraft, actual mouse play
- cover-portrait.jpg — 1080×1920, Glasswater Pass, actual touch play
- cover-landscape.jpg — 1920×1080, Saffron Shoals, actual mouse play

The original game title is already rendered in the in-game header. Each cover is under 10 MB. These are **draft** covers only, not uploaded.
