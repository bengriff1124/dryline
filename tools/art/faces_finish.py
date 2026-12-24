#!/usr/bin/env python3
"""Puts the rendered people in front of painted, out-of-focus places, gives everything one brush, and writes data/data_faces.js.
usage: faces_finish.py RENDERDIR [preview.png]"""
import numpy as np, sys, os, io, base64, cv2
from PIL import Image
D=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','data_faces.js');N=560;SHIP=300
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def grad(stops):
    y=np.linspace(0,1,N);return np.stack([np.interp(y,[s[0] for s in stops],[rgb(s[1])[i] for s in stops]) for i in range(3)],-1)[:,None].repeat(N,1)
def bokeh(im,pts,seed=0):
    """soft discs of light, brighter at the rim, like points of light far behind a portrait lens"""
    im=im.copy()
    for x,y,r,c,k in pts:
        m=np.zeros((N,N));cv2.circle(m,(int(x*N),int(y*N)),int(r*N),1.,-1,cv2.LINE_AA);m2=np.zeros((N,N));cv2.circle(m2,(int(x*N),int(y*N)),int(r*N*.86),1.,-1,cv2.LINE_AA);m=blur(m*.75+(m-m2)*.5,2.2);im=im+m[...,None]*rgb(c)*k
    return im
def box(im,x0,y0,x1,y1,c,s,k=1.):
    m=np.zeros((N,N));m[int(max(0,y0)*N):int(y1*N),int(max(0,x0)*N):int(x1*N)]=1;m=blur(m,s)[...,None]*k;return im*(1-m)+rgb(c)*m
rg=np.random.default_rng(3)
def place(w):
    if w=='dot': # the barn studio: teal boards, warm lamp, monitors showing weather
        b=grad([(0,'#0f4d55'),(.6,'#1c7a80'),(1,'#0c3b41')])
        for i in range(8): b=box(b,i/8,0,i/8+.012,1,'#0a3238',5,.6)
        b=box(b,-.1,.14,.24,.44,'#7fd9d2',9);b=box(b,.0,.22,.14,.36,'#ffcf5a',10,.8);b=box(b,.80,.30,1.1,.62,'#2f9a62',10,.9);b=box(b,.87,.38,.98,.50,'#f0b429',8,.9)
        return bokeh(b,[(.70,.12,.055,'#ffd9a0',.75),(.86,.10,.045,'#ffc978',.6),(.55,.08,.03,'#ffd9a0',.5),(.26,.09,.035,'#ffe6b8',.35)])
    if w=='gus': # low sun over cut wheat, storm shelf above
        b=grad([(0,'#4c5660'),(.30,'#8d8578'),(.48,'#e6b06a'),(.58,'#f3c888'),(.60,'#8a6c34'),(1,'#5c4a22')]);b=box(b,-.1,.05,.5,.22,'#39434d',26,.7);b=box(b,.72,.48,.80,.60,'#7a3a2a',6,.8);b=box(b,.82,.44,.845,.60,'#6e6a5e',5,.8);return bokeh(b,[(.13,.50,.12,'#ffd590',.55),(.95,.55,.03,'#ffdf9c',.4)])
    if w=='mika': # blue hour, wet road, brake lights and a rig light bar
        b=grad([(0,'#16283c'),(.42,'#35597a'),(.60,'#6d90a6'),(.64,'#25323c'),(1,'#121a20')]);b=box(b,.55,.0,1.1,.3,'#0f1d2c',30,.7);return bokeh(b,[(.09,.62,.055,'#ff4a32',.8),(.22,.63,.05,'#ff4a32',.7),(.87,.56,.05,'#ffe9c0',.6),(.77,.57,.045,'#ffe9c0',.55),(.96,.54,.04,'#ffb040',.7),(.05,.40,.03,'#ffd78a',.35)])
    if w=='lon': # an open workshop: olive walls, a strip light, tools
        b=grad([(0,'#2f3a30'),(.5,'#5a6a4e'),(1,'#2a3228')]);b=box(b,.0,.05,.34,.085,'#f4ffe8',6,1);b=box(b,.80,.16,1.1,.78,'#d8b27a',14,.8);b=box(b,.03,.34,.10,.52,'#b2482c',7,.8);b=box(b,.13,.30,.16,.52,'#c9b36a',5,.8);return bokeh(b,[(.90,.12,.045,'#fff0c8',.55),(.20,.17,.03,'#eaffd8',.4)])
    b=grad([(0,'#7c4a10'),(.45,'#d8942a'),(.75,'#c47a1c'),(1,'#5a3410')]);b=box(b,-.1,.40,.20,.66,'#1d5a52',12,.85);b=box(b,.02,.46,.12,.56,'#7fe08a',8,.8);return bokeh(b,[(.88,.20,.075,'#ffe2a0',.6),(.96,.44,.05,'#fff0c4',.5),(.72,.09,.04,'#ffd070',.5),(.30,.10,.035,'#ffe2a0',.4)]) # amber dusk through a windshield, radar glow
