#!/usr/bin/env python3
"""Puts the rendered people in front of painted, out-of-focus places, gives everything one brush, and writes data/data_faces.js.
usage: faces_finish.py RENDERDIR [preview.png]          the host and the four chasers
       faces_finish.py RENDERDIR --crew [preview.png]   the people you can hire -> data/data_faces2.js"""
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
    if w=='cole': # the back of an old wagon at dawn, a thermos and the open tailgate
        b=grad([(0,'#41586a'),(.38,'#8aa0a0'),(.55,'#f0b878'),(.62,'#c98a52'),(.64,'#4b5a3c'),(1,'#2c3626')]);b=box(b,-.1,-.1,.12,1.1,'#23282b',16,.9);b=box(b,.80,.40,.94,.62,'#2f6d63',9,.8);return bokeh(b,[(.24,.52,.07,'#ffe2a8',.6),(.90,.30,.03,'#fff0cf',.35),(.70,.56,.035,'#ffd596',.4)])
    if w=='june': # a pink evening with small lights hanging in it
        b=grad([(0,'#3c3a70'),(.35,'#a05c8c'),(.6,'#f39a7a'),(.70,'#ffc48a'),(.72,'#4a3b4c'),(1,'#2a2430')]);return bokeh(b,[(.10,.16,.03,'#9dffb0',.8),(.17,.16,.03,'#ff7a6a',.8),(.88,.10,.025,'#9dffb0',.7),(.935,.10,.025,'#ff7a6a',.7),(.95,.62,.08,'#ffe0b0',.45)])
    if w=='sisters': # inside a van: pink curtain, a string of coloured bulbs
        b=grad([(0,'#3b2c44'),(.5,'#7a4668'),(1,'#33243a')]);b=box(b,.40,.10,.62,.6,'#8fd0d8',16,.55);b=box(b,-.1,0,.10,1,'#d4577e',18,.7);b=box(b,.92,0,1.1,1,'#d4577e',18,.7);return bokeh(b,[(.08+.105*i,.10+.05*np.sin(i*1.05),.030,['#ffd25a','#ff7a5a','#7fe0c8','#ffa0c8'][i%4],.75) for i in range(9)])
    if w=='nell': # the yard at night, amber beacons on the tow truck
        b=grad([(0,'#1b2530'),(.5,'#33424c'),(.66,'#5b5a50'),(1,'#1c1f20')]);b=box(b,.76,.36,1.1,.8,'#c9641c',14,.85);b=box(b,-.1,.5,.22,.8,'#6b3a26',12,.7);return bokeh(b,[(.80,.24,.075,'#ffa21c',.95),(.95,.24,.06,'#ffa21c',.7),(.10,.30,.045,'#e8f0ff',.45),(.20,.12,.03,'#e8f0ff',.3)])
    if w=='wendell': # a basement weather room: green map, radio dials, a desk lamp
        b=grad([(0,'#2c3a2c'),(.5,'#4d6148'),(1,'#25301f')]);b=box(b,-.1,.12,.26,.46,'#a9cf9a',12,.8);b=box(b,.02,.20,.15,.33,'#e3763c',12,.6);b=box(b,.80,.44,1.1,.70,'#6a4526',10,.9);b=box(b,.86,.50,.98,.57,'#ffcf6a',7,.9);return bokeh(b,[(.90,.18,.085,'#ffe3a8',.7),(.77,.10,.03,'#ffe3a8',.35)])
    b=grad([(0,'#7c4a10'),(.45,'#d8942a'),(.75,'#c47a1c'),(1,'#5a3410')]);b=box(b,-.1,.40,.20,.66,'#1d5a52',12,.85);b=box(b,.02,.46,.12,.56,'#7fe08a',8,.8);return bokeh(b,[(.88,.20,.075,'#ffe2a0',.6),(.96,.44,.05,'#fff0c4',.5),(.72,.09,.04,'#ffd070',.5),(.30,.10,.035,'#ffe2a0',.4)]) # amber dusk through a windshield, radar glow
def kuwahara(a,R=4,sec=8,q=7.):
    """smooth inside a stroke, crisp between strokes: eight wedges, weighted towards the calmest one"""
    y,x=np.mgrid[-R:R+1,-R:R+1].astype(np.float32);an=np.arctan2(y,x);r=np.hypot(x,y);g=np.exp(-r*r/(2*(R*.55)**2))*(r<=R+.2);a=a.astype(np.float32);num=0;den=0
    for k in range(sec):
        d=(an-k*2*np.pi/sec+np.pi)%(2*np.pi)-np.pi;w=g*np.clip(1.25-np.abs(d)/(np.pi/sec)*.75,0,1);w[R,R]=g[R,R]/2;w/=w.sum();m=cv2.filter2D(a,-1,w,borderType=cv2.BORDER_REFLECT);v=np.maximum(cv2.filter2D(a*a,-1,w,borderType=cv2.BORDER_REFLECT)-m*m,0).sum(-1,keepdims=True);W=1/(1+(255*np.sqrt(v)/3.)**q);num=num+m*W;den=den+W
    return num/den
