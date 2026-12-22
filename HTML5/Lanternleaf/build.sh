#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist/assets
cp index.html style.css model.mjs scene.mjs game.mjs playgama-bridge-config.json CREDITS.txt dist/
cp assets/* dist/assets/
# Package reproducibly with stable file order, timestamp, and compression. All runtime files only.
python - <<'PY'
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
root=Path('dist')
with ZipFile('lanternleaf-1.0.0.zip','w',compression=ZIP_DEFLATED,compresslevel=9) as z:
 for p in sorted(root.rglob('*')):
  if p.is_file():
   i=ZipInfo(p.relative_to(root).as_posix(),(2026,12,22,0,0,0));i.compress_type=ZIP_DEFLATED;i.external_attr=0o100644<<16
   z.writestr(i,p.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile('lanternleaf-1.0.0.zip') as z:
 assert 'index.html' in z.namelist() and z.testzip() is None
print('Archive bytes:',Path('lanternleaf-1.0.0.zip').stat().st_size)
PY
