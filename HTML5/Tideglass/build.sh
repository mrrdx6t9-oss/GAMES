#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist/assets
cp index.html style.css puzzle.mjs game.mjs playgama-bridge-config.json dist/
cp assets/* dist/assets/
cp qa/soundfont-copyright.txt qa/GPL-2.txt dist/assets/
cp CREDITS.txt dist/
rm -f tideglass-1.0.0.zip
(cd dist && zip -q -r ../tideglass-1.0.0.zip .)
