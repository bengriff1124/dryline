#!/usr/bin/env python3
"""Turns an OpenStreetMap export into a Dryline map.

  python3 tools/osm/convert.py NAME --day N FILE [FILE ...]      writes data/data_map_NAME.js

FILE is an .osm file (the Export button on openstreetmap.org), Overpass JSON, or .osm.pbf (needs `pip install osmium`).
Several files are merged, so an area that is too big for one export can be saved in parts. N is the chase day, 1 to 4.
Other options: --bbox WEST,SOUTH,EAST,NORTH (only needed for Overpass JSON), --out FOLDER, --picture FILE.png (needs pillow).

The game draws roads on a one-mile grid of section lines. Every road between two crossings may be missing and may bend up to a
third of a mile off its line. This program finds the grid in the data, decides for each stretch whether a road runs along it, and
keeps its class, name, number and bends. It prints what did not fit. Creeks, lakes, railways, woods and towns keep their real places."""
import sys,os,json,math,argparse,xml.etree.ElementTree as ET
from collections import defaultdict,Counter

MILE=1609.344; S=420.0       # one section: a mile on the ground, 420 m in the game
REACH=1/3                    # how far a road may lie from its section line, in sections
SAMP=[.06+.11*q for q in range(9)]   # where along a section the roads are looked for
PAVED={'asphalt','paved','concrete','concrete:plates','concrete:lanes','chipseal'}
DIRT={'dirt','ground','earth','grass','mud','sand','grass_paver'}

# ---------------------------------------------------------------- reading
def read_xml(f,db):
    for ev,e in ET.iterparse(f,events=('end',)):
        if e.tag=='bounds': db['bounds'].append(tuple(float(e.get(k)) for k in('minlon','minlat','maxlon','maxlat')))
        elif e.tag=='node':
            i=int(e.get('id'));db['nodes'][i]=(float(e.get('lon')),float(e.get('lat')));t={k.get('k'):k.get('v') for k in e.iter('tag')}
            if t: db['points'][i]=t
            e.clear()
        elif e.tag=='way':
            db['ways'][int(e.get('id'))]=([int(n.get('ref')) for n in e.iter('nd')],{k.get('k'):k.get('v') for k in e.iter('tag')});e.clear()
        elif e.tag=='relation':
            db['rels'][int(e.get('id'))]=([(m.get('type'),int(m.get('ref')),m.get('role')) for m in e.iter('member')],{k.get('k'):k.get('v') for k in e.iter('tag')});e.clear()
def read_json(f,db):
    d=json.load(open(f,encoding='utf-8'))
    if 'elements' not in d: sys.exit(f'{f}: this JSON is not from Overpass (no "elements").')
    for e in d['elements']:
        t=e.get('tags') or {};i=e['id']
        if e['type']=='node':
            db['nodes'][i]=(e['lon'],e['lat'])
            if t: db['points'][i]=t
        elif e['type']=='way':
            if 'geometry' in e and 'nodes' not in e: e['nodes']=[-(i*10000+k) for k in range(len(e['geometry']))]
            if 'geometry' in e:
                for n,g in zip(e['nodes'],e['geometry']):
                    if g: db['nodes'].setdefault(n,(g['lon'],g['lat']))
            db['ways'][i]=(e.get('nodes',[]),t)
        elif e['type']=='relation': db['rels'][i]=([(m['type'],m['ref'],m.get('role','')) for m in e.get('members',[])],t)
def read_pbf(f,db):
    try: import osmium
    except ImportError: sys.exit('Reading .pbf files needs one more package: pip install osmium')
    class H(osmium.SimpleHandler):
        def node(s,n):
            db['nodes'][n.id]=(n.location.lon,n.location.lat)
            if len(n.tags): db['points'][n.id]={t.k:t.v for t in n.tags}
        def way(s,w): db['ways'][w.id]=([n.ref for n in w.nodes],{t.k:t.v for t in w.tags})
        def relation(s,r): db['rels'][r.id]=([({'n':'node','w':'way','r':'relation'}[m.type],m.ref,m.role) for m in r.members],{t.k:t.v for t in r.tags})
    H().apply_file(f)
    try:
        b=osmium.io.Reader(f).header().box()
        if b.valid(): db['bounds'].append((b.bottom_left.lon,b.bottom_left.lat,b.top_right.lon,b.top_right.lat))
    except Exception: pass
