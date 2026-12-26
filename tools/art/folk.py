#!/usr/bin/env python3
"""The people who live along the road and the crew that helps them -> data/data_folk.js
   MH=<makehuman data folder> python3 tools/art/folk.py [who ...]
The bodies start from the MakeHuman base mesh, morph targets, skeleton and weights (CC0, read in LICENSE.ASSETS.md; see data/CREDITS.md).
Clothes, hair, hats, colors and poses are made here. Nobody real was used as a reference.
Needs numpy, scipy, trimesh, embreex and fast-simplification. MH needs 3dobjs/base.obj, targets/macrodetails and rigs/default.mhskel + default_weights.mhw.
Each person is one mesh with three poses that share their triangles: 0 standing, 1 and 2 are the two ends of a movement (waving, or bending down and lifting)."""
import sys,os,json,base64,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mh,trimesh,fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));OUT=ROOT+'/data/data_folk.js'
SK=json.load(open(mh.D+'/rigs/default.mhskel'));WT=json.load(open(mh.D+'/rigs/default_weights.mhw'))['weights'];BN=list(SK['bones'])
W=np.zeros((len(mh.base()[0]),len(BN)))
for b,l in WT.items():
    a=np.array(l);W[a[:,0].astype(int),BN.index(b)]=a[:,1]
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def wsum(*names): return W[:,[i for i,b in enumerate(BN) if any(b.startswith(n) for n in names)]].sum(1)
tri=lambda F:np.array([t for f,_ in F for t in ((f[0],f[1],f[2]),(f[0],f[2],f[3])) if len(set(t))==3])
BODY=tri(mh.base()[2]['body']);EYE=np.vstack([tri(mh.base()[2][g]) for g in('helper-l-eye','helper-r-eye')])
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
rng=np.random.default_rng(5)
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def adj(n,F):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A.data[:]=1;return A
def smooth(v,F,n,k=.6):
    A=adj(len(v),F);d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    for _ in range(n): v=v+k*(A@v/d-v)
    return v
def norms(v,F):
    n=np.zeros_like(v);c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])
    for i in range(3): np.add.at(n,F[:,i],c)
    return unit(n)
def noise(p,f,seed=0): # smooth, about -1 to 1
    r=np.random.default_rng(seed);s=0
    for o in range(4): s=s+np.sin(p@(r.normal(size=(3,3))*f*(1.7**o)).T+r.uniform(0,6,3)).prod(1)/(1.4**o)
    return s*.8
# ----- bones: every direction is in the frame of the standing body: x to the person's left, y up, z forward -----
def rot(axis,deg):
    a=unit(np.array(axis,float));t=np.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def turn(a,b):
    a,b=unit(a),unit(b);c=np.cross(a,b);s=np.linalg.norm(c);return np.eye(3) if s<1e-6 else rot(c,np.degrees(np.arctan2(s,a@b)))
def pose(v,P):
    """P: {'aim':{bone:direction},'rot':{bone:(axis,degrees)}} -> one matrix a bone"""
    J=lambda n:v[SK['joints'][n]].mean(0);G={}
    END={'upperarm01':'lowerarm01','lowerarm01':'wrist','upperleg01':'lowerleg01','lowerleg01':'foot'} # an aim is for the whole limb, down to the next joint
    def get(b):
        if b in G: return G[b]
        B=SK['bones'][b];R,t=get(B['parent']) if B['parent'] else (np.eye(3),np.zeros(3));h,e=J(B['head']),J(B['tail']);r=np.eye(3)
        if b in P.get('rot',{}): r=rot(*P['rot'][b])
        if b.split('.')[0] in END: e=J(END[b.split('.')[0]]+b[-2:]+'____head')
        if b in P.get('aim',{}): r=turn(R@(e-h),np.array(P['aim'][b],float))@R; r=R.T@r
        N=R@r;p=R@h+t;G[b]=(N,p-N@h);return G[b]
    return [get(b) for b in BN]
def skin(v,w,G):
    o=np.zeros_like(v)
    for i,(R,t) in enumerate(G):
        k=w[:,i]
        if k.any(): o+=k[:,None]*(v@R.T+t)
    return o
