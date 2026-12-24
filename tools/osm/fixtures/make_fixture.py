#!/usr/bin/env python3
"""Writes the MADE-UP test files madeup.osm and madeup.json (Overpass style). Nothing in them is a real place.
They hold the awkward cases the converter must survive: missing roads, a jog at a correction line, a curved highway, a highway that
cuts across the grid, town streets, a lake with a road across it, a diagonal railway, creeks, a wood, a tree row, stubs, private drives."""
import math,json,random,os
from xml.sax.saxutils import quoteattr
random.seed(5);N=14;MILE=1609.344;LAT,LON=38.5,-100.0;KX,KY=111320*math.cos(math.radians(LAT))*1.0012,111132-559*math.cos(2*math.radians(LAT));ROT=math.radians(.4)
nodes={};ways=[];tags_n={};nid=[1000]
def node(x,z,tags=None,j=4):      # x, z in miles from the north-west crossing; j metres of surveying noise
    mx,mz=(x-(N-1)/2)*MILE+random.uniform(-j,j),(z-(N-1)/2)*MILE+random.uniform(-j,j);X=mx*math.cos(ROT)-mz*math.sin(ROT);Z=mx*math.sin(ROT)+mz*math.cos(ROT)
    nid[0]+=1;nodes[nid[0]]=(LON+X/KX,LAT-Z/KY)
    if tags: tags_n[nid[0]]=tags
    return nid[0]
def way(p,**t): ways.append(([node(*q) if not isinstance(q,int) else q for q in p],{k.replace('__',':'):v for k,v in t.items()}))
cr={}                              # shared crossing nodes
def X(i,j):
    if (i,j) not in cr: cr[i,j]=node(j+(.09 if i>=7 else 0)*(j not in(3,10)),i)   # below row 7 the north-south roads stand 0.09 mile east: a correction line
    return cr[i,j]
gone={('e',2,j) for j in range(4,8)}|{('s',i,6) for i in range(8,11)}|{('e',9,1),('s',4,12),('e',11,11),('e',5,5),('e',5,6)}
curve={('e',4,j) for j in range(2,7)}
for i in range(N):
    for j in range(N):
        if j<N-1 and ('e',i,j) not in gone and ('e',i,j) not in curve:
            t=dict(highway='secondary',ref='K-900',surface='asphalt') if i==4 else dict(highway='tertiary',name='Testing Road') if i==10 else dict(highway='residential' if (i+j)%2 else 'unclassified',name=f'Made Up {i}0 Road',**({'surface':'gravel'} if i%3 else {}))
            way([X(i,j),(j+.35,i),(j+.7,i),X(i,j+1)],**t)
        if i<N-1 and ('s',i,j) not in gone:
            t=dict(highway='primary',ref='US 999',name='Fixture Highway') if j==3 else dict(highway='track',surface='dirt') if j==9 else dict(highway='unclassified',name=f'Avenue {j}',surface='gravel')
            s=.09 if i==6 and j not in(3,10) else 0;way([X(i,j),(j+(s and .02),i+.4),(j+(s and .07)+(.09 if i>=7 and j not in(3,10) else 0),i+.7),X(i+1,j)],**t)
# highway K-900 leaves its section line and bends a quarter mile south and back
way([X(4,2)]+[(2+5*u/20,4+.26*math.sin(math.pi*u/20)**2) for u in range(1,20)]+[X(4,7)],highway='secondary',ref='K-900',surface='asphalt')
# a national highway that cuts across the sections from row 8 to row 12
way([(6.5+u*.25,8+u*.2) for u in range(0,21)],highway='trunk',ref='US 998',name='Diagonal Highway')
# a town: small streets inside the section south-east of crossing 4,3
for q in range(1,6): way([(3+q*.08,4.03),(3+q*.08,4.5)],highway='residential',name=f'{q} Street')
way([(3.05,4.3),(3.5,4.3)],highway='residential',name='Pretend Avenue');node(3.2,4.2,dict(place='village',name='Fixtureville',population='321'));node(9.4,10.3,dict(place='hamlet',name='Sample Corner'))
way([(1.4,1.5),(1.4,1.9)],highway='residential',name='Stub Lane');way([(5.5,3.01),(5.5,3.4)],highway='service',service='driveway')
# land
def ring(cx,cz,a,b,n=26): p=[node(cx+a*math.cos(k/n*6.2832)*(1+.15*math.sin(k)),cz+b*math.sin(k/n*6.2832)) for k in range(n)];return p+[p[0]]
way(ring(8.5,6.3,.55,.3),natural='water',name='Imaginary Reservoir');way(ring(11.4,2.5,.05,.05),natural='water');way(ring(5.4,2.4,1.1,.9),natural='wood');way(ring(11.5,8.5,1.6,1.2),natural='grassland')
way([(-.5+u*.31,5.4+.25*math.sin(u*.7)) for u in range(0,50)],waterway='stream',name='Pretend Creek');way([(12.4+.2*math.sin(u*.5),-.4+u*.3) for u in range(0,50)],waterway='river',name='Fictional River');way([(2.1,9.2),(2.6,9.8)],waterway='stream')
way([(-.6+u*.7,2.3+u*.42) for u in range(0,12)],railway='rail',name='Example and Western');way([(7.8+u*.8,7.34+u*.1) for u in range(0,9)],railway='rail',name='Example and Western');way([(3.1,4.6),(3.6,4.62)],railway='rail',service='siding')
way([(9.2,9.5),(9.5,9.51),(9.85,9.5)],natural='tree_row')
d=os.path.dirname(os.path.abspath(__file__));m=.35*MILE;b=(LON-((N-1)/2*MILE+m)/KX,LAT-((N-1)/2*MILE+m)/KY,LON+((N-1)/2*MILE+m)/KX,LAT+((N-1)/2*MILE+m)/KY)
with open(d+'/madeup.osm','w') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<!-- MADE-UP TEST FILE for tools/osm/convert.py. No real place, not OpenStreetMap data. -->\n<osm version="0.6" generator="make_fixture.py">\n<bounds minlat="%.6f" minlon="%.6f" maxlat="%.6f" maxlon="%.6f"/>\n'%(b[1],b[0],b[3],b[2]))
    tg=lambda t:''.join(f'<tag k={quoteattr(k)} v={quoteattr(v)}/>' for k,v in t.items())
    for i,(x,y) in nodes.items(): f.write(f'<node id="{i}" lat="{y:.7f}" lon="{x:.7f}"'+(f'>{tg(tags_n[i])}</node>\n' if i in tags_n else '/>\n'))
    for i,(p,t) in enumerate(ways): f.write(f'<way id="{i+1}">'+''.join(f'<nd ref="{n}"/>' for n in p)+tg(t)+'</way>\n')
    f.write('</osm>\n')
json.dump({'note':'MADE-UP TEST FILE. No real place, not OpenStreetMap data.','elements':[{'type':'node','id':i,'lat':round(y,7),'lon':round(x,7),**({'tags':tags_n[i]} if i in tags_n else {})} for i,(x,y) in nodes.items()]+[{'type':'way','id':i+1,'nodes':p,'tags':t} for i,(p,t) in enumerate(ways)]},open(d+'/madeup.json','w'),separators=(',',':'))
print('bbox %.4f,%.4f,%.4f,%.4f'%b,len(nodes),'nodes')