def kuwahara(a,R=4,sec=8,q=7.):
    """smooth inside a stroke, crisp between strokes: eight wedges, weighted towards the calmest one"""
    y,x=np.mgrid[-R:R+1,-R:R+1].astype(np.float32);an=np.arctan2(y,x);r=np.hypot(x,y);g=np.exp(-r*r/(2*(R*.55)**2))*(r<=R+.2);a=a.astype(np.float32);num=0;den=0
    for k in range(sec):
        d=(an-k*2*np.pi/sec+np.pi)%(2*np.pi)-np.pi;w=g*np.clip(1.25-np.abs(d)/(np.pi/sec)*.75,0,1);w[R,R]=g[R,R]/2;w/=w.sum();m=cv2.filter2D(a,-1,w,borderType=cv2.BORDER_REFLECT);v=np.maximum(cv2.filter2D(a*a,-1,w,borderType=cv2.BORDER_REFLECT)-m*m,0).sum(-1,keepdims=True);W=1/(1+(255*np.sqrt(v)/3.)**q);num=num+m*W;den=den+W
    return num/den
FR=dict(dot=(.50,.475,1.13),gus=(.53,.485,1.13),mika=(.52,.475,1.12),lon=(.525,.465,1.02),priya=(.52,.50,1.15))      # centre and zoom
def finish(w):
    f=cv2.imread(f'{D}/{w}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535;f=cv2.resize(f[...,[2,1,0,3]],(N,N),interpolation=cv2.INTER_AREA);a=f[...,3:];c=f[...,:3]
    cx,cy,z=FR[w];M=np.float32([[z,0,N/2-cx*N*z],[0,z,N/2-cy*N*z]]);pm=cv2.warpAffine(np.dstack([c*a,a]),M,(N,N),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=np.clip(pm[...,3:],0,1);c=pm[...,:3]
    b=place(w);b=blur(b.astype(np.float32),5)
    # the place wraps a little of its light round the person, and the person darkens the air behind them
    sh=blur(a[...,0],26)[...,None];b=b*(1-.30*sh);wrap=np.clip(blur(1-a[...,0],9)[...,None],0,1)*a;im=np.clip(b*(1-a)+c+blur(b,30)*wrap*.30,0,1)
    p=kuwahara(im,4);p=kuwahara(p,2);k=.72;d=im-blur(im,1.6);im=p*k+im*(1-k)+d*.55                                    # painted, with the fine line work kept
    r=cv2.resize(rg.normal(size=(N//2,N//5)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC);im=im*(1+.016*blur(r,.8)[...,None])                                # canvas and brush grain
    y,x=np.mgrid[0:N,0:N]/N-.5;im=im*(1-.38*np.clip(np.hypot(x,y*.95)-.34,0,1)[...,None]*1.6);im=np.clip(im,0,1);l=im.mean(-1,keepdims=True);im=np.clip(l+(im-l)*1.06,0,1);im=im+.10*(im*im*(3-2*im)-im)
    return Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8))
if __name__=='__main__':
    o={};ims=[]
    for w in ('dot','gus','mika','lon','priya'):
        if not os.path.exists(f'{D}/{w}.png'): continue
        i=finish(w);ims.append(i);b=io.BytesIO();i.resize((SHIP,SHIP),Image.LANCZOS).save(b,'WEBP',quality=84,method=6);o[w]=base64.b64encode(b.getvalue()).decode()
    if len(sys.argv)>2:
        s=Image.new('RGB',(400*len(ims),400+100));[(s.paste(i.resize((400,400),Image.LANCZOS),(k*400,0)),s.paste(i.resize((84,84),Image.LANCZOS),(k*400+8,408)),s.paste(i.resize((50,50),Image.LANCZOS),(k*400+110,408))) for k,i in enumerate(ims)];s.save(sys.argv[2])
    if len(o)==5: open(OUT,'w').write('// Portraits of five invented people, modelled and painted offline by tools/art/faces.py\nwindow.FACES={'+','.join(f"{k}:'data:image/webp;base64,{v}'" for k,v in o.items())+'};\n')
    print({k:len(v) for k,v in o.items()})