FING={f'finger{i}-{j}.{s}':((0,0,1),(-1 if s=='L' else 1)*(12 if j==1 else 20)) for i in range(2,6) for j in(1,2,3) for s in'LR'}
STAND={'aim':{'upperarm01.L':(.27,-1,-.03),'lowerarm01.L':(.13,-1,.2),'upperarm01.R':(-.25,-1,0),'lowerarm01.R':(-.1,-1,.26),'upperleg01.L':(.1,-1,.03),'lowerleg01.L':(.04,-1,-.05),'upperleg01.R':(-.05,-1,.0),'lowerleg01.R':(-.02,-1,-.04)},'rot':{**FING,'spine03':((0,0,1),1.5)}}
def wave(k): return {'aim':{**STAND['aim'],'upperarm01.R':(-.78,.5,.28),'lowerarm01.R':(-.62+k*.85,1,.18),'upperarm01.L':(.32,-1,.05),'lowerarm01.L':(.12,-1,.35)},'rot':{**{b:r for b,r in FING.items() if b.endswith('L')},'clavicle.R':((0,0,1),-13),'head':((1,0,0),-4),'spine03':((0,0,1),3-k*2)}}
HIP={'aim':{'upperarm01.L':(.75,-.8,-.2),'lowerarm01.L':(-.72,-.62,.35)}} # hand on the hip
def hip(p): return {'aim':{**p['aim'],**HIP['aim']},'rot':p['rot']}
BEND={'aim':{'upperleg01.L':(.24,-.72,.66),'lowerleg01.L':(.02,-.9,-.42),'upperleg01.R':(-.24,-.8,.58),'lowerleg01.R':(-.02,-.88,-.46),'foot.L':(.1,-.45,1),'foot.R':(-.1,-.45,1),'upperarm01.L':(.2,-.85,.62),'lowerarm01.L':(-.08,-.92,.5),'upperarm01.R':(-.2,-.85,.62),'lowerarm01.R':(.08,-.92,.5)},'rot':{**FING,**{f'spine0{i}':((1,0,0),11) for i in range(1,6)},'neck01':((1,0,0),-12),'head':((1,0,0),-14)}}
LIFT={'aim':{**STAND['aim'],'upperleg01.L':(.16,-1,.2),'lowerleg01.L':(.04,-1,-.16),'upperleg01.R':(-.16,-1,.24),'lowerleg01.R':(-.04,-1,-.18),'upperarm01.L':(.3,-.95,.3),'lowerarm01.L':(-.18,-.12,1),'upperarm01.R':(-.3,-.95,.3),'lowerarm01.R':(.18,-.12,1)},'rot':{**FING,'spine04':((1,0,0),4),'spine03':((1,0,0),-4)}}
RES=[STAND,hip(wave(0)),hip(wave(1))];CREW=[STAND,BEND,LIFT]
# ----- who -----
A={'averageweight':1}
def mixw(k,a='averageweight',b='maxweight'): return {a:1-k,b:k}
WHO=[ # skin, hair, top color, sleeve ('long','short'), trousers, boots, hat
 dict(n='farmer',gender='male',race=dict(caucasian=1),old=.8,weight=mixw(.35),skin='#d9a383',hair='#b9b4ab',cut='short',beard='#c4bfb5',top='#5d7894',sleeve='long',plaid='#2f4766',legs='#46566d',boots='#5a4030',hat=('cap','#7b3a2c'),poses=RES,h=1.0),
 dict(n='mother',gender='female',race=dict(caucasian=.8,asian=.2),old=.25,weight=mixw(.2),skin='#dfa988',hair='#6a432a',cut='tail',top='#2f7d78',sleeve='short',legs='#3d5273',boots='#8a7a68',hat=None,poses=RES,h=.965),
 dict(n='daughter',gender='female',race=dict(african=.75,caucasian=.25),old=0,weight=mixw(.15,'averageweight','minweight'),skin='#8a5a3c',hair='#1d1512',cut='bun',top='#d8a02e',sleeve='long',hood=1,legs='#30353f',boots='#c9c5bb',hat=None,poses=RES,h=.93),
 dict(n='crewman',gender='male',race=dict(caucasian=.5,asian=.5),old=.2,weight=mixw(.1),skin='#cd9a74',hair='#2a201a',cut='short',top='#3b444b',sleeve='long',vest='#ff7a1c',legs='#5b5442',boots='#3d2f26',hat=('helmet','#f2efe6'),poses=CREW,h=1.01),
 dict(n='rancher',gender='male',race=dict(african=.35,caucasian=.65),old=.5,weight=mixw(.15),skin='#b57f5a',hair='#3a2b20',cut='short',beard='#4a3a2e',top='#a4493a',sleeve='long',plaid='#e0cfae',legs='#3f4f69',boots='#6a452b',hat=('cowboy','#c8a97a'),poses=RES,h=1.03),
 dict(n='crewwoman',gender='female',race=dict(caucasian=1),old=.15,weight=mixw(.1),skin='#e2b093',hair='#a4622f',cut='tail',top='#33506b',sleeve='long',vest='#c8e62f',legs='#4a4f55',boots='#4a3628',hat=('cap','#33506b'),poses=CREW,h=.97)]
