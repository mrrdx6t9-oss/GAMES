#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist;mkdir -p dist/assets
cp index.html style.css model.mjs scene.mjs game.mjs playgama-bridge-config.json playgama-bridge.js playgama-bridge-LICENSE.txt playgama-bridge-GPL-3.txt CREDITS.txt dist/
cp assets/* dist/assets/
python - <<'PY'
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
with ZipFile('parcel-and-pine-1.0.0.zip','w',compression=ZIP_DEFLATED,compresslevel=9) as z:
 for p in sorted(Path('dist').rglob('*')):
  if p.is_file():
   i=ZipInfo(p.relative_to('dist').as_posix(),(2026,12,23,0,0,0));i.compress_type=ZIP_DEFLATED;i.external_attr=0o100644<<16
   z.writestr(i,p.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile('parcel-and-pine-1.0.0.zip') as z:
 assert z.testzip() is None and 'index.html' in z.namelist()
print('Archive bytes:',Path('parcel-and-pine-1.0.0.zip').stat().st_size)
PY