def read(files):
    db=dict(nodes={},ways={},rels={},points={},bounds=[])
    for f in files:
        if not os.path.exists(f): sys.exit('No such file: '+f)
        head=open(f,'rb').read(200).lstrip()
        if f.endswith('.pbf'): read_pbf(f,db)
        elif head[:1]==b'{': read_json(f,db)
        elif head[:1]==b'<': read_xml(f,db)
        else: sys.exit(f'{f}: neither .osm XML, Overpass JSON nor .osm.pbf')
    return db

# ---------------------------------------------------------------- what a road is
def road_class(t):
    h=t.get('highway');s=(t.get('surface') or '').split(';')[0]
    if t.get('access') in('private','no') or t.get('area')=='yes': return 0
    if h in('motorway','trunk','primary','secondary'): return 4
    if h=='tertiary': return 2 if s and s not in PAVED else 3
    if h in('unclassified','residential','road'): return 3 if s in PAVED else 1 if s in DIRT else 2
    if h=='track': return 1
    return 0
def label(t):
    """name and shield of a road: (text, number, kind)"""
    ref=(t.get('ref') or '').split(';')[0].strip();name=(t.get('name') or '').strip();n=''.join(c for c in ref if c.isdigit())
    if ref and n and road_class(t)==4 or ref[:3] in('US ','I '):
        kind='us' if ref.upper().startswith(('US','I')) else 'st'
        return (name or ('US Highway ' if kind=='us' else 'Highway ')+n,n+(ref.split()[-1] if ref.split()[-1].isalpha() and len(ref.split()[-1])==1 else ''),kind)
    if ref and n and not name: return (ref,n if len(n)<4 else '', 'co' if len(n)<4 else '')
    return (name or ref,'','')

