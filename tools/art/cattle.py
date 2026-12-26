#!/usr/bin/env python3
"""Beef cattle, sculpted from scratch: one standing, one grazing -> data/data_cattle.js      python3 tools/art/cattle.py
Bones and muscles are round shapes that melt together; the skin over them is found with marching cubes, thinned, and colored:
red byte = how much of the herd's coat color shows, green = shade, blue = kind (0 coat, 1 white face and socks, 2 muzzle, 3 hoof, 4 eye).
Head at -z, tail at +z, metres. Needs numpy, scikit-image, trimesh, embreex, fast-simplification."""
import os,json,base64,numpy as np,trimesh,fast_simplification as fs
from skimage.measure import marching_cubes
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));OUT=ROOT+'/data/data_cattle.js'
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r,rx=0): # ellipsoid, tipped round x
    q=p-np.array(c);t=np.radians(rx);y=q[...,1]*np.cos(t)+q[...,2]*np.sin(t);z=-q[...,1]*np.sin(t)+q[...,2]*np.cos(t);q=np.stack([q[...,0],y,z],-1)/np.array(r);l=np.linalg.norm(q,axis=-1);return (l-1)*min(r)*np.where(l>1,1,1)
def cone(p,a,b,ra,rb): # round bar between two points, thicker at one end
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip((p-a)@d/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
HEAD=1.17
def field(p,graze):
    x=np.abs(p[...,0]);m=np.stack([x,p[...,1],p[...,2]],-1);f=ell(p,(0,.94,-.05),(.37,.41,.78)) # barrel
    f=smin(f,ell(p,(0,.86,.12),(.385,.37,.55)),.12)           # belly
    f=smin(f,ell(p,(0,1.05,-.62),(.27,.36,.36)),.14)          # shoulders
    f=smin(f,ell(m,(.17,.93,-.66),(.12,.34,.21),-12),.08)     # shoulder blades
    f=smin(f,ell(p,(0,.78,-.86),(.19,.27,.2)),.12)            # brisket
    f=smin(f,ell(p,(0,1.08,.72),(.29,.29,.34)),.14)           # rump
    f=smin(f,cone(p,(0,1.3,-.6),(0,1.29,.75),.075,.085),.12)  # back line
    f=smin(f,ell(m,(.24,1.2,.55),(.06,.06,.1)),.09)           # hip bones
    f=smin(f,ell(m,(.19,.86,.8),(.13,.32,.22),14),.1)         # thighs
    # legs: front straight, hind with a hock
    F=[((.18,.72,-.68),.105,(.17,.43,-.7),.066),((.17,.43,-.7),.07,(.17,.17,-.68),.044),((.17,.17,-.68),.054,(.17,.07,-.71),.05)]
    H=[((.2,.68,.82),.12,(.19,.47,.96),.062),((.19,.47,.97),.066,(.185,.19,.9),.045),((.185,.19,.9),.055,(.185,.07,.86),.05)]
    for s,o in((1,0),(-1,1)):
        q=np.stack([p[...,0]*s,p[...,1],p[...,2]],-1)
        for i,L in enumerate((F,H)):
            sh=(.10 if i else -.12)*o # a natural step, not four posts
            for a,ra,b,rb in L:
                mv=lambda c:(c[0],c[1],c[2]+sh*np.clip((.75-c[1])/.7,0,1));f=smin(f,cone(q,mv(a),mv(b),ra,rb),.05)
            f=smin(f,ell(q,(L[2][2][0],.045,L[2][2][2]-.025+sh),(.058,.055,.08)),.02) # hoof
    # neck and head
    hd=np.array((0,.40,-1.52) if graze else (0,1.36,-1.34));up=.62 if graze else 1.;n0=(0,1.1,-.78);n1=hd+np.array((0,.03,.1) if graze else (0,-.0,.1))
    f=smin(f,cone(p,n0,n1,.215,.125),.13);f=smin(f,cone(p,(0,.86,-.88),n1+np.array((0,-.1,.02)),.12,.07),.12) # neck and the loose skin under it
    t=np.radians(68 if graze else 38);q=(p-hd)/HEAD;c,s=np.cos(t),np.sin(t);h=np.stack([q[...,0],q[...,1]*c-q[...,2]*s,q[...,1]*s+q[...,2]*c],-1);H2=np.stack([np.abs(h[...,0]),h[...,1],h[...,2]],-1) # head frame: -z to the nose
    g=ell(h,(0,.02,-.02),(.115,.135,.15));g=smin(g,ell(h,(0,.03,-.2),(.085,.085,.2)),.06);g=smin(g,ell(h,(0,-.075,-.14),(.07,.06,.17)),.05) # skull, face, jaw
    g=smin(g,ell(h,(0,-.01,-.37),(.092,.082,.08)),.05);g=smin(g,ell(H2,(.085,.055,-.1),(.035,.03,.045)),.03);g=smin(g,ell(h,(0,.135,.03),(.07,.04,.05)),.05) # muzzle, brow, poll
    g=np.maximum(g,-ell(H2,(.035,.015,-.445),(.018,.014,.03))) # nostrils
    e=ell(H2-np.array((.1,.07,.04)),(.1,-.02,.02),(.125,.056,.024),0);g=smin(g,e,.018) # ears
    f=smin(f,g*HEAD,.05)
    f=smin(f,cone(p,(0,1.27,.98),(0,.78,1.08),.03,.017),.04);f=smin(f,ell(p,(0,.62,1.08),(.036,.16,.036)),.03) # tail and its switch
    f=smin(f,ell(p,(0,.56,.42),(.12,.09,.15)),.08) # udder
    return f,h
def noise(p,f,seed):
    r=np.random.default_rng(seed);s=0
    for o in range(4): s=s+np.sin(p@(r.normal(size=(3,3))*f*(1.8**o)).T+r.uniform(0,6,3)).prod(1)/(1.5**o)
    return s
def make(graze,tris):
    st=.0145;lo=np.array((-.5,-.03,-2.0));hi=np.array((.5,1.75,1.25));ax=[np.arange(a,b,st) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);f,_=field(P,graze)
    v,F,_,_=marching_cubes(f,0,spacing=(st,)*3);v=v+lo;F=F[:,::-1] if trimesh.Trimesh(v,F,process=False).volume<0 else F
    m=trimesh.Trimesh(v,F,process=False);m=max(m.split(only_watertight=False),key=lambda q:len(q.faces));v,F=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=tris,agg=4);v=v.astype(float)
    m=trimesh.Trimesh(v,F,process=False);n=np.array(m.vertex_normals);_,h=field(v,graze);hx=np.abs(h[:,0]);near=np.linalg.norm(h,axis=1)<.62;onhead=near&(h[:,2]<.09)&(v[:,2]<-1.0)
    rng=np.random.default_rng(3);d=unit(rng.normal(size=(90,3))+[0,.6,0]);hit=np.zeros(len(v));tot=np.zeros(len(v))
    for x in d:
        g=n@x;ok=g>.05;r=np.zeros(len(v),bool);r[ok]=m.ray.intersects_any(v[ok]+n[ok]*.012,np.tile(x,(ok.sum(),1)));hit+=g.clip(0)*~r;tot+=g.clip(0)
    ao=(hit/np.maximum(tot,1e-6))*.7+.3;ao*=1+.07*noise(v*np.array((1,1.6,1)),5,1);ao*=np.where(v[:,1]<.3,.93,1)
    k=np.zeros(len(v));face=onhead&(h[:,2]<.07)&~((hx>.125));k[face]=1;k[(v[:,1]<.36+.05*noise(v,9,2))&(v[:,1]>.0)&(np.abs(v[:,0])<.4)]=1
    bl=(np.abs(v[:,0])<.16+.05*noise(v,6,4))&(v[:,1]<.75)&(v[:,2]<.6)&(n[:,1]<-.35);k[bl]=1;k[(v[:,2]>.95)&(v[:,1]<.7)&(np.abs(v[:,0])<.07)]=1
    k[onhead&(h[:,2]<-.385)]=2;k[v[:,1]<.078]=3;e=np.linalg.norm(np.c_[hx-.108,h[:,1]-.052,h[:,2]+.1],axis=1);k[onhead&(e<.028)]=4
    return v,F,ao,k
b64=lambda a:base64.b64encode(a.tobytes()).decode()
out={}
for n,g,t in(('cow',False,1900),('cow2',True,1900),('cowL',False,360),('cow2L',True,360)):
    v,F,a,k=make(g,t);s=float(np.abs(v).max());out[n]=dict(s=round(s,4),p=b64(np.round(v/s*32767).astype('<i2')),a=b64(np.round(np.clip(a,0,1.2)/1.2*255).astype('u1')),k=b64(k.astype('u1')),i=b64(F.astype('<u2')));print(n,len(v),len(F),v.min(0).round(2),v.max(0).round(2))
open(OUT,'w').write('// beef cattle, sculpted by tools/art/cattle.py\nwindow.CATTLE='+json.dumps(out,separators=(',',':'))+';\n');print(os.path.getsize(OUT)//1024,'KB')
