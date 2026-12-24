#!/usr/bin/env python3
"""Packs the rendered hardware and a few baked material tiles into data/data_ui.js. usage: ui_pack.py RENDERDIR"""
import numpy as np, sys, os, io, base64
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
from PIL import Image
D=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','data_ui.js');rg=np.random.default_rng(8);o={}
def add(k,im,q=82): b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);o[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
nz=lambda h,w,*s:(lambda f:f/f.std())(gf(rg.normal(size=(h,w)),s,mode='wrap'))
def weather(): # sun-chalked top, faint dust and rain streaks, as see-through grey-brown
    h,w=256,512;s=nz(h,w,40,7)*.5+nz(h,w,24,22)*.7;b=nz(h,w,26,40)*.5;f=nz(h,w,.8,.8);a=np.clip((s+b-.3)*.06,0,.12)+np.clip(f-1.9,0,2)*.07;hi=np.clip((-b-.2)*.05,0,.07)
    v=np.zeros((h,w,4));d=a>hi;v[...,:3]=np.where(d[...,None],np.array([46,38,26]),np.array([255,250,235]));v[...,3]=np.maximum(a,hi);v[...,3]*=255;return Image.fromarray(v.astype(np.uint8),'RGBA')
def leather(): # the grippy skin of a camera body
    n=192;pts=rg.random((900,2))*n;y,x=np.mgrid[0:n,0:n];d=np.full((n,n),1e9);e=d.copy()
    for px,py in pts:
        dx=np.abs(x-px);dx=np.minimum(dx,n-dx);dy=np.abs(y-py);dy=np.minimum(dy,n-dy);r=dx*dx+dy*dy;e=np.minimum(e,np.maximum(d,r));d=np.minimum(d,r)
    c=np.clip((np.sqrt(e)-np.sqrt(d))/2.4,0,1);z=gf(c**.6,.7,mode='wrap');gy,gx=np.gradient(z);l=30+z*7+(-gx*.6-gy)*46+rg.normal(size=(n,n))*1.2;return Image.fromarray(np.clip(np.stack([l*.98,l,l*1.03],-1),0,255).astype(np.uint8))
add('weather',weather(),60);add('leather',leather(),62)
for n in ('gantry','gantryr','shutter','speed','diamond','boost','drift','pad','knob','bolt','bezel'):
    f=f'{D}/{n}.png'
    if not os.path.exists(f): print('missing',n);continue
    im=Image.open(f).convert('RGBA');bb=im.getbbox()
    if n[:6]=='gantry': im=im.crop((0,14,im.width,534))
    if n=='bolt': im=im.resize((48,48),Image.LANCZOS)
    add(n,im,84)
if os.path.exists(D+'/desk.png'): add('desk',Image.open(D+'/desk.png').convert('RGB'),66)
open(OUT,'w').write('// Interface art made by tools/art/signs.py and ui_pack.py (original renders)\nwindow.UI_ART={'+',\n'.join(f"{k}:'{v}'" for k,v in o.items())+'};\n')
print({k:len(v) for k,v in o.items()},sum(map(len,o.values())))
