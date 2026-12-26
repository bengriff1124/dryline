#!/usr/bin/env python3
"""Real maps for every town in data/places.json, from the Overture Maps open data (its roads and water come from OpenStreetMap).

  pip install pyarrow requests pillow
  python3 tools/osm/overture.py fetch  FOLDER             downloads what lies around the towns (a few minutes, about 100 MB)
  python3 tools/osm/overture.py make   FOLDER [town ...]  writes data/maps/<town>.js, and FOLDER/<town>.png to look at

Only the parts of the big files that touch a town are read. convert.py then fits the roads to the game's mile grid."""
import sys,os,io,re,json,math,time,struct,pickle,urllib.parse
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));sys.path.insert(0,HERE)
HOST='https://overturemaps-us-west-2.s3.amazonaws.com/';RELEASE='release/2026-12-16.0/';HALF=11.6 # miles from the town to each edge
LAYERS={'seg':('theme=transportation/type=segment','id,names,subtype,class,road_surface,routes,access_restrictions,geometry'),'water':('theme=base/type=water','id,names,subtype,class,geometry'),
        'div':('theme=divisions/type=division/','id,names,subtype,class,population,geometry'),'land':('theme=base/type=land/','id,names,subtype,class,geometry'),'use':('theme=base/type=land_use/','id,names,subtype,class,geometry')}
PLACES=json.load(open(ROOT+'/data/places.json',encoding='utf-8'))
def box(p): dy=HALF/69.;dx=HALF/(69.17*math.cos(math.radians(p['la'])));return(p['lo']-dx,p['la']-dy,p['lo']+dx,p['la']+dy)
BOX={p['id']:box(p) for p in PLACES}

