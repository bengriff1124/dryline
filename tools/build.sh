#!/bin/bash
# usage: tools/build.sh   (run inside a v2 working copy) -> dist/index.html + dist/data_*.js
set -eu
cd "$(dirname "$0")/.."
if [ ! -s data/data_rigs.js ]; then
  echo "Missing or empty data/data_rigs.js" >&2
  exit 1
fi
mkdir -p dist
rm -f dist/*
cp data/data_*.js dist/
python3 - <<'P'
import glob,os,subprocess
fail=lambda p:' onerror="window.DRY_FAIL=1"' if 'data_rigs' in p else '' # the game can do without the other files
parts=sorted(glob.glob('src/*'))
s=''.join(open(p).read() for p in parts)
d=''.join(f'<script src="{os.path.basename(p)}"{fail(p)}></script>\n' for p in sorted(glob.glob('data/data_*.js')) if 'data_land' not in p) # data_land.js is fetched later, by the page itself
s=s.replace('<!--DATA-->\n',d)
open('dist/index.html','w').write(s)
js=s.rsplit('<script>',1)[1].split('</script>')[0]
subprocess.run(['node','--check','-'],input=js,text=True,check=True)
P
