#!/bin/bash
# usage: tools/build.sh   (run inside a v2 working copy) -> dist/index.html + dist/data_*.js
set -eu
cd "$(dirname "$0")/.."
if [ ! -s data/data_rigs.js ]; then
  echo "Missing or empty data/data_rigs.js" >&2
  exit 1
fi
mkdir -p dist
rm -rf dist/maps; rm -f dist/*
cp data/data_*.js dist/
mkdir -p dist/maps; cp data/maps/*.js dist/maps/ # roads of the real towns, fetched one at a time
python3 - <<'P'
import glob,os,subprocess
fail=lambda p:' onerror="window.DRY_FAIL=1"' if 'data_rigs' in p else '' # the game can do without the other files
parts=sorted(glob.glob('src/*'))
s=''.join(open(p).read() for p in parts)
d=''.join(f'<script src="{os.path.basename(p)}"{fail(p)}></script>\n' for p in sorted(glob.glob('data/data_*.js')) if 'data_land' not in p and 'data_folk' not in p) # these two are fetched later, by the page itself
s=s.replace('<!--DATA-->\n',d)
import json
assert '/*PLACES*/[]' in s;s=s.replace('/*PLACES*/[]',json.dumps(json.load(open('data/places.json')),ensure_ascii=False,separators=(',',':')))
open('dist/index.html','w').write(s)
js=s.rsplit('<script>',1)[1].split('</script>')[0]
subprocess.run(['node','--check','-'],input=js,text=True,check=True)
P