# ---------------------------------------------------------------- download
def listing(pre):
    import requests
    tok='';o=[]
    while True:
        t=requests.get(HOST+'?list-type=2&prefix='+pre+('&continuation-token='+urllib.parse.quote(tok,safe='') if tok else ''),timeout=60).text;o+=[(k,int(s)) for k,s in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',t)];m=re.search(r'<NextContinuationToken>(.*?)</NextContinuationToken>',t)
        if not m: return o
        tok=m[1]
class Remote(io.RawIOBase):
    """a file on the server, read in pieces"""
    def __init__(s,k,n): import requests;s.u=HOST+k;s.n=n;s.p=0;s.S=requests.Session()
    def readable(s): return True
    def seekable(s): return True
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def tell(s): return s.p
    def read(s,n=-1):
        n=s.n-s.p if n<0 else min(n,s.n-s.p)
        if n<=0: return b''
        for t in range(6):
            try:
                r=s.S.get(s.u,headers={'Range':f'bytes={s.p}-{s.p+n-1}'},timeout=90)
                if r.status_code in(200,206) and len(r.content)==n: s.p+=n;return r.content
            except OSError: pass
            time.sleep(1.5*(t+1))
        raise IOError('The download keeps failing: '+s.u)
def part(a):
    import pyarrow as pa,pyarrow.parquet as pq
    k,n,cols=a;f=pq.ParquetFile(Remote(k,n));md=f.metadata;ix={md.schema.column(i).path:i for i in range(md.num_columns)};o=[];B=list(BOX.values())
    for g in range(md.num_row_groups):
        s={c:md.row_group(g).column(ix['bbox.'+c]).statistics for c in('xmin','xmax','ymin','ymax')}
        if not any(s['xmin'].min<b[2] and s['xmax'].max>b[0] and s['ymin'].min<b[3] and s['ymax'].max>b[1] for b in B): continue
        t=f.read_row_group(g,columns=['bbox']).column('bbox').combine_chunks();c=[t.field(q).to_numpy() for q in('xmin','xmax','ymin','ymax')];m=None
        for b in B: h=(c[0]<b[2])&(c[1]>b[0])&(c[2]<b[3])&(c[3]>b[1]);m=h if m is None else m|h
        if m.any(): o+=f.read_row_group(g,columns=cols.split(',')).filter(pa.array(m)).to_pylist()
    return o
def fetch(d):
    os.makedirs(d,exist_ok=True)
    for name,(path,cols) in LAYERS.items():
        with ProcessPoolExecutor(12) as ex: rows=[r for o in ex.map(part,[(k,n,cols) for k,n in listing(RELEASE+path)]) for r in o]
        pickle.dump(rows,open(f'{d}/{name}.pkl','wb'));print(name,len(rows),flush=True)

# ---------------------------------------------------------------- shapes to the form convert.py reads
def shape(b):
    """well-known binary -> list of (kind, points); kind: p point, l line, a outer ring"""
    e='<' if b[0]==1 else '>';out=[]
    def geo(o):
        t=struct.unpack_from(e+'I',b,o+1)[0]&0xff;o+=5
        def pts(o): n=struct.unpack_from(e+'I',b,o)[0];v=struct.unpack_from(e+f'{2*n}d',b,o+4);return[(v[2*i],v[2*i+1]) for i in range(n)],o+4+16*n
        if t==1: out.append(('p',[struct.unpack_from(e+'2d',b,o)]));return o+16
        if t==2: p,o=pts(o);out.append(('l',p));return o
        n=struct.unpack_from(e+'I',b,o)[0];o+=4
        if t==3:
            for i in range(n):
                p,o=pts(o)
                if i==0: out.append(('a',p))
            return o
        for _ in range(n): o=geo(o)
        return o
    geo(0);return out
name=lambda r:((r.get('names') or {}).get('primary') or '').split(' / ')[0].replace("'",'’').strip()
NOT_TOWN=re.compile(r'Trailer|Mobile|Estates|Colony|Camp$|Court$|Addition|Village$|Subdivision')
def road_tags(r):
    t={'highway':{'living_street':'residential'}.get(r['class'],r['class']) or 'unclassified','name':name(r)};s=[q['value'] for q in r.get('road_surface') or [] if q.get('value')]
    if s: t['surface']=max(set(s),key=s.count)
    if any(q.get('access_type')=='denied' and not q.get('when') for q in r.get('access_restrictions') or []): t['access']='private'
    best=None
    for q in r.get('routes') or []:
        w,f=(q.get('network') or ''),(q.get('ref') or '').strip()
        if not f or not w.startswith('US'): continue
        k=0 if w in('US:I','US:US') else 1 if w.count(':')==1 else 2
        if best is None or k<best[0]: best=(k,('I ' if w=='US:I' else 'US ' if w=='US:US' else 'CR ' if k==2 else w[3:5]+' ')+f)
    if best:
        t['ref']=best[1];n=best[1].split()[-1]
        if best[0]<2 and t['highway'] in('motorway','trunk','primary','secondary'): t['name']=('Interstate ' if best[1][:2]=='I ' else 'US Highway ' if best[1][:3]=='US ' else 'State Highway ')+n # not the name of a street or a memorial
    return t
def town_db(L,b):
    """everything inside the box b as the nodes, ways and points of OpenStreetMap"""
    nodes={};ids={};ways={};points={};n=[0]
    def nid(p):
        k=(round(p[0],6),round(p[1],6))
        if k not in ids: ids[k]=len(ids)+1;nodes[ids[k]]=k
        return ids[k]
    def add(r,t,kinds):
        for k,p in shape(r['geometry']):
            if k not in kinds: continue
            if max(q[0] for q in p)<b[0] or min(q[0] for q in p)>b[2] or max(q[1] for q in p)<b[1] or min(q[1] for q in p)>b[3]: continue
            n[0]+=1;ways[n[0]]=([nid(q) for q in p],t)
    for r in L['seg']:
        if r['subtype']=='road': add(r,road_tags(r),'l')
        elif r['subtype']=='rail' and r['class'] in('standard_gauge','unknown',None): add(r,{'railway':'rail','name':name(r)},'l')
    for r in L['water']:
        if r['class'] in('river','stream','canal','drain','ditch'): add(r,{'waterway':'stream' if r['class'] in('stream','drain','ditch') else r['class'],'name':name(r)},'l')
        if r['subtype'] in('lake','reservoir','pond','water','river','canal') : add(r,{'natural':'water','name':name(r)},'a')
    for r in L['land']:
        if r['class'] in('wood','forest'): add(r,{'natural':'wood'},'a')
        elif r['class'] in('grassland','scrub','heath'): add(r,{'natural':'grassland'},'a')
        elif r['class']=='tree_row': add(r,{'natural':'tree_row'},'l')
    for r in L['use']:
        if r['class'] in('meadow','grass'): add(r,{'landuse':'meadow'},'a')
    for r in L['div']:
        x,y=shape(r['geometry'])[0][1][0]
        if b[0]<x<b[2] and b[1]<y<b[3] and r['class'] in('megacity','city','town','village','hamlet') and name(r) and not NOT_TOWN.search(name(r)): points[nid((x,y))]={'place':{'megacity':'city'}.get(r['class'],r['class']),'name':name(r),'population':str(r.get('population') or '')}
    return dict(nodes=nodes,ways=ways,rels={},points=points,bounds=[b])
length=lambda p:sum(math.hypot(p[k+2]-p[k],p[k+3]-p[k+1]) for k in range(0,len(p)-3,2))/420
def make(a):
    from convert import convert,picture
    d,i=a;log=[];L=pickle.load(open(f'{d}/{i}.box','rb'));m,q=convert(town_db(L,BOX[i]),BOX[i],log.append);m['name']=i;m['src']='osm';m['rail']=[r for r in m['rail'] if length(r['p'])>(1.2 if r['n'] else 2.4)] # leave out sidings and yards
    out=f'{ROOT}/data/maps/{i}.js';os.makedirs(os.path.dirname(out),exist_ok=True)
    with open(out,'w',encoding='utf-8') as f: f.write('// Made by tools/osm/overture.py. Map data (c) OpenStreetMap contributors, Overture Maps Foundation, Open Database License 1.0: https://www.openstreetmap.org/copyright\n(window.DRY_MAPS=window.DRY_MAPS||{})['+json.dumps(i)+']='+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';\n')
    picture(m,f'{d}/{i}.png');return i,os.path.getsize(out)//1024,log
def split(d,want):
    """one small file per town, so that the towns can be made side by side"""
    L={k:pickle.load(open(f'{d}/{k}.pkl','rb')) for k in LAYERS};B={i:{k:[] for k in LAYERS} for i in want}
    for k,rows in L.items():
        for r in rows:
            g=shape(r['geometry']);P=[q for _,p in g for q in p]
            if not P: continue
            x0,x1,y0,y1=min(q[0] for q in P),max(q[0] for q in P),min(q[1] for q in P),max(q[1] for q in P)
            for i in want:
                b=BOX[i]
                if x0<b[2] and x1>b[0] and y0<b[3] and y1>b[1]: B[i][k].append(r)
    for i in want: pickle.dump(B[i],open(f'{d}/{i}.box','wb'))
if __name__=='__main__':
    if len(sys.argv)<3 or sys.argv[1] not in('fetch','make'): sys.exit(__doc__)
    d=sys.argv[2]
    if sys.argv[1]=='fetch': fetch(d)
    else:
        want=sys.argv[3:] or list(BOX);split(d,want)
        with ProcessPoolExecutor() as ex:
            for i,kb,log in ex.map(make,[(d,i) for i in want]): print(f'== {i}: {kb} kB\n  '+'\n  '.join(log),flush=True)
