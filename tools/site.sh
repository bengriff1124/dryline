#!/bin/bash
# usage: tools/site.sh -> _site/ : the game as a public web page that installs like an app (used by GitHub Pages)
set -e
cd "$(dirname "$0")/.."; bash tools/build.sh; rm -rf _site; cp -r dist _site; cp site/* _site/; touch _site/.nojekyll
python3 - <<'P'
s=open('_site/index.html').read();a='<meta name="viewport"';assert a in s
s=s.replace(a,'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Dryline"><meta name="theme-color" content="#1f3140">\n'+a,1)
open('_site/index.html','w').write(s)
P