# ---------------------------------------------------------------- small geometry
def simplify(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((p[i][0]-a[0])*dy-(p[i][1]-a[1])*dx)/l if l>1e-9 else math.hypot(p[i][0]-a[0],p[i][1]-a[1])
        if d>m: m,k=d,i
    return simplify(p[:k+1],e)[:-1]+simplify(p[k:],e) if m>e else [a,b]
def join(lines):
    """ways that share an end become one line"""
    lines=[list(l) for l in lines if len(l)>1];ends=defaultdict(list)
    for i,l in enumerate(lines): ends[l[0]].append(i);ends[l[-1]].append(i)
    used=set();out=[]
    for i,l in enumerate(lines):
        if i in used: continue
        used.add(i);l=list(l)
        for _ in(0,1):
            while True:
                n=[k for k in ends[l[-1]] if k not in used]
                if len(n)!=1 or l[0]==l[-1]: break
                used.add(n[0]);m=lines[n[0]];l+=m[1:] if m[0]==l[-1] else m[::-1][1:]
            l.reverse()
        out.append(l)
    return out
def clip_line(p,w,h):
    """the parts of a line inside the map"""
    out=[];cur=[];ins=lambda q:0<=q[0]<=w and 0<=q[1]<=h
    def cut(a,b):
        t0,t1=0.,1.;d=(b[0]-a[0],b[1]-a[1])
        for k,m in((0,w),(1,h)):
            if abs(d[k])<1e-12:
                if not 0<=a[k]<=m: return None
                continue
            u,v=sorted(((0-a[k])/d[k],(m-a[k])/d[k]));t0,t1=max(t0,u),min(t1,v)
        return None if t0>=t1 else ((a[0]+d[0]*t0,a[1]+d[1]*t0),(a[0]+d[0]*t1,a[1]+d[1]*t1))
    for a,b in zip(p,p[1:]):
        c=cut(a,b)
        if not c:
            if cur: out.append(cur);cur=[]
            continue
        if not cur: cur=[c[0]]
        cur.append(c[1])
        if not ins(b): out.append(cur);cur=[]
    if cur: out.append(cur)
    return [q for q in out if len(q)>1]
def clip_poly(p,w,h):
    for ax,lim,keep in((0,0,1),(0,w,-1),(1,0,1),(1,h,-1)):
        o=[]
        for i in range(len(p)):
            a,b=p[i-1],p[i];ia,ib=(a[ax]-lim)*keep>=0,(b[ax]-lim)*keep>=0
            if ia!=ib: t=(lim-a[ax])/(b[ax]-a[ax]);o.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
            if ib: o.append(b)
        p=o
        if not p: break
    return p
area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def inside(p,x,y):
    f=False
    for i in range(len(p)):
        a,b=p[i-1],p[i]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: f=not f
    return f

# ---------------------------------------------------------------- finding the section grid
def find_grid(segs):
    """segs: (x0,y0,x1,y1) in metres. Returns the turn of the grid and, for each direction, spacing, first line and how clearly it shows (0 to 1)"""
    hist=Counter()
    for x0,y0,x1,y1 in segs:
        l=math.hypot(x1-x0,y1-y0);a=math.degrees(math.atan2(y1-y0,x1-x0));d=(a+45)%90-45
        if l>40 and abs(d)<6: hist[round(d*10)]+=l
    if not hist: return None
    best=max(hist,key=lambda k:hist[k-1]+hist[k]*1.5+hist[k+1]);w=[(k/10,hist[k]) for k in range(best-3,best+4)];rot=sum(a*b for a,b in w)/sum(b for _,b in w);r=math.radians(-rot);c,s=math.cos(r),math.sin(r);out=[]
    for ax in(0,1):  # 0: north-south roads give the x lines, 1: east-west roads give the y lines
        pts=[]
        for x0,y0,x1,y1 in segs:
            X0,Y0,X1,Y1=x0*c-y0*s,x0*s+y0*c,x1*c-y1*s,x1*s+y1*c;dx,dy=abs(X1-X0),abs(Y1-Y0);l=math.hypot(dx,dy)
            if l>30 and (dx if ax==0 else dy)<l*.05: pts.append(((X0+X1)/2 if ax==0 else (Y0+Y1)/2,l))
        W=sum(l for _,l in pts) or 1;b=(0,MILE,0)
        for k in range(-12,13):
            P=MILE*(1+k*.0005);re=sum(l*math.cos(2*math.pi*v/P) for v,l in pts);im=sum(l*math.sin(2*math.pi*v/P) for v,l in pts);q=math.hypot(re,im)/W
            if q>b[0]+(.004 if b[1]==MILE else 0): b=(q,P,(math.atan2(im,re)/(2*math.pi)*P)%P)
        out.append(b)
    return rot,(c,s),out

# ---------------------------------------------------------------- roads onto the grid
def fit_roads(roads,nx,nz):
    """roads: [(points in sections, class, label)]. For each stretch of each line: the best run of road along it"""
    hits=defaultdict(list)          # (axis, line, stretch, sample) -> [(offset, class, label, road number)]
    total=0.
    for ri,(p,cls,lab) in enumerate(roads):
        for a,b in zip(p,p[1:]):
            for ax in(0,1):         # 0: along x (east-west rows), 1: along z (north-south columns)
                a0,a1,b0,b1=(a[0],a[1],b[0],b[1]) if ax==0 else (a[1],a[0],b[1],b[0]);d=b0-a0
                if abs(d)<1e-9 or abs(b1-a1)>abs(d)*1.05: continue
                lo,hi=sorted((a0,b0));n=nx if ax==0 else nz
                for q in range(math.floor(lo),math.floor(hi)+1):
                    for si,u in enumerate(SAMP):
                        t=q+u
                        if not lo<=t<hi: continue
                        v=a1+(b1-a1)*(t-a0)/d;k=round(v)
                        if abs(v-k)<=REACH: hits[ax,k,q,si].append((v-k,cls,lab,ri))
    fit={}
    for ax in(0,1):
        L,Q=(nz,nx) if ax==0 else (nx,nz)
        for k in range(L):
            for q in range(Q-1):
                cols=[hits.get((ax,k,q,s),[]) for s in range(9)]
                if sum(1 for c in cols if c)<8: continue
                best=None
                for s0 in(0,1):
                    for h in cols[s0]:
                        run=[(s0,h)];miss=s0
                        for s in range(s0+1,9):
                            o=run[-1][1][0];c=[x for x in cols[s] if abs(x[0]-o)<.11*(s-run[-1][0])+.02]
                            if not c: miss+=1;continue
                            run.append((s,min(c,key=lambda x:abs(x[0]-o)-(.02 if x[1]==h[1] else 0))))
                        if miss>1: continue
                        cl=Counter(x[1] for _,x in run).most_common(1)[0][0];sc=cl*.35-miss*.5-abs(sum(x[0] for _,x in run)/len(run))*2.2
                        if best is None or sc>best[0]: best=(sc,cl,run)
                if best: fit[ax,k,q]=dict(cls=best[1],run=[(SAMP[s],h[0]) for s,h in best[2]],lab=Counter(h[2] for _,h in best[2] if h[2][0]).most_common(1)[0][0] if any(h[2][0] for _,h in best[2]) else ('','',''),roads={h[3] for _,h in best[2]})
    return fit

def herm(a,m,b,n,u): v=1-u;return a*v*v*(1+2*u)+b*u*u*(1+2*v)+(m*v-n*u)*u*v
def convert(db,bbox=None,log=print):
    b=bbox or (min(q[0] for q in db['bounds']),min(q[1] for q in db['bounds']),max(q[2] for q in db['bounds']),max(q[3] for q in db['bounds'])) if (bbox or db['bounds']) else None
    way_pts=lambda w:[n for n in w[0] if n in db['nodes']]
    if not b:
        p=sorted(db['nodes'][n] for w in db['ways'].values() if road_class(w[1]) for n in way_pts(w));y=sorted(q[1] for q in p)
        if len(p)<20: sys.exit('There are hardly any roads in this file.')
        b=(p[len(p)//50][0],y[len(y)//50],p[-len(p)//50][0],y[-len(y)//50]);log('No bounds in the file; using the area where the roads are. Give --bbox to set it yourself.')
    lon0,lat0=(b[0]+b[2])/2,(b[1]+b[3])/2;kx=111320*math.cos(math.radians(lat0))*1.0012;ky=111132-559*math.cos(2*math.radians(lat0))   # metres per degree, good to about 0.1% here
    M=lambda n:((db['nodes'][n][0]-lon0)*kx,-(db['nodes'][n][1]-lat0)*ky)     # x east, y south, as in the game
    rw=[(way_pts(w),road_class(w[1]),label(w[1]),w[1]) for w in db['ways'].values() if road_class(w[1])];rw=[r for r in rw if len(r[0])>1]
    segs=[(*M(p),*M(q)) for r in rw for p,q in zip(r[0],r[0][1:])]
    g=find_grid(segs)
    if not g: sys.exit('No straight section roads were found. This area does not suit the game.')
    rot,(c,s),((qx,Px,x0),(qz,Pz,z0))=g;log(f'Section grid: turned {rot:+.2f} degrees, lines {Px:.0f} m and {Pz:.0f} m apart, clearness {qx*100:.0f}% north-south, {qz*100:.0f}% east-west')
    if min(qx,qz)<.35: log('  Warning: the mile grid is weak here. Expect many roads to be left out. Flat farm country works best.')
    def U(m): x,y=m;return((x*c-y*s-x0)/Px,(x*s+y*c-z0)/Pz)                  # to sections, before the shift to the first line
    cor=[U(((lo-lon0)*kx,-(la-lat0)*ky)) for lo in(b[0],b[2]) for la in(b[1],b[3])];cx=sorted(p[0] for p in cor);cz=sorted(p[1] for p in cor)
    j0,j1,i0,i1=math.ceil(cx[1]-.02),math.floor(cx[2]+.02),math.ceil(cz[1]-.02),math.floor(cz[2]+.02);nx,nz=j1-j0+1,i1-i0+1
    if nx<6 or nz<6: sys.exit(f'The area is only {nx} by {nz} miles. Export at least 8 by 8 miles, better 20 by 20.')
    if max(nx,nz)>64: sys.exit(f'The area is {nx} by {nz} miles. 64 is the most the game takes.')
    P=lambda n:(lambda q:(q[0]-j0,q[1]-i0))(U(M(n)))
    log(f'Map: {nx} by {nz} sections')
    roads=[([P(n) for n in r[0]],r[1],r[2]) for r in rw];fit=fit_roads(roads,nx,nz)
    # ---- a numbered highway that cuts across the grid is kept as steps along the section lines, so that the route stays whole
    used=set();[used.update(f['roads']) for f in fit.values()];steps=0;byref=defaultdict(list)
    for ri,r in enumerate(roads):
        if r[1]==4 and r[2][1]: byref[r[2]].append(rw[ri][0])
    for lab,ls in byref.items():
        for l in join(ls):
            pts=[P(n) for n in l];walk=[]
            for a,b_ in zip(pts,pts[1:]):
                m=max(1,int(math.hypot(b_[0]-a[0],b_[1]-a[1])/.05))
                for q in range(m):
                    x,z=a[0]+(b_[0]-a[0])*q/m,a[1]+(b_[1]-a[1])*q/m;n=(round(x),round(z))
                    if 0<=n[0]<nx and 0<=n[1]<nz and max(abs(x-n[0]),abs(z-n[1]))<.45 and (not walk or walk[-1]!=n): walk.append(n)
            for a,b_ in zip(walk,walk[1:]):
                if abs(a[0]-b_[0])>1 or abs(a[1]-b_[1])>1: continue
                corner=[(b_[0],a[1]),(a[0],b_[1])] if a[0]!=b_[0] and a[1]!=b_[1] else [None]
                def edges(k): return [q for q in((a,k),(k,b_))] if k else [(a,b_)]
                key=lambda e:(0,e[0][1],min(e[0][0],e[1][0])) if e[0][1]==e[1][1] else (1,e[0][0],min(e[0][1],e[1][1]))
                k=max(corner,key=lambda k:sum(key(e) in fit for e in edges(k)))
                for e in edges(k):
                    q=key(e)
                    if q not in fit: fit[q]=dict(cls=4,run=[(u,0.) for u in SAMP],lab=lab,roads=set(),step=1);steps+=1
                    elif fit[q]['cls']<4: fit[q]['cls']=4;fit[q]['lab']=lab;steps+=1
    # ---- offsets and slopes at the crossings
    n=nx*nz;off=[[0.]*n,[0.]*n];slo=[[0.]*n,[0.]*n];res=[];jogs=0
    for ax in(0,1):
        L,Q=(nz,nx) if ax==0 else (nx,nz);I=lambda k,q:(k*nx+q) if ax==0 else (q*nx+k)
        for k in range(L):
            known={}
            for q in range(Q):
                v=[]
                for f,u0,sg in((fit.get((ax,k,q-1)),1,-1),(fit.get((ax,k,q)),0,1)):
                    if not f: continue
                    r=f['run'] if sg>0 else f['run'][::-1];(u1,o1),(u2,o2)=r[0],r[2];m=(o2-o1)/(u2-u1);v.append((max(-REACH,min(REACH,o1+m*(u0-u1))),m))
                if v: known[q]=(sum(x[0] for x in v)/len(v),sum(x[1] for x in v)/len(v) if len(v)==1 or abs(v[0][0]-v[1][0])<.012 else 0.);jogs+=len(v)==2 and abs(v[0][0]-v[1][0])>=.03
            ks=sorted(known)
            for q in range(Q):
                if q in known: o,m=known[q]
                elif ks: # no road here: the empty line runs evenly between its neighbours
                    a=max((x for x in ks if x<q),default=None);z=min((x for x in ks if x>q),default=None);o=known[a if z is None else z][0] if a is None or z is None else known[a][0]+(known[z][0]-known[a][0])*(q-a)/(z-a);m=0
                else: o=m=0.
                off[ax][I(k,q)]=o;slo[ax][I(k,q)]=max(-.42,min(.42,m))
            for q in range(Q-1):
                f=fit.get((ax,k,q))
                if f and not f.get('step'):
                    A,B=I(k,q),I(k,q+1);res+=[abs(herm(off[ax][A],slo[ax][A],off[ax][B],slo[ax][B],u)-o) for u,o in f['run']]
    # ---- classes as rows of digits, closed into a ring so that the map can repeat
    E=[[0]*nx for _ in range(nz)];Z=[[0]*nx for _ in range(nz)];lab={}
    for (ax,k,q),f in fit.items():
        if ax==0: E[k][q]=f['cls'];lab[0,k,q]=f['lab']
        else: Z[q][k]=f['cls'];lab[1,q,k]=f['lab']
    for i in range(nz): E[i][nx-1]=min(E[i][nx-2],E[i][0]);lab[0,i,nx-1]=lab.get((0,i,nx-2),('','',''))
    for j in range(nx): Z[nz-1][j]=min(Z[nz-2][j],Z[0][j]);lab[1,nz-1,j]=lab.get((1,nz-2,j),('','',''))
    # ---- keep the largest connected piece
    par=list(range(n))
    def root(a):
        while par[a]!=a: par[a]=par[par[a]];a=par[a]
        return a
    ed=[(0,i,j,i*nx+j,i*nx+(j+1)%nx) for i in range(nz) for j in range(nx) if E[i][j]]+[(1,i,j,i*nx+j,((i+1)%nz)*nx+j) for i in range(nz) for j in range(nx) if Z[i][j]]
    for e in ed: par[root(e[3])]=root(e[4])
    if not ed: sys.exit('No road fits the grid here.')
    main=Counter(root(e[3]) for e in ed).most_common(1)[0][0];lost=0
    for e in ed:
        if root(e[3])!=main: (E if e[0]==0 else Z)[e[1]][e[2]]=0;lost+=1
    # ---- names
    names=[None];no={('','',''):0};ne=[0]*n;ns=[0]*n
    for (ax,i,j),l in lab.items():
        if not (E if ax==0 else Z)[i][j] or not l[0]: continue
        if l not in no: no[l]=len(names);names.append({'t':l[0],**({'r':l[1],'k':l[2]} if l[1] else {})})
        (ne if ax==0 else ns)[i*nx+j]=no[l]
    # ---- water, rails, woods, towns
    G=lambda p:[round(v*S,1) for q in p for v in q];lines=lambda ws:[[P(n) for n in l] for l in join(ws)]
    tagged=lambda f:[(way_pts(w),w[1]) for w in db['ways'].values() if f(w[1])]
    groups=defaultdict(list)
    for w,t in tagged(lambda t:t.get('waterway') in('river','stream','canal') and t.get('tunnel') in(None,'no')):
        if t.get('name') or t['waterway']!='stream': groups[t.get('name',''),t['waterway'],t.get('width','')].append(w)
    creeks=[]
    for (nm,kind,wd),ws in groups.items():
        try: half=max(2.2,min(14,float(wd.split()[0])/2))
        except (ValueError,IndexError): half={'river':8,'canal':3,'stream':3.4}[kind]
        for l in lines(ws):
            for p in clip_line(simplify(l,.006),nx,nz):
                if sum(math.dist(a,b_) for a,b_ in zip(p,p[1:]))>.4: creeks.append({'n':nm,'w':half,'p':G(dense(p))})
    polys=[]
    def poly_ways(f):
        for w,t in tagged(f):
            if len(w)>3 and w[0]==w[-1]: yield [P(n) for n in w[:-1]],t
        for mem,t in db['rels'].values():
            if f(t): 
                for l in join([way_pts(db['ways'][r]) for ty,r,ro in mem if ty=='way' and ro in('outer','') and r in db['ways']]):
                    if len(l)>3 and l[0]==l[-1]: yield [P(n) for n in l[:-1]],t
    lakes=[]
    for p,t in poly_ways(lambda t:t.get('natural')=='water' or t.get('landuse')=='reservoir' or t.get('waterway')=='riverbank'):
        p=clip_poly(p,nx,nz)
        if len(p)>2 and area(p)*S*S>900: lakes.append((area(p),{'n':t.get('name',''),'p':G(simplify(p+[p[0]],.004)[:-1])}))
    lakes=[l for _,l in sorted(lakes,key=lambda q:-q[0])[:70] if len(l['p'])>=6]
    rail=[]
    rg=defaultdict(list)
    for w,t in tagged(lambda t:t.get('railway')=='rail' and not t.get('service')): rg[t.get('name','')].append(w)
    for nm,ws in rg.items():
        for l in lines(ws):
            for p in clip_line(simplify(l,.002),nx,nz):
                if sum(math.dist(a,b_) for a,b_ in zip(p,p[1:]))>.5: rail.append({'n':nm,'p':G(dense(p))})
    rows=[{'p':G(p)} for l in lines([w for w,_ in tagged(lambda t:t.get('natural')=='tree_row')]) for p in clip_line(simplify(l,.01),nx,nz)]
    def cover(f,share):
        pp=[p for p,_ in poly_ways(f)];bb=[(min(q[0] for q in p),max(q[0] for q in p),min(q[1] for q in p),max(q[1] for q in p)) for p in pp];o=[]
        for i in range(nz):
            for j in range(nx):
                near=[p for p,k in zip(pp,bb) if k[0]<j+1 and k[1]>j and k[2]<i+1 and k[3]>i]
                if near and sum(any(inside(p,j+.1+.2*a,i+.1+.2*q) for p in near) for a in range(5) for q in range(5))>=25*share: o.append([i,j])
        return o
    woods=cover(lambda t:t.get('landuse')=='forest' or t.get('natural')=='wood',.4);grass=cover(lambda t:t.get('landuse') in('meadow','grass') or t.get('natural') in('grassland','scrub','heath'),.6)
    leg=lambda i,j:(E[i][j] and 1)+(Z[i][j] and 1);towns=[];full=set()
    order={'city':0,'town':1,'village':2,'hamlet':3}
    for i_,t in sorted(((k,t) for k,t in db['points'].items() if t.get('place') in order and t.get('name')),key=lambda q:(order[q[1]['place']],q[1]['name'])):
        x,z=P(i_)
        if not(0<=x<nx and 0<=z<nz): continue
        cand=[(i%nz,j%nx) for i in range(math.floor(z-.5),math.floor(z-.5)+2) for j in range(math.floor(x-.5),math.floor(x-.5)+2)]
        cand=[k for k in cand if k not in full and leg(*k)==2]
        if not cand: continue
        k=max(cand,key=lambda k:E[k[0]][k[1]]+Z[k[0]][k[1]]-2*math.hypot(k[1]+.35-x,k[0]+.3-z));pop=''.join(ch for ch in t.get('population','') if ch.isdigit());full.add(k);towns.append({'n':t['name'],'i':k[0],'j':k[1],**({'pop':int(pop)} if pop else {})})
    # ---- report
    used=set();[used.update(f['roads']) for f in fit.values()];tot=defaultdict(float);miss=defaultdict(float);big=defaultdict(float)
    for ri,(p,cl,l) in enumerate(roads):
        for part in clip_line(p,nx-1,nz-1):
            for a,b_ in zip(part,part[1:]):
                d=math.dist(a,b_);tot[cl]+=d
                mx,mz=(a[0]+b_[0])/2,(a[1]+b_[1])/2;ok=False
                for ax,(t_,v) in enumerate(((mx,mz),(mz,mx))):
                    f=fit.get((ax,round(v),math.floor(t_)))
                    if f and ri in f['roads'] and abs(v-round(v))<=REACH+.02: ok=True
                if not ok:
                    miss[cl]+=d
                    if l[0]: big[l[0]]+=d
    KIND={4:'highways',3:'paved county roads',2:'gravel roads',1:'dirt roads'};log('Roads that found a place on the grid:')
    for cl in(4,3,2,1):
        if tot[cl]: log(f'  {KIND[cl]:19s}{tot[cl]-miss[cl]:6.0f} of {tot[cl]:.0f} miles')
    res.sort()
    if res: log(f'  Bends are followed to within {res[len(res)//2]*MILE:.0f} m for half of the places, {res[int(len(res)*.95)]*MILE:.0f} m for 95% of them (on the real ground)')
    log(f'  {steps} stretches of highway were drawn as steps because the real road cuts across the sections; {jogs} sharp jogs were rounded; {lost} stretches with no way in were dropped')
    if big: log('  Left out most: '+', '.join(f'{k} ({v:.0f} mi)' for k,v in sorted(big.items(),key=lambda q:-q[1])[:6]))
    deg=[bool(E[i][j])+bool(E[i][j-1])+bool(Z[i][j])+bool(Z[i-1][j]) for i in range(nz) for j in range(nx)];log(f'Crossings: {sum(d>2 for d in deg)}, dead ends: {deg.count(1)}, empty corners: {deg.count(0)} of {n}')
    log(f'Land: {len(creeks)} creeks, {len(lakes)} lakes, {len(rail)} rail lines, {len(woods)} wooded and {len(grass)} grassy sections, {len(rows)} tree rows. Towns: '+(', '.join(t["n"] for t in towns) or 'none'))
    paved=sum(v>2 for r in E+Z for v in r)
    if paved<8: log('  Warning: hardly any paved road. The chase starts on one, so pick an area with a highway.')
    if deg.count(0)>n*.45: log('  Warning: nearly half of the area has no roads. It may be dull to drive; pick a more settled part.')
    sm=lambda a,d:[round(v,d) if v else 0 for v in a]
    return {'v':1,'src':'osm','nx':nx,'nz':nz,'e':[''.join(map(str,r)) for r in E],'s':[''.join(map(str,r)) for r in Z],'oz':sm([v*S for v in off[0]],1),'ox':sm([v*S for v in off[1]],1),'mz':sm(slo[0],4),'mx':sm(slo[1],4),
        'names':names,'ne':ne,'ns':ns,'creeks':creeks,'lakes':lakes,'rail':rail,'towns':towns,'woods':woods,'grass':grass,'rows':rows},dict(res=res,tot=dict(tot),miss=dict(miss),steps=steps,jogs=jogs,rot=rot,clear=(qx,qz))
def dense(p,m=.15):
    """no piece longer than 63 m in the game, so that things along it can be found by their distance"""
    o=[p[0]]
    for a,b in zip(p,p[1:]):
        k=max(1,math.ceil(math.dist(a,b)/m));o+=[(a[0]+(b[0]-a[0])*q/k,a[1]+(b[1]-a[1])*q/k) for q in range(1,k+1)]
    return o

def picture(m,f):
    from PIL import Image,ImageDraw
    k=min(40,1400/max(m['nx'],m['nz']))/S;im=Image.new('RGB',(int(m['nx']*S*k),int(m['nz']*S*k)),'#e9e4d2');g=ImageDraw.Draw(im);R=lambda p:[v*k for v in p];nx,nz=m['nx'],m['nz']
    for i,j in m['grass']: g.rectangle(R([j*S,i*S,j*S+S,i*S+S]),fill='#dfe3bd')
    for i,j in m['woods']: g.rectangle(R([j*S,i*S,j*S+S,i*S+S]),fill='#bfd2a0')
    for o in m['lakes']: g.polygon(R(o['p']),fill='#6fa8d6')
    for o in m['creeks']: g.line(R(o['p']),fill='#5b8fc0',width=2)
    C={1:('#b99a6a',1),2:('#8d8a80',2),3:('#444',2),4:('#c0392b',4)}
    for want in(1,2,3,4):
        for i in range(nz):
            for j in range(nx):
                for ax,cl in((0,int(m['e'][i][j])),(1,int(m['s'][i][j]))):
                    if cl!=want or (j if ax==0 else i)==(nx if ax==0 else nz)-1: continue
                    A=i*nx+j;B=A+1 if ax==0 else A+nx;o,s=(m['oz'],m['mz']) if ax==0 else (m['ox'],m['mx']);p=[]
                    for q in range(13): u=q/12;v=herm(o[A],s[A]*S,o[B],s[B]*S,u);p+=[(j+u)*S,i*S+v] if ax==0 else [j*S+v,(i+u)*S]
                    g.line(R(p),fill=C[cl][0],width=C[cl][1])
    for o in m['rail']: g.line(R(o['p']),fill='#111',width=1)
    for t in m['towns']: g.rectangle(R([t['j']*S,t['i']*S,t['j']*S+286,t['i']*S+216]),outline='#a03',width=2);g.text((t['j']*S*k+4,t['i']*S*k-12),t['n'],fill='#000')
    im.save(f)

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);a.add_argument('name');a.add_argument('files',nargs='+');a.add_argument('--day',type=int,required=True,choices=[1,2,3,4]);a.add_argument('--bbox');a.add_argument('--out');a.add_argument('--picture');A=a.parse_args()
    if not A.name.replace('_','').replace('-','').isalnum(): sys.exit('Use a plain name, such as smoky')
    m,_=convert(read(A.files),tuple(float(v) for v in A.bbox.split(',')) if A.bbox else None);m['name']=A.name
    out=os.path.join(A.out or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data'),f'data_map_{A.name}.js')
    with open(out,'w',encoding='utf-8') as f: f.write('// Made by tools/osm/convert.py. Map data (c) OpenStreetMap contributors, Open Database License 1.0: https://www.openstreetmap.org/copyright\n(window.DRY_MAPS=window.DRY_MAPS||{})['+str(A.day-1)+']='+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';\n')
    print(f'Wrote {os.path.normpath(out)} ({os.path.getsize(out)//1024} kB) for day {A.day}. Now run: bash tools/build.sh')
    if A.picture: picture(m,A.picture);print('Picture: '+A.picture)
