#!/usr/bin/env python3
"""Build data/data_rigs.js.  python3 tools/rigs/build.py [name ...]  (no names: everything; parts are cached in /tmp/rigs_cache)"""
import sys, os, json, time, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
from kit import *
import parts
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); CACHE = '/tmp/rigs_cache'; os.makedirs(CACHE, exist_ok=True)
JOBS = {'mudcat': ('mudcat', 'mudcat'), 'w_mudcat': ('mudcat', 'wheel_mudcat'), 'hopper': ('hopper', 'hopper'), 'w_hopper': ('hopper', 'wheel_hopper'), 'skillet': ('skillet', 'skillet'), 'w_skillet': ('skillet', 'wheel_skillet'), 'kingfisher': ('kingfisher', 'kingfisher'), 'w_kingfisher': ('kingfisher', 'wheel_kingfisher'),
 'sedan': ('traffic', 'sedan'), 'suv': ('traffic', 'suv'), 'pickup': ('traffic', 'pickup'), 'semi': ('traffic', 'semi'), **{'w_'+n: ('traffic', 'w_'+n) for n in ('sedan', 'suv', 'pickup', 'semi', 'dual')}}
def wheel_dirt(V, N, a, c0):
    r = np.hypot(V[:, 1], V[:, 2]); R = r.max(); return .28+.5*(1-a)+.35*ss(.62, .8, r/R)*ss(1., .93, r/R)
for n in sys.argv[1:] or list(JOBS):
    t = time.time(); f = getattr(importlib.import_module(JOBS[n][0]), JOBS[n][1])(); c, dirt = f if isinstance(f, tuple) else (f, lambda V, N, a: wheel_dirt(V, N, a, c0=f)); t1 = time.time()
    d = c.pack(n, dirt, ground=not n.startswith('w_'), rays=96); json.dump(d, open(f'{CACHE}/{n}.json', 'w')); print('   model %.1fs bake %.1fs' % (t1-t, time.time()-t1))
out = {n: json.load(open(f'{CACHE}/{n}.json')) for n in JOBS if os.path.exists(f'{CACHE}/{n}.json')}
M = [[k]+v[:6]+[['paint', 'trim', 'glass'].index(v[6])] for k, v in parts.MATS.items()]
s = '// Vehicle models made by tools/rigs/build.py. Original designs, no third-party data.\nwindow.RIGDATA='+json.dumps(dict(mats=M, m=out), separators=(',', ':'))+';\n'
open(ROOT+'/data/data_rigs.js', 'w').write(s); print('data_rigs.js', round(len(s)/1024), 'KB')