def part(v,F,w,col,n,ao=1): return dict(v=v,F=F,w=w,c=col,n=n)
def take(mask,F): # triangles whose corners are all in the mask
    return F[mask[F].all(1)]
def compact(v,F,*rest):
    u,i=np.unique(F,return_inverse=True);return (v[u],i.reshape(-1,3),*[r[u] for r in rest])
def simplify(p,target):
    v,F,w,c=p
    if len(F)<=target: return p
    nv,nF=fs.simplify(v.astype(np.float32),F.astype(np.int32),target_count=target,agg=6)
    d,i=cKDTree(v).query(nv,k=3);k=1/(d+1e-5);k/=k.sum(1,keepdims=True)
    return nv.astype(float),nF.astype(int),(w[i]*k[...,None]).sum(1),(c[i]*k[...,None]).sum(1)
def ring_mesh(rings,cap=True):
    n=len(rings[0]);v=np.vstack(rings);F=[]
    for i in range(len(rings)-1):
        for k in range(n):
            a,b=i*n+k,i*n+(k+1)%n;F+=[(a,b,b+n),(a,b+n,a+n)]
    if cap:
        for i,s in((0,-1),(len(rings)-1,1)):
            c=len(v);v=np.vstack([v,rings[i].mean(0)]);F+=[(i*n+k,i*n+(k+1)%n,c)[::s] for k in range(n)]
    return v,np.array(F)
