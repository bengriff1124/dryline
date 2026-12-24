#!/bin/bash
# usage: tools/bake/pack.sh DIR  (DIR holds the baked webp files) -> data/data_land.js
cd "$(dirname "$0")/../.." && python3 - "$1" <<'P'
import base64,sys
d=sys.argv[1]
f=['ground_a','ground_b','props_a','props_b','plants_rgb','plants_a']
s='// baked by tools/bake (bake_ground.py, bake_plants.py)\nconst LANDTEX={'+',\n'.join(k+":'data:image/webp;base64,"+base64.b64encode(open(f'{d}/{k}.webp','rb').read()).decode()+"'" for k in f)+'};\n'
open('data/data_land.js','w').write(s);print(len(s)//1024,'KB')
P