FR=dict(dot=(.50,.475,1.13),gus=(.53,.485,1.13),mika=(.52,.475,1.12),lon=(.525,.465,1.02),priya=(.52,.50,1.15),
  cole=(.53,.45,1.12),june=(.50,.49,1.10),nell=(.51,.45,1.14),wendell=(.52,.47,1.10))      # centre and zoom
def load(w,fr):
    f=cv2.imread(f'{D}/{w}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535;f=cv2.resize(f[...,[2,1,0,3]],(N,N),interpolation=cv2.INTER_AREA);a=f[...,3:];c=f[...,:3]
    cx,cy,z=fr;M=np.float32([[z,0,N/2-cx*N*z],[0,z,N/2-cy*N*z]]);pm=cv2.warpAffine(np.dstack([c*a,a]),M,(N,N),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return np.clip(pm[...,3:],0,1),pm[...,:3]
def finish(w):
    if w=='sisters': # Tess leans in behind Bev
        a0,c0=load('tess',(.755,.50,.84));a1,c1=load('bev',(.255,.47,.86));k=1-.25*blur(a1[...,0],14)[...,None];a=a1+a0*(1-a1);c=c1+c0*k*(1-a1)
    else: a,c=load(w,FR[w])
    b=place(w);b=blur(b.astype(np.float32),5)
    # the place wraps a little of its light round the person, and the person darkens the air behind them
    sh=blur(a[...,0],26)[...,None];b=b*(1-.30*sh);wrap=np.clip(blur(1-a[...,0],9)[...,None],0,1)*a;im=np.clip(b*(1-a)+c+blur(b,30)*wrap*.30,0,1)
    p=kuwahara(im,4);p=kuwahara(p,2);k=.72;d=im-blur(im,1.6);im=p*k+im*(1-k)+d*.55                                    # painted, with the fine line work kept
    r=cv2.resize(rg.normal(size=(N//2,N//5)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC);im=im*(1+.016*blur(r,.8)[...,None])                                # canvas and brush grain
    y,x=np.mgrid[0:N,0:N]/N-.5;im=im*(1-.38*np.clip(np.hypot(x,y*.95)-.34,0,1)[...,None]*1.6);im=np.clip(im,0,1);l=im.mean(-1,keepdims=True);im=np.clip(l+(im-l)*1.06,0,1);im=im+.10*(im*im*(3-2*im)-im)
    return Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8))
if __name__=='__main__':
    o={};ims=[];crew='--crew' in sys.argv
    if crew: sys.argv.remove('--crew')
    for w in ('cole','june','sisters','nell','wendell') if crew else ('dot','gus','mika','lon','priya'):
        if not os.path.exists(f"{D}/{'bev' if w=='sisters' else w}.png"): continue
        i=finish(w);ims.append(i);b=io.BytesIO();i.resize((SHIP,SHIP),Image.LANCZOS).save(b,'WEBP',quality=84,method=6);o[w]=base64.b64encode(b.getvalue()).decode()
    if len(sys.argv)>2:
        s=Image.new('RGB',(400*len(ims),400+100));[(s.paste(i.resize((400,400),Image.LANCZOS),(k*400,0)),s.paste(i.resize((84,84),Image.LANCZOS),(k*400+8,408)),s.paste(i.resize((50,50),Image.LANCZOS),(k*400+110,408))) for k,i in enumerate(ims)];s.save(sys.argv[2])
    if crew and len(o)==5: open(OUT.replace('faces.js','faces2.js'),'w').write('// Portraits of the people you can hire, made the same way\nwindow.FACES=Object.assign(window.FACES||{},{'+','.join(f"{k}:'data:image/webp;base64,{v}'" for k,v in o.items())+'});\n')
    elif len(o)==5: open(OUT,'w').write('// Portraits of five invented people, modelled and painted offline by tools/art/faces.py\nwindow.FACES={'+','.join(f"{k}:'data:image/webp;base64,{v}'" for k,v in o.items())+'};\n')
    print({k:len(v) for k,v in o.items()})
