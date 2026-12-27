#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
for file in index.html style.css game.mjs model.mjs art.mjs audio.mjs playgama-bridge.js playgama-bridge-config.json playgama-bridge-LICENSE.txt playgama-bridge-GPL-3.txt CREDITS.txt; do cp "$file" dist/; done
if [ -d assets ]; then cp -R assets dist/; fi
python - <<'PY'
from pathlib import Path
import zipfile
out=Path('kite-current-1.0.0-candidate.zip')
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in sorted(Path('dist').rglob('*')):
        if p.is_file():
            info=zipfile.ZipInfo(p.relative_to('dist').as_posix(),date_time=(2026,12,27,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
print(out,out.stat().st_size)
PY
