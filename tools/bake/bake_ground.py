"""Bakes the tiling ground and building materials into planes of a greyscale atlas.
Each layer has three planes: tone (with cavity shade), hue (blend between two tints) and height (normals are made from it at load)."""
import numpy as np, ctypes, sys, subprocess, os, tempfile
from scipy import ndimage as ni
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));so=tempfile.gettempdir()+'/splat.so'
subprocess.check_call(['gcc','-O2','-shared','-fPIC','-o',so,D+'/splat.c','-lm'])
C=ctypes.CDLL(so);F=ctypes.c_float;fp=ctypes.POINTER(F)
g=lambda a:a.ctypes.data_as(fp)
def stones(b,n,r0,r1,pw,zs,rd,seed):C.stones(g(b[0]),g(b[1]),g(b[2]),b.shape[1],n,F(r0),F(r1),F(pw),F(zs),F(rd),seed)
def blades(b,n,l0,l1,w,rise,flat,d,sp,seed):C.blades(g(b[0]),g(b[1]),g(b[2]),b.shape[1],n,F(l0),F(l1),F(w),F(rise),F(flat),F(d),F(sp),seed)
bl=lambda a,s:ni.gaussian_filter(a,s,mode='wrap')
def noise(N,beta,seed,lo=1,hi=1e9,ax=1,ay=1):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((N,N)));k=np.hypot(np.fft.fftfreq(N)[:,None]*N*ay,np.fft.fftfreq(N)[None]*N*ax);k[0,0]=1
    m=k**(-beta/2)*(k>=lo)*(k<=hi);m[0,0]=0;o=np.real(np.fft.ifft2(f*m));return (o/o.std()).astype('f4')
def ao(h,k,ss=(1.5,4,10)):
    a=np.ones_like(h)
    for s in ss:a*=np.clip(1-k*np.maximum(bl(h,s)-h,0)/s,.25,1)
    return a
