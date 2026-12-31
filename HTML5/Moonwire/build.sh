#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist; mkdir dist
for f in index.html style.css model.mjs game.mjs dial.mjs audio.mjs telemetry.mjs playgama-bridge.js playgama-bridge-config.json playgama-bridge-LICENSE.txt playgama-bridge-GPL-3.txt CREDITS.txt; do cp "$f" dist/; done
cp -r assets dist/
python3 - <<'PY'
from pathlib import Path
import zipfile,hashlib
p=Path('moonwire-1.0.0.zip')
with zipfile.ZipFile(p,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for f in sorted(Path('dist').rglob('*')):
  if f.is_file():z.writestr(zipfile.ZipInfo(f.relative_to('dist').as_posix(),(2026,12,31,0,0,0)),f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None
 assert 'index.html' in z.namelist()
 assert all(z.read(n)==Path('dist',n).read_bytes() for n in z.namelist())
 print(len(z.namelist()),p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
PY