def make(o):
    v=mh.build(o['gender'],o['race'],o['old'],{f'expression/units/{q}/mouth-corner-puller':k*.55 for q,k in o['race'].items()},{k:s for k,s in o['weight'].items() if s})
    n0=len(v);y=v[:,1];lo=v[np.unique(BODY),1].min();H=v[np.unique(BODY),1].max()-lo;u=H/17. # u: one decimetre on a body of 1.7 m
    N=norms(v,BODY);Jn=lambda n:v[SK['joints'][n]].mean(0);parts=[]
    one=lambda c,k:np.tile(hexc(c) if isinstance(c,str) else c,(k,1))
    head=wsum('head','jaw','neck','oris','eye','orbi','leva','ocul','temp','riso','special','tongue');hand=wsum('wrist','finger','metacarpal');fore=wsum('lowerarm');upper=wsum('upperarm','shoulder');torso=wsum('spine','clavicle','breast');hips=wsum('root','pelvis');leg=wsum('upperleg','lowerleg');foot=wsum('foot','toe')
    eyeL,eyeR=[v[np.unique(tri(mh.base()[2][g]))].mean(0) for g in('helper-l-eye','helper-r-eye')];eyec=(eyeL+eyeR)/2;top=v[np.unique(BODY),1].max();hc=np.array([0,eyec[1]+.35*u,eyec[2]-.95*u]) # middle of the skull
    # --- skin: head, neck, hands (and bare forearms) ---
    sk=hexc(o['skin']);C=one(sk,n0)
    hairc=hexc(o['hair']);red=np.array([1.06,.86,.82]);yy=v[:,1]-eyec[1];zz=v[:,2]-eyec[2];xx=np.abs(v[:,0])
    face=(head>.5)&(zz>-.6*u);cheek=np.exp(-((xx-.38*u)**2+(yy+.42*u)**2)/(.05*u*u))*face;C*=1+cheek[:,None]*(red-1)*.7
    nose=np.exp(-(xx**2/(.012*u*u)+(yy+.36*u)**2/(.02*u*u)))*face;C*=1+nose[:,None]*(red-1)*.5
    mo=v[np.unique(np.concatenate([np.nonzero(wsum('oris')>.5)[0]]))];mc=mo[mo[:,2]>np.percentile(mo[:,2],60)].mean(0)
    lip=np.exp(-(((v[:,0])/(.24*u))**4+((v[:,1]-mc[1])/(.085*u))**4))*face;C=C*(1-lip[:,None]*.75)+lip[:,None]*.75*(sk*np.array([.78,.5,.48]))
    for e in(eyeL,eyeR):
        d=v-e;so=np.exp(-((d[:,0]/(.22*u))**2+(d[:,1]/(.13*u))**2))*face;C*=1-so[:,None]*.42
        br=np.exp(-((d[:,0]/(.2*u))**4+((d[:,1]-.2*u+np.abs(d[:,0])*.12)/(.05*u))**4))*face;C=C*(1-br[:,None]*.6)+br[:,None]*.6*hexc(o['hair'])*.75
    line=eyec[1]+.62*u # hairline
    if o.get('beard'):
        be=np.clip((mc[1]+.02*u-v[:,1]+np.clip((xx-.3*u)*1.6,0,9))/(.1*u),0,1)*np.clip((v[:,1]-(mc[1]-.75*u))/(.2*u),0,1)*face*np.clip((zz+.75*u)/(.3*u),0,1);mu=np.exp(-((v[:,0]/(.3*u))**4+((v[:,1]-mc[1]-.13*u)/(.055*u))**4))*face
        be=np.maximum(be*(1-lip),mu);C=C*(1-be[:,None]*.8)+be[:,None]*.8*hexc(o['beard'])
    inner=(head>.5)&(np.einsum('ij,ij->i',N,unit(v-hc))<-.2)&(zz<.1*u)&(v[:,1]<eyec[1])&(xx<.5*u)&(v[:,1]>mc[1]-.3*u)&(wsum('neck')<.05) # inside of the mouth
    nk=Jn('neck01____head');wr=Jn('wrist.L____head');elb=Jn('lowerarm01.L____head');along=((np.c_[xx,v[:,1:]]-elb)@(wr-elb))/((wr-elb)@(wr-elb)) # 0 at the elbow, 1 at the wrist
    limb=(fore+hand+upper)>.5
    bare=(head>.02)&(torso<.98)|((torso>.4)&(v[:,1]>nk[1]-1.1*u)&(xx<1.1*u))|limb&(along>(-.75 if o['sleeve']=='short' else .72))
    # hair is painted on the skin first, so that nothing shines through the shell above it
    phi=np.degrees(np.arctan2(xx,v[:,2]-hc[2]));edge=np.interp(phi,[0,35,58,72,84,100,125,180],np.array([.6,.57,.36,.05,-.12,-.05,-.6,-1.0])*u)+eyec[1]
    ears=np.linalg.norm(smooth(v,take(head>.5,BODY),14)-v,axis=1)>.17*u;inn=np.clip((v[:,1]-edge)/(.22*u),0,1)*(head>.5)*~(ears&(phi>74)&(phi<122)&(v[:,1]<eyec[1]+.3*u))
    C=C*(1-inn[:,None])+inn[:,None]*hairc*.8
    F=take(bare&~inner,BODY);p=compact(v,F,W,C);hF=p[2][:,[i for i,b in enumerate(BN) if b in('head','jaw') or b.startswith(('oris','eye','orbi','leva','ocul','temp','riso','special'))]].sum(1)[p[1]].mean(1)
    a=compact(p[0],p[1][hF>.35],p[2],p[3]);b=compact(p[0],p[1][hF<.8],p[2],p[3]);parts+=[simplify(a,1250),simplify(b,820 if o['sleeve']=='long' else 1000)]
    e=compact(v,EYE,W,one('#e9e4da',n0));d=np.minimum(np.linalg.norm((e[0]-eyeL)[:,:2],axis=1),np.linalg.norm((e[0]-eyeR)[:,:2],axis=1));fr=e[0][:,2]>eyec[2];e[3][(d<.075*u)&fr]=hexc('#2a1c14');parts.append(simplify(e,150))
    # --- hair: a shell over the scalp ---
    thick=np.clip((v[:,1]-edge)/(.5*u),0,1)**.6;F=take(inn>.03,BODY);q=v+(smooth(v,F,5)-v)*thick[:,None];q=q+unit(q-hc)*(((.2 if o['cut']=='short' else .27)*u)*thick*(1+.3*noise(v/u,2.2,7)))[:,None];hs=(.86+.2*noise(np.c_[v[:,0]*5,v[:,1]*.8,v[:,2]*1.2]/u,1.6,3))[:,None]*hairc;parts.append(simplify(compact(q,F,W,np.clip(hs,0,1)),420))
    hw=np.zeros(len(BN));hw[BN.index('head')]=1
    def solid(v_,F_,c,w=hw): parts.append((np.asarray(v_,float),np.asarray(F_),np.tile(w,(len(v_),1)),one(c,len(v_)) if not isinstance(c,np.ndarray) else c))
    ang=np.arange(12)/12*2*np.pi
    if o['cut']=='tail':
        path=[(0,.55,-1.0,.16),(0,.62,-1.25,.25),(0,.35,-1.5,.3),(0,-.25,-1.6,.29),(0,-.95,-1.55,.24),(0,-1.55,-1.45,.13),(0,-1.75,-1.42,.03)]
        R=[np.c_[np.cos(ang)*r*u,np.full(12,(yy_)*u)+np.sin(ang)*r*u*(.9 if i<2 else .1),np.sin(ang)*r*u*(.3 if i<2 else .8)]+[0,eyec[1],eyec[2]+zc*u] for i,(x,yy_,zc,r) in enumerate(path)];vv,ff=ring_mesh(R);solid(vv,ff[:,::1],np.clip((.8+.25*noise(np.c_[vv[:,0]*6,vv[:,1]*.5,vv[:,2]]/u,1.5,9))[:,None]*hairc,0,1))
    if o['cut']=='bun':
        s=trimesh.creation.icosphere(2,.5*u);vv=np.array(s.vertices);vv=vv*(1+.06*noise(vv/u,7,2))[:,None]+[0,top-.0*u,eyec[2]-1.35*u];solid(vv,s.faces,np.clip((.9+.3*noise(vv/u,6,4))[:,None]*hairc,0,1))
    # --- clothes: the body under them, smoothed so that no muscles show, blown up a little, with folds ---
    def cloth(mask,puff,sm,color,tris,fold=.05,seed=1,kind=0,cut=None):
        F=take(mask,BODY);q=drape(v,F,sm);n=norms(q,F);f=noise(np.c_[v[:,0]*.9,v[:,1]*1.5,v[:,2]*.9]/u,.75,seed)
        q=q+n*((puff if np.isscalar(puff) else puff[:,None])*u)+n*(f*fold*u)[:,None]
        if cut: # pull the open edges onto a clean line
            e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);a,k=np.unique(e,axis=0,return_counts=True);bd=np.unique(a[k==1])
            for test,fix in cut:
                b=bd[test[bd]];q[b]=fix(q[b],b)
        c=one(color,n0)*(1+.10*np.clip(f,-1,1))[:,None]
        parts.append((*simplify(compact(q,F,W,np.clip(c,0,1)),tris),kind));return q
    # loose cloth hangs: it bridges every hollow and falls straight from the widest place
    def drape(v,F,sm):
        a=smooth(v,F,sm,.55);t=np.clip((torso+hips+leg-.6)/.3,0,1)*(1-np.clip((upper+fore)/.25,0,1))*np.clip((nk[1]-.5*u-v[:,1])/(1.2*u),0,1)
        if v[F[:,0],1].mean()<Jn('spine05____head')[1]: return a # trousers
        k=np.unique(F);k=k[t[k]>.5];cz=nk[2]*.5+Jn('spine04____head')[2]*.5;an=lambda q:np.arctan2(q[:,0],q[:,2]-cz);y0,y1=v[k,1].min(),nk[1]
        nA,nY=48,44;G=np.zeros((nA,nY));ia=((an(a)+np.pi)/(2*np.pi)*nA).astype(int)%nA;iy=np.clip((v[:,1]-y0)/(y1-y0)*nY,0,nY-1).astype(int);rr=np.hypot(a[:,0],a[:,2]-cz);np.maximum.at(G,(ia[k],iy[k]),rr[k])
        dy=(y1-y0)/nY
        for _ in range(3):
            for y in range(1,nY): G[:,y]=np.maximum(G[:,y],G[:,y-1]-.10*dy) # down to up
            for y in range(nY-2,-1,-1): G[:,y]=np.maximum(G[:,y],G[:,y+1]-.03*dy)
            # flat across: no point may lie inside the line between two others of the same height
            for y in range(nY):
                A_=(np.arange(nA)+.5)/nA*2*np.pi-np.pi;P_=np.c_[np.sin(A_),np.cos(A_)]*G[:,y:y+1]
                h=P_[__import__('scipy.spatial',fromlist=['x']).ConvexHull(P_).vertices];e=np.roll(h,-1,0)-h;n_=unit(np.c_[e[:,1],-e[:,0]]);o_=(n_*h).sum(1);D=np.c_[np.sin(A_),np.cos(A_)]@n_.T;G[:,y]=np.where(D>1e-6,o_/np.maximum(D,1e-6),9e9).min(1)
        for _ in range(4): G=(np.roll(G,1,0)+np.roll(G,-1,0)+2*G+np.c_[G[:,:1],G[:,:-1]]+np.c_[G[:,1:],G[:,-1:]])/6
        fa=(an(a)+np.pi)/(2*np.pi)*nA-.5;fy=np.clip((v[:,1]-y0)/(y1-y0)*nY-.5,0,nY-1.001);i0=np.floor(fa).astype(int);j0=np.floor(fy).astype(int);x,y=fa-i0,fy-j0;g=(G[i0%nA,j0]*(1-x)+G[(i0+1)%nA,j0]*x)*(1-y)+(G[i0%nA,j0+1]*(1-x)+G[(i0+1)%nA,j0+1]*x)*y
        b=a.copy();f=np.clip(g/np.maximum(rr,1e-6),1,4);b[:,1]+=(smooth(b,F,8)[:,1]-b[:,1]);b[:,0]*=f;b[:,2]=cz+(a[:,2]-cz)*f;return smooth(a+(b-a)*t[:,None],F,5,.5)
    waist=Jn('spine05____head')[1];crotch=Jn('upperleg01.L____head')[1]-.75*u
    ank=Jn('foot.L____head')[1]
    # trousers sit under the shirt and over the boots
    lp=np.where(v[:,1]<crotch-1*u,.2+.12*np.clip((crotch-v[:,1])/(6*u),0,1),.13)
    cloth(((leg+hips+foot+torso)>.9)&(v[:,1]<waist+.9*u)&(v[:,1]>ank-.12*u),lp,7,o['legs'],850,.055,2,3,[(v[:,1]<ank+1.5*u,lambda q,b:np.c_[q[:,0],np.full(len(q),ank-.1*u),q[:,2]])])
    hem=Jn('upperleg01.L____head')[1]-(.35 if not o.get('hood') else .1)*u;neckY=Jn('neck01____head')[1]
    sl=(upper>.0) if o['sleeve']=='long' else (upper>.35)
    neckline=lambda p:nk[1]+.42*u-.62*(p[:,2]-nk[2])  # higher at the back
    SM=(leg+hips+torso+upper+fore+head+hand>.9)&(v[:,1]>hem)&(v[:,1]<neckline(v))&(head<.9)&((along<(.97 if o['sleeve']=='long' else -.38))|~limb)
    ends=[((v[:,1]<hem+1.2*u)&~limb,lambda q,b:np.c_[q[:,0],np.full(len(q),hem-.05*u),q[:,2]]),((v[:,1]>nk[1]-1.2*u)&(xx<1.3*u),lambda q,b:np.c_[q[:,0],neckline(q)-.05*u,q[:,2]])]
    def cuff(q,b): # onto the plane across the arm
        s_=np.sign(q[:,:1]);p=np.c_[np.abs(q[:,0]),q[:,1:]];A_=elb if o['sleeve']=='long' else Jn('upperarm01.L____head');d=unit(wr-elb if o['sleeve']=='long' else elb-A_);t=(p-A_)@d;p=p+np.outer(np.median(t)-t,d);return np.c_[p[:,:1]*s_,p[:,1:]]
    ends.append((limb,cuff));sp=np.full(n0,.2 if not o.get('hood') else .3);sp=np.where((torso+hips)>.6,sp+.1*np.clip((nk[1]-v[:,1])/(4*u),0,1),sp)
    cloth(SM,sp,9,o['top'],1250,.075,1,1 if o.get('plaid') else 4,ends)
    if o.get('vest'):
        VM=((torso+hips+upper+leg+head)>.95)&(fore<.02)&(v[:,1]>hem+.4*u)&(v[:,1]<neckline(v)-.25*u)&(xx<Jn('upperarm01.L____head')[0]+.1*u)
        cloth(VM,.45,10,o['vest'],700,.05,4,2,[((v[:,1]<hem+1.6*u),lambda q,b:np.c_[q[:,0],np.full(len(q),hem+.4*u),q[:,2]]),((v[:,1]>nk[1]-1.6*u)&(xx<1.1*u),lambda q,b:np.c_[q[:,0],neckline(q)-.35*u,q[:,2]])])
    if o.get('plaid'): # shirt collar
        a2=np.arange(14)/14*2*np.pi;R=[]
        for r_,dy in((.64,.2),(.8,.12),(.94,-.14)):
            x,z=np.cos(a2)*r_*u*.98,np.sin(a2)*r_*u+nk[2]+.05*u;R.append(np.c_[x,neckline(np.c_[x,x,z])+dy*u-.05*u,z])
        vv,ff=ring_mesh(R,False);w=np.zeros(len(BN));w[BN.index('spine01')]=.5;w[BN.index('neck01')]=.5;solid(vv,ff,np.clip(hexc(o['top'])*.9,0,1).reshape(1,3).repeat(len(vv),0),w)
    if o.get('hood'):
        c0=np.array([0,neckY+.2*u,Jn('neck01____head')[2]-.35*u]);a2=np.arange(18)/18*2*np.pi;R=[]
        for r,yy_,th in((.72,.25,.0),(.98,.32,.0),(1.12,.1,0),(1.02,-.2,0),(.8,-.3,0)): R.append(np.c_[np.cos(a2)*r*u*1.02,np.full(18,yy_*u)-np.where(np.sin(a2)>0,.5,-.1)*np.abs(np.sin(a2))*u*.8,np.sin(a2)*r*u]+c0)
        vv,ff=ring_mesh(R,False);w=np.zeros(len(BN));w[BN.index('spine01')]=1;solid(vv,ff,np.clip((1+.08*noise(vv/u,2,6))[:,None]*hexc(o['top'])*.93,0,1),w)
    # boots: the outside of the foot, without toes
    for sd in(1,-1):
        fm=(v[:,0]*sd>0)&((foot+leg)>.9);a_=Jn('foot.'+('L' if sd>0 else 'R')+'____head')
        for sel in((v[:,1]<lo+.62*u),(v[:,2]<a_[2]+.55*u)&(v[:,1]<ank+1.0*u)):
            p_=v[fm&sel&(foot+leg>.9)&(np.unique(BODY,return_index=False).max()>=np.arange(n0))&np.isin(np.arange(n0),np.unique(BODY))];hu=trimesh.convex.convex_hull(p_);hu=hu.subdivide();vv=np.array(hu.vertices);ff=np.array(hu.faces);vv=smooth(vv,ff,3,.5);vv=vv+norms(vv,ff)*.13*u;vv[:,1]=np.maximum(vv[:,1],lo-.1*u)
            c=one(o['boots'],len(vv))*(1+.08*noise(vv/u,3,8))[:,None];c[vv[:,1]<lo+.1*u]=hexc('#2a2623') if o['boots']!='#c9c5bb' else hexc('#f0eee8')
            w=np.zeros((len(vv),len(BN)));up=np.clip((vv[:,1]-ank+.2*u)/(.5*u),0,1);w[:,BN.index('foot.'+'RL'[sd>0])]=1-up;w[:,BN.index('lowerleg02.'+'RL'[sd>0])]=up;parts.append(simplify((vv,ff,w,np.clip(c,0,1)),150))
    # hats
    if o['hat']:
        k,col=o['hat'];hx=v[(head>.5)&(v[:,1]>line)];rx,rz=np.abs(hx[:,0]).max()+.2*u,(hx[:,2].max()-hx[:,2].min())/2+.2*u;cz=(hx[:,2].max()+hx[:,2].min())/2;a=np.arange(20)/20*2*np.pi;base=line-.02*u;ht=top-base+.12*u
        ring=lambda r,h,b=0,sx=1:np.c_[np.cos(a)*rx*r*sx,np.full(20,base+h)+b,np.sin(a)*rz*r+cz]
        if k in('cap','helmet'):
            big=1.06 if k=='helmet' else 1.;vv,ff=ring_mesh([ring(1.01*big,-.05*u)]+[ring(1.03*big*np.cos(t)**.8,(.12*u+(ht*(1.2 if k=='cap' else 1.45)-.12*u)*np.sin(t))) for t in(.05,.35,.65,.95,1.2,1.4,1.52)]);solid(vv,ff[:,::-1],np.clip((1+.04*noise(vv/u,2,3))[:,None]*hexc(col),0,1))
            if k=='cap':
                b=np.linspace(-1.15,1.15,11);P=[];
                for r,dy in((1.0,.12),(1.32,.1),(1.62,-.02)): P.append(np.c_[np.sin(b)*rx*(1+(r-1)*.35),base+dy*u-.13*u*np.abs(np.sin(b))**2,cz+np.cos(b)*rz*r+0*b])
                m=11;up=np.vstack(P);dn=up-[0,.07*u,0];vv=np.vstack([up,dn]);ff=[]
                for i in range(2):
                    for j in range(m-1): p0=i*m+j;ff+=[(p0,p0+m,p0+m+1),(p0,p0+m+1,p0+1)];p1=p0+3*m;ff+=[(p1,p1+m+1,p1+m),(p1,p1+1,p1+m+1)]
                for j in range(m-1): p0=2*m+j;ff+=[(p0,p0+3*m,p0+3*m+1),(p0,p0+3*m+1,p0+1)]
                solid(vv,ff,col)
            else:
                vv,ff=ring_mesh([ring(1.06,.0),ring(1.24,-.06*u),ring(1.24,-.12*u),ring(1.06,-.08*u)],False);solid(vv,ff[:,::1],col)
        else:
            curl=lambda r:np.abs(np.cos(a))**3*.55*u*r-np.abs(np.sin(a))**2*.12*u*r
            vv,ff=ring_mesh([ring(1.02,-.02*u),ring(1.45,-.02*u,curl(.3)),ring(1.7,.02*u,curl(.62)),ring(1.71,.07*u,curl(.62)),ring(1.45,.07*u,curl(.3)),ring(1.04,.1*u),ring(1.02,.3*u),ring(.98,ht*.75),ring(.93,ht*1.12),ring(.8,ht*1.32),ring(.6,ht*1.34),ring(.35,ht*1.2,0,.6),ring(.05,ht*1.15)]);c=np.clip((1+.05*noise(vv/u,2,3))[:,None]*hexc(col),0,1);c[20*5:20*7]=hexc('#4a2f20');solid(vv,ff[:,::-1],c)
    # --- put together, shade where little sky gets in, pose ---
    V=[];FF=[];WW=[];CC=[];KK=[];k=0
    for a_,b_,c_,d_,*q_ in parts: V.append(a_);FF.append(b_+k);WW.append(c_);CC.append(d_);KK.append(np.full(len(a_),q_[0] if q_ else 0));k+=len(a_)
    V,FF,WW,CC=np.vstack(V),np.vstack(FF),np.vstack(WW),np.vstack(CC)
    WW/=np.maximum(WW.sum(1,keepdims=True),1e-9);P=[]
    for ps in o['poses']:
        q=skin(V,WW,pose(v,ps));q[:,1]-=q[:,1].min();q[:,[0,2]]-=q[np.argsort(q[:,1])[:200]][:,[0,2]].mean(0);P.append(q*(1.72*o['h']/H))
    # light from above and the sides, blocked by the body itself; measured in the standing pose
    m=trimesh.Trimesh(P[0],FF,process=False);n=norms(P[0],FF);d=unit(rng.normal(size=(72,3))+[0,.55,0]);hit=np.zeros(len(V));tot=np.zeros(len(V))
    for x in d:
        g=n@x;ok=g>.05;r=np.zeros(len(V),bool);r[ok]=m.ray.intersects_any(P[0][ok]+n[ok]*.012+x*.004,np.tile(x,(ok.sum(),1)));hit+=g.clip(0)*~r;tot+=g.clip(0)
    ao=(hit/np.maximum(tot,1e-6));ao=ao*.75+.25;CC=np.clip(CC*(ao**.8)[:,None],0,1)
    if '-v' in sys.argv: print(o['n'],len(V),'points',len(FF),'triangles')
    # what the shader needs to draw cloth: a point on the body in decimetres (x, up from the waist, z) and the kind: 1 plaid, 2 safety vest, 3 denim, 4 plain cloth
    return P,FF,CC,np.c_[V[:,0],V[:,1]-waist,V[:,2]]/u,np.concatenate(KK)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def main():
    out=[]
    for o in WHO:
        P,F,C,X,K=make(o);s=max(np.abs(p).max() for p in P);out.append(dict(n=o['n'],s=round(float(s),4),v=len(P[0]),p=[b64(np.round(p/s*32767).astype('<i2')) for p in P],c=b64(np.round(C*255).astype('u1')),x=b64(np.round(X*2000).clip(-32767,32767).astype('<i2')),k=b64(K.astype('u1')),q=o.get('plaid',''),i=b64(F.astype('<u2'))))
    open(OUT,'w').write('// people along the road, made by tools/art/folk.py from the CC0 MakeHuman base mesh\nwindow.FOLK='+json.dumps(out,separators=(',',':'))+';\n');print(OUT,os.path.getsize(OUT)//1024,'KB')
main()
