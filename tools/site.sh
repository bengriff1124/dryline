#!/bin/bash
# usage: tools/site.sh -> _site/ : the game as a public web page that installs like an app (used by GitHub Pages)
set -e
cd "$(dirname "$0")/.."; bash tools/build.sh; rm -rf _site; cp -r dist _site; cp site/* tools/three.min.js _site/; touch _site/.nojekyll
python3 - <<'P'
import glob,hashlib,json,os
s=open('_site/index.html').read();a='<meta name="viewport"';assert a in s
three='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';assert three in s
s=s.replace(three,'three.min.js') # same file, kept with the game so that it works offline
s=s.replace(a,'<script src="install.js"></script><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Dryline"><meta name="theme-color" content="#1f3140">\n'+a,1)
open('_site/index.html','w').write(s)
files=sorted(os.path.relpath(f,'_site') for f in glob.glob('_site/*')+glob.glob('_site/maps/*') if os.path.isfile(f) and not f.endswith('/sw.js'))
w=open('_site/sw.js').read();h=hashlib.sha256(w.encode())
for f in files:h.update(f.encode()+open('_site/'+f,'rb').read())
open('_site/sw.js','w').write(w.replace('@VER@',h.hexdigest()[:12]).replace('@FILES@',json.dumps(files)))
P
