#!/usr/bin/env python3
"""tools/usmap/make.py FOLDER : draws data/data_usmap.js, the state lines, rivers and lakes behind the weather map.
FOLDER holds three files from Natural Earth (public domain, github.com/nvkelso/natural-earth-vector, folder geojson):
ne_10m_admin_1_states_provinces_lakes.geojson, ne_10m_rivers_lake_centerlines.geojson, ne_10m_rivers_north_america.geojson and ne_10m_lakes.geojson."""
import sys,os,json,math
D=sys.argv[1];W,S,E,N=-114.,29.5,-79.,51.
def load(n):
    for e in('.geojson','.json'):
        if os.path.exists(f'{D}/{n}{e}'): return json.load(open(f'{D}/{n}{e}'))['features']
    sys.exit('Missing '+n)
def parts(g):
    t,c=g['type'],g['coordinates'];return [c] if t=='LineString' else c if t in('MultiLineString','Polygon') else [r for p in c for r in p]
def simp(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((p[i][0]-a[0])*dy-(p[i][1]-a[1])*dx)/l if l>1e-9 else math.dist(p[i],a)
        if d>m: m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
def runs(p):
    o=[];c=[]
    for q in p:
        if W<q[0]<E and S<q[1]<N: c.append(q)
        elif c: o.append(c);c=[]
    if c: o.append(c)
    return [r for r in o if len(r)>1]
flat=lambda p:[round(v,2) for q in p for v in q[:2]]
sys.setrecursionlimit(9000)
# state lines: each piece once, although two states share it
seen=set();lines=[]
for f in load('ne_10m_admin_1_states_provinces_lakes'):
    if f['properties'].get('iso_a2') not in('US','CA','MX') or not f['geometry']: continue
    for r in parts(f['geometry']):
        cur=[]
        for a,b in zip(r,r[1:]):
            k=tuple(sorted((tuple(round(v,3) for v in a[:2]),tuple(round(v,3) for v in b[:2]))));ok=k not in seen and W<a[0]<E and S<a[1]<N;seen.add(k)
            if ok: cur=(cur or [a])+[b]
            elif cur: lines.append(cur);cur=[]
        if cur: lines.append(cur)
states=[flat(simp(l,.02)) for l in lines if sum(math.dist(a[:2],b[:2]) for a,b in zip(l,l[1:]))>.12]
KEEP={'Missouri','Mississippi','Arkansas','Red','Platte','North Platte','South Platte','Republican','Kansas','Smoky Hill','Canadian','Cimarron','James','Big Sioux','Des Moines','Iowa','Illinois','Ohio','Niobrara','Cheyenne','Loup','Wabash','Osage','Washita','North Canadian','White','Minnesota','Brazos','Pecos','Rio Grande','Colorado','Neosho','Cedar','Wisconsin','Tennessee','Rock'}
rivers=[]
for n in('ne_10m_rivers_lake_centerlines','ne_10m_rivers_north_america'):
    for f in load(n):
        p=f['properties'];nm=(p.get('name') or '').replace(' River','')
        if nm in KEEP and f['geometry']:
            for r in parts(f['geometry']): rivers+=[flat(simp(q,.03)) for q in runs(r) if len(q)>2]
lakes=[]
for f in load('ne_10m_lakes'):
    for r in parts(f['geometry'])[:1]:
        if any(W<q[0]<E and S<q[1]<N for q in r) and max(q[0] for q in r)-min(q[0] for q in r)>.35: lakes.append(flat(simp(r,.03)))
o='// Made by tools/usmap/make.py from Natural Earth, public domain.\nwindow.USMAP='+json.dumps({'states':states,'rivers':rivers,'lakes':lakes},separators=(',',':'))+';\n'
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/data_usmap.js');open(f,'w').write(o);print(len(states),len(rivers),len(lakes),len(o)//1024,'kB')