def down(a,f):return a.reshape(a.shape[0]//f,f,a.shape[1]//f,f).mean((1,3))
def flat(a,s):return a/np.maximum(bl(a,s),1e-3)        # remove big patches so that tiling does not show
def enc(t,h,H,N,contrast=1.):
    f=t.shape[0]//N;t,h,H=down(t,f),down(h,f),down(H,f)
    t=flat(t,N/7);t=1+(t/t.mean()-1)*contrast;H=H-bl(H,N/8);s=max(H.std()*3.2,1e-4)
    q=lambda a:np.clip(a*255+.5,0,255).astype('u1')
    return q(t*.5),q(h),q(H/s*.5+.5)
buf=lambda N:np.stack([np.full((N,N),-1e3,'f4'),np.zeros((N,N),'f4'),np.zeros((N,N),'f4')])
def ground():
    N=512;M=1024;out=[]
    # 0 asphalt, 2.6 m: crushed stone worn flat in dark binder
    b=buf(M);b[0]=noise(M,1.5,1)*.5+1.2;b[1]=.18;b[2]=.5;stones(b,26000,1.8,6.5,2.2,2.2,.25,11)
    H=np.minimum(b[0],np.percentile(b[0],72));isst=b[0]>np.percentile(b[0],30)
    t=np.where(isst,.34+.5*b[1]**1.6,.2)*ao(H,.55,(1.5,4))*(1+.05*noise(M,1,3));out.append(enc(t,b[2],H,N,.8))
    # 1 gravel, 2.6 m
    b=buf(M);b[0]=noise(M,2.2,4)*1.6;b[1]=.55+.1*noise(M,.8,5);b[2]=.5+.12*noise(M,1.5,6);stones(b,30000,1.6,4,1,3,.3,21);stones(b,5200,4,12,2.4,3.5,.25,22);stones(b,260,12,20,1.5,2,.2,23)
    t=(.45+.55*b[1])*ao(b[0],.75)*(1+.06*noise(M,.6,7));out.append(enc(t,np.clip(b[2],0,1),b[0],N,.95))
    # 2 ploughed soil, 3.4 m: crumbly tilth, broken clods, a little straw
    b=buf(M);b[0]=noise(M,2.6,8)*6;b[1]=.5;b[2]=.3;stones(b,60000,1.5,4,1,5,.4,30);stones(b,9000,3,10,1.6,5,.4,31);stones(b,900,8,30,2.6,6,.3,32)
    yy,xx=np.mgrid[0:M,0:M];wp=lambda a:ni.map_coordinates(a,[yy+wy,xx+wx],order=1,mode='wrap').astype('f4');wx,wy=noise(M,2.6,36,6)*5+noise(M,1.6,38,30)*1.6,noise(M,2.6,37,6)*5+noise(M,1.6,39,30)*1.6
    b=np.stack([wp(a) for a in b]);b[0]=bl(b[0],1.2)+noise(M,1.6,9,8)*1.5
    t=(.72+.12*b[1]+.07*noise(M,1,10))*ao(b[0],.8,(2,5,14));c=b.copy();blades(c,420,14,60,2.,9,1,0,6.28,34);sr=c[0]>b[0]+.01;t=np.where(sr,.8+.4*c[1],t);h=np.where(sr,1.,np.clip(.3+.15*noise(M,2.2,40),0,.7));out.append(enc(t,h,c[0],N,1.05))
    # 3 turf seen from above, 2.6 m
    b=buf(M);b[0]=noise(M,2.4,12)*5;b[1]=.12;b[2]=.6;blades(b,46000,14,50,3.4,26,0,0,6.28,41);blades(b,30000,20,64,3.,40,0,0,6.28,42)
    t=(.16+.95*b[1])*ao(b[0],.5,(2,6,14));out.append(enc(t,b[2],b[0],N,.9))
    # 4 stubble and fallen straw on soil, 2.6 m
    b=buf(M);b[0]=noise(M,2.2,13)*4;b[1]=.28+.05*noise(M,1,14);b[2]=.0;stones(b,8000,2,8,1.5,4,.6,51);b[1]=np.where(b[0]>-900,.2+.18*b[1],b[1]);b[2]=.05
    blades(b,9000,20,90,2.8,14,1,.0,6.28,52);blades(b,7000,30,120,3.,18,1,.0,.7,53);t=(.2+.95*b[1])*ao(b[0],.65,(2,5,12));out.append(enc(t,np.where(b[1]>.42,.75+.25*b[2],.1),b[0],N,.95))
    # 5 road damage in road space, 24 m along by 17 m across. tone = tar seal distance, hue = open crack distance, height = patches and stains
    r=np.random.default_rng(5);tar=np.zeros((N,N),bool);crk=np.zeros((N,N),bool)
    def line(m,x0,y0,x1,y1,wob,seed,skip=0):
        n=1400;s=np.linspace(0,1,n);w=noise(1024,3.7,seed)[0];w=np.interp(s*900,np.arange(1024),w);w-=w[0]*(1-s)+w[-1]*s
        dx,dy=x1-x0,y1-y0;L=np.hypot(dx,dy);X=x0+dx*s-dy/L*w*wob;Y=y0+dy*s+dx/L*w*wob
        if skip:
            k=np.interp(s*900,np.arange(1024),noise(1024,2,seed+99)[0]);X,Y=X[k>skip-1],Y[k>skip-1]
        m[(Y.astype(int))%N,(X.astype(int))%N]=True
    for i,x in enumerate([40,135,262,330,455]):line(tar,x,-4,x+r.integers(-26,26),N+4,7,60+i)
    line(tar,0,N*.5+7,N,N*.5+7,3,70,.6);line(tar,0,N*.155,N,N*.155,5,71,1.1);line(tar,150,N*.7,330,N*.76,6,72);line(tar,262,N*.3,330,N*.33,6,73);line(tar,380,N*.86,455,N*.9,5,74)
    for i in range(16):
        x,y=r.random(2)*N;a=r.random()*6.28;l=30+r.random()*90;line(crk,x,y,x+np.cos(a)*l,y+np.sin(a)*l,4,80+i)
    for cx,cy in((90,.26*N),(400,.72*N),(215,.27*N)):   # alligator cracking in the wheel tracks
        p=np.stack([cx+r.normal(0,26,70),cy+r.normal(0,9,70)],1);yy,xx=np.mgrid[0:N,0:N];d=np.sort(np.stack([np.hypot(xx-a,yy-b) for a,b in p]),0);m=(d[1]-d[0]<1.1)&(np.hypot((xx-cx)/60,(yy-cy)/20)<1);crk|=m
    dist=lambda m:ni.distance_transform_edt(~np.tile(m,(3,3)))[N:2*N,N:2*N]
    yy,xx=np.mgrid[0:N,0:N];pt=np.full((N,N),.5)
    def patch(x,y,w,h,v):
        d=np.maximum(abs(((xx-x+N/2)%N)-N/2)-w,abs(yy-y)-h)+noise(N,2,int(x))*.8;k=np.clip(.5-d/5,0,1);pt[:]=pt*(1-k)+v*k
    patch(300,.71*N,46,62,.86);patch(470,.3*N,24,40,.2);patch(60,.9*N,40,26,.75)
    q=lambda a:np.clip(a*255+.5,0,255).astype('u1')
    out.append((q(1-dist(tar)/9),q(1-dist(crk)/5),q(pt+.05*noise(N,1.5,90))));return out
def props():
    N=256;M=512;out=[];yy,xx=np.mgrid[0:M,0:M].astype('f4');rng=np.random.default_rng(7)
    fr=lambda v:v-np.floor(v)
    grain=lambda s,a,b:noise(M,1.6,s,2,1e9,a,b)
    # 0 plain painted or cast surface with faint grime
    H=noise(M,1.2,101)*.3;out.append(enc(1+.035*noise(M,2,102)+.03*noise(M,.5,103),.5+.12*noise(M,2.4,104),H,N))
    # 1 vertical barn boards, 12 across 2.4 m, peeling paint in hue
    u=xx/M*12;i=np.floor(u).astype(int);f=fr(u);rb=rng.random(12);gap=np.minimum(f,1-f)*M/12;gr=grain(105,.045,1)
    H=np.clip(gap/2.2,0,1)*3+(rb[i]-.5)*1.4+gr*.22;t=(.82+.3*rb[i]+.075*gr)*np.clip(.3+gap/2.4,0,1)
    jo=rng.random(12);jd=abs(fr(yy/M-jo[i]+.5)-.5)*M;t*=np.clip(.45+jd/2.5,0,1);H-=np.clip(1-jd/2,0,1)*2
    p=noise(M,2.1,106,1,1e9,.3,1.)+.5*gr+(rb[i]-.5);out.append(enc(t,np.clip((p-.75)*.9,0,1),H,N,1))
    # 2 lap siding, 16 courses over 2.4 m
    f=fr(yy/M*16);H=(f)*3.4+grain(107,1,.06)*.08;t=1-.34*np.clip(1-(1-f)*7,0,1)*1-.05*(1-f);t*=1+.015*grain(108,1,.05);out.append(enc(t,np.clip(.0+.35*(noise(M,2.2,109)-1.2),0,1),-abs(H)*0+H,N))
    # 3 corrugated steel, 24 waves over 2.4 m, sheets lapped every 0.8 m, rust in hue
    c=np.cos(xx/M*24*2*np.pi);sh=np.minimum(fr(yy/M*2),1-fr(yy/M*2))*M/2;H=c*2.4+np.clip(1-sh/2,0,1)*1.5;ru=noise(M,2.1,110,1,1e9,.22,1)*.75+noise(M,1,111)*.3+np.clip(1-sh/14,0,1)*.9
    t=.95+.05*c+.05*noise(M,2,112,1,1e9,.2,1);t*=1-.35*np.clip(1-sh/1.6,0,1);out.append(enc(t,np.clip((ru-1.)*.8,0,1),H,N))
    # 4 shingles, 16 courses over 2.4 m
    r=np.floor(yy/M*16);f=fr(yy/M*16);u=xx/M*10+(r%2)*.5+rng.random(16)[r.astype(int)]*.3;k=np.floor(u).astype(int)%10;g=np.minimum(fr(u),1-fr(u))*M/10;v=rng.random((16,10))[r.astype(int),k]
    H=(f)*2.6+v*.7;t=(.74+.5*v+.1*noise(M,.3,113))*np.clip(.4+g/2.4,0,1)*(1-.5*np.clip(1-(1-f)*6,0,1));out.append(enc(t,v,H,N))
    # 5 baled straw, 1.3 m
    b=buf(M);b[0]=0;b[1]=.3;b[2]=.5;blades(b,9000,22,110,2.6,16,1,0,.9,121);blades(b,3200,14,70,2.4,20,1,0,6.28,122);out.append(enc((.25+.9*b[1])*ao(b[0],.7,(2,5,10)),b[2],b[0],N))
    # 6 concrete, 2.4 m
    H=noise(M,1.4,123)*.5;t=1+.06*noise(M,2.2,124)+.04*noise(M,.4,125);jx=np.minimum(xx,M-xx);t*=np.clip(.55+jx/3,0,1);out.append(enc(t,np.clip(.5+.2*noise(M,2.4,126),0,1),H,N))
    # 7 weathered timber and bark, vertical grain
    gr=grain(127,.035,1);ck=np.clip(noise(M,1.4,128,3,1e9,.03,1)-1.1,0,1);out.append(enc((1+.14*gr)*(1-.55*ck),np.clip(.5+.25*noise(M,2,129,1,1e9,.2,1),0,1),gr-ck*4,N))
    # 8 brick, 2.0 m: 26 courses
    n=26;r=np.floor(yy/M*n);f=fr(yy/M*n);u=xx/M*9+(r%2)*.5;k=np.floor(u).astype(int)%9;g=np.minimum(np.minimum(fr(u),1-fr(u))*M/9,np.minimum(f,1-f)*M/n);v=rng.random((n,9))[r.astype(int),k];m=np.clip(g/2-.4,0,1)
    out.append(enc(m*(.7+.45*v)+(1-m)*1.1+.05*noise(M,.8,130),np.where(m>.5,v*.6,1.),m*3,N))
    return out
if __name__=='__main__':
    out=sys.argv[1];pv=[]
    for nm,L,q in(('ground',ground(),(66,50)),('props',props(),(74,60))):
        A=np.concatenate([np.concatenate((l[0],l[2]),0) for l in L],1);B=np.concatenate([np.concatenate((down(l[1].astype('f4'),2).astype('u1'),),0) for l in L],1)
        for k,I,qq in(('a',A,q[0]),('b',B,q[1])):
            p=f'{out}/{nm}_{k}.webp';Image.fromarray(I).convert('RGB').save(p,'WEBP',quality=qq,method=6);print(p,I.shape,os.path.getsize(p)//1024,'KB')
