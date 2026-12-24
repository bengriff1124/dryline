#!/usr/bin/env python3
"""Checks convert.py against the made-up files in fixtures/. usage: python3 tools/osm/test_convert.py"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);sys.dont_write_bytecode=True
import convert as C
ok=True
def check(what,t):
    global ok;ok&=bool(t);print('ok  ' if t else 'FAIL',what)
quiet=lambda *a:None
a,ra=C.convert(C.read([D+'/fixtures/madeup.osm']),log=quiet);b,rb=C.convert(C.read([D+'/fixtures/madeup.json']),(-100.1264,38.4007,-99.8736,38.5993),log=quiet);d,_=C.convert(C.read([D+'/fixtures/madeup.osm',D+'/fixtures/madeup.json']),log=quiet)
nx=a['nx'];at=lambda k,i,j:a[k][i*nx+j];S=420
check('14 by 14 sections, turned 0.4 degrees',(a['nx'],a['nz'])==(14,14) and abs(ra['rot']-.4)<.06)
check('Overpass JSON gives the same map',all(a[k]==b[k] for k in('e','s','names','towns')) and max(abs(p-q) for p,q in zip(a['oz'],b['oz']))<1.5)
check('two files merge into one map',d['e']==a['e'] and d['s']==a['s'])
check('missing roads stay missing',[a['e'][2][4],a['e'][2][7],a['s'][9][6],a['s'][4][12]]==list('0000') and a['e'][2][3]!='0')
check('classes: highway 4, paved 3, gravel 2, dirt 1',a['s'][1][3]=='4' and a['e'][10][1]=='3' and a['e'][1][1]=='2' and a['s'][1][9]=='1')
m=max(at('oz',4,j) for j in range(2,8));check(f'curved highway bends about 109 m off its line ({m:.0f})',95<m<118)
check(f'jog at the correction line: 38 m ({at("ox",9,5)-at("ox",3,5):.0f})',abs(at('ox',9,5)-at('ox',3,5)-38)<4)
nm=lambda k,i,j:a['names'][a[k][i*nx+j]];check('names and numbers',nm('ns',2,3)=={'t':'Fixture Highway','r':'999','k':'us'} and nm('ne',4,1).get('r')=='900' and nm('ne',10,2)['t']=='Testing Road')
diag=[(i,j) for i in range(8,13) for j in range(5,13) if a['s'][i][j]=='4' or a['e'][i][j]=='4'];check(f'highway across the grid is kept as connected steps ({len(diag)})',len(diag)>=7)
check('town, with population',{'n':'Fixtureville','i':4,'j':3,'pop':321} in a['towns'])
check('water, rail, wood, grass, tree row',len(a['creeks'])==2 and len(a['lakes'])==2 and len(a['rail'])==2 and len(a['woods'])>=3 and len(a['grass'])>=3 and len(a['rows'])==1)
check('drives and town streets are not section roads',not any(n and n['t'] in('Pretend Avenue','1 Street','Stub Lane') for n in a['names']))
check('offsets stay within 140 m',max(map(abs,a['oz']+a['ox']))<=140.1)
half={'nodes':{k:v for k,v in C.read([D+'/fixtures/madeup.osm'])['nodes'].items()},'ways':{},'rels':{},'points':{},'bounds':[]}
try: C.convert(half,log=quiet);check('an empty file is refused',False)
except SystemExit as e: check('an empty file is refused: '+str(e),True)
try:
    import osmium
    w=osmium.SimpleWriter('/tmp/_madeup.osm.pbf',overwrite=True);[getattr(w,'add_'+{'n':'node','w':'way','r':'relation'}[o.type_str()])(o) for o in osmium.FileProcessor(D+'/fixtures/madeup.osm')];w.close();p,_=C.convert(C.read(['/tmp/_madeup.osm.pbf']),(-100.1264,38.4007,-99.8736,38.5993),log=quiet);os.remove('/tmp/_madeup.osm.pbf');check('.osm.pbf gives the same map',p['e']==a['e'] and p['s']==a['s'])
except ImportError: print('skip .osm.pbf (osmium is not installed)')
sys.exit(0 if ok else 1)
