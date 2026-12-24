#!/usr/bin/env python3
"""Bakes the storm echoes for the radar: a classic supercell in dBZ and in radial wind, as WebP sprites in data/data_radar.js.
x is east, y is south, metres; the tornado sits at 0,0 and the heavy core at 430,-330, which is where the game puts the rain."""
import numpy as np, base64, io, os, sys
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from PIL import Image
N=480;R0=1900;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','data_radar.js')
rg=np.random.default_rng(5);y,x=np.mgrid[0:N,0:N];x=(x+.5)/N*2*R0-R0;y=(y+.5)/N*2*R0-R0
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def noise(s,seed,oct=4):
    r=np.random.default_rng(seed);o=0;k=1
    for i in range(oct): f=gf(r.normal(size=(N,N)),s/2**i,mode='wrap');o=o+f/f.std()*k;k*=.55
    return o/1.5
wx,wy=noise(26,1)*34,noise(26,2)*34;fine=noise(5,3,3);mid=noise(14,4,3)
def field(st):
    """reflectivity in dBZ; st 0 building shower, 1 rotating storm with a hook, 2 tornado with a debris ball"""
    X,Y=x+wx,y+wy;a=X*.86-Y*.5;b=-X*.5-Y*.86         # a runs downwind (east-north-east), b points to the storm's left (north)
    if st==0:
        z=np.full((N,N),-20.)
        for cx,cy,r,p in ((470,-60,330,53),(720,190,260,44),(250,150,220,41),(980,20,300,37)): z=np.maximum(z,p-34*(np.hypot((a-cx)/1.25,b-cy)/r)**1.7)
        return z+mid*3+fine*1.6
    bend=.00016*np.clip(a-300,0,None)**2;c=b-70-bend                                          # the forward flank fans out and curves left
    top=np.interp(a,[-300,-60,180,450,700,1100,1700,2300],[20,45,58,65,61,45,24,8])
    wr=np.interp(a,[-200,300,900,1900],[150,185,250,420]);wl=np.interp(a,[-200,200,700,1500,2200],[260,420,620,860,900])
    z=top-np.where(c<0,30*(np.abs(c)/wr)**2.6,31*(np.abs(c)/wl)**1.35);z-=60*sm(120,-420,a)*1.0
    z=np.maximum(z,top-14-26*(np.hypot((a-900)/760,(c-240)/420))**2)                          # light rain shield downwind
    r=np.hypot(X*.5+x*.5,Y*.5+y*.5);t=np.degrees(np.arctan2(y,x))%360                            # hook, clockwise on screen from east: 90 is south, 180 west, 270 north
    # the hook leaves the core on the north-west side, wraps round the west and south, and tightens towards the south-east
    s=np.clip((305-t)/255,0,1);on=sm(38,70,t)*sm(332,300,t);R=np.interp(s,[0,.35,.7,1],[330,285,222,150]);W=np.interp(s,[0,.4,.8,1],[135,92,66,46]);p=np.interp(s,[0,.3,.7,1],[57,54,52,45])
    hook=p-26*np.abs((r-R)/W)**1.9-60*(1-on);z=np.maximum(z,hook if st==2 else hook-6)
    notch=np.exp(-(((x-275)/215)**2+((y+22)/120)**2))*46+np.exp(-((r-100)/70)**2)*16;z=z-notch*(1 if st==2 else .8)  # inflow notch and weak echo eye
    fl=np.abs((X+Y*.55+150))/60;z=np.maximum(z,(22-14*fl**1.6)*sm(120,420,y)*sm(1500,900,y)-6*(1-sm(120,420,y)))    # flanking line trailing south
    if st==2: d=np.hypot(x,y);z=np.maximum(z,73-20*(d/76)**2.2)                                 # debris ball
    return z+mid*2.6+fine*(1.7+1.4*(z>45))
def wind(st,z):
    """radial wind for a radar to the south-west, m/s; green is towards it"""
    dx,dy=.78,-.62;r=np.hypot(x,y)+1;rc=64 if st==2 else 120;vm={0:0,1:34,2:66}[st];vt=vm*np.where(r<rc,r/rc,(rc/r)**.82);v=vt*((y/r)*dx+(-x/r)*dy)
    v+=9*np.tanh((x*.55+y*.83+90)/420)-13*np.exp(-((x-520)**2+(y-120)**2)/520**2)+15*np.exp(-((x+260)**2+(y-60)**2)/330**2)*(st>0);return v+mid*2.2+fine*1.6
def ramp(v,S):
    S=[(p,tuple(c)) for p,c in S];p=[q[0] for q in S];return np.stack([np.interp(v,p,[q[1][i] for q in S]) for i in range(4)],-1)
DBZ=[(6,(74,116,132,0)),(12,(70,120,134,120)),(19,(56,142,128,215)),(20,(66,190,84,240)),(29,(20,132,44,250)),(35,(8,92,30,255)),(35.6,(250,236,72,255)),(43,(232,178,24,255)),(44,(250,150,20,255)),(50,(240,96,16,255)),(50.6,(232,36,28,255)),(58,(158,10,24,255)),(62,(122,0,34,255)),(62.8,(226,72,206,255)),(69,(250,170,250,255)),(75,(255,250,255,255))]
VEL=[(-62,(190,255,240,255)),(-46,(60,235,220,255)),(-30,(20,214,74,255)),(-14,(10,132,44,255)),(-3,(44,82,58,250)),(0,(98,96,92,240)),(3,(92,52,50,250)),(14,(146,22,26,255)),(30,(232,34,30,255)),(46,(255,140,60,255)),(62,(255,232,170,255))]
def gates(img,k=.72):
    """a faint grain of radar gates: little skewed cells in range and angle from a radar far to the south-west"""
    ox,oy=-5200,4300;r=np.hypot(x-ox,y-oy);a=np.arctan2(y-oy,x-ox);dr=26;da=26/6750;rq=(np.floor(r/dr)+.5)*dr;aq=(np.floor(a/da)+.5)*da
    q=[(oy+np.sin(aq)*rq+R0)/2/R0*N-.5,(ox+np.cos(aq)*rq+R0)/2/R0*N-.5];return img*(1-k)+map_coordinates(img,q,order=1,mode='nearest')*k
def enc(a,q=82):
    b=io.BytesIO();Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').save(b,'WEBP',quality=q,method=6);return b.getvalue()
edge=sm(1,.90,np.hypot(x,y)/R0);out=[];prev=[]
for st in (0,1,2):
    z=gates(field(st));c=ramp(z,DBZ);c[...,3]*=edge;w=ramp(gates(wind(st,z)),VEL);w[...,3]*=sm(10,17,z)*edge;prev+=[c,w];out+=[enc(c),enc(w)]
js='// Storm echoes for the radar, made by tools/art/radar_bake.py (original)\nwindow.RADAR_ART={R:%d,ref:[%s],vel:[%s]};\n'%(R0,','.join("'data:image/webp;base64,"+base64.b64encode(out[i]).decode()+"'" for i in (0,2,4)),','.join("'data:image/webp;base64,"+base64.b64encode(out[i]).decode()+"'" for i in (1,3,5)))
open(OUT,'w').write(js);print('bytes',len(js),[len(o) for o in out])
if len(sys.argv)>1:
    im=Image.new('RGB',(N*3,N*2),(16,21,24))
    for i,a in enumerate(prev): q=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA');im.paste(q,(i//2*N,i%2*N),q)
    im.save(sys.argv[1])
