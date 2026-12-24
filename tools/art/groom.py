"""Hair strands, brows, lashes, beards, clothes and props for faces.py. Blender space: z up, the face looks along -y, one unit is 10 cm."""
import bpy, math, numpy as np
from scipy.spatial import cKDTree
from mathutils import Vector
from mathutils.bvhtree import BVHTree
rg=np.random.default_rng(11)
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

class Head:
    """the subdivided body as plain arrays, with quick nearest-surface lookups"""
    def __init__(s,H):
        dg=bpy.context.evaluated_depsgraph_get();me=H['body'].evaluated_get(dg).to_mesh();n=len(me.vertices)
        co=np.empty(n*3);me.vertices.foreach_get('co',co);no=np.empty(n*3);me.vertices.foreach_get('normal',no);s.co=co.reshape(-1,3);s.no=no.reshape(-1,3)
        me.calc_loop_triangles();t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',t);s.tri=t.reshape(-1,3)
        s.at={k:np.array([a.value for a in me.attributes[k].data]) for k in ('lips','red','orbit','beard')}
        s.kd=cKDTree(s.co);s.bvh=BVHTree.FromPolygons([tuple(q) for q in s.co],[tuple(int(a) for a in q) for q in s.tri])
        s.eye=H['eye'];s.ez=s.eye[2];s.ex=abs(s.eye[0]);s.top=s.co[:,2].max();h=s.co[(s.co[:,2]>s.ez-.2)&(s.co[:,2]<s.ez+.4)];s.cy=(h[:,1].min()+h[:,1].max())/2;s.cx=0
        s.w=h[abs(h[:,1]-s.cy)<.25][:,0].max()
        s.hh=(s.co[:,2]-s.ez)/(s.top-s.ez);s.az=np.degrees(np.arctan2(np.abs(s.co[:,0]),-(s.co[:,1]-s.cy)))   # height above the eyes 0..1, angle from the front 0..180
    def front(s,x,z):
        """points on the face seen straight from the front"""
        P=[];N=[]
        for a,b in zip(x,z):
            l,n,_,_=s.bvh.ray_cast(Vector((a,-6,b)),Vector((0,1,0)));l=l or Vector((a,-1,b));n=n or Vector((0,-1,0));P.append(l);N.append(n if n.y<0 else -n)
        return np.array(P),np.array(N)
    def roots(s,N,weight):
        """scatter points over the skin; weight is a per-vertex density"""
        a,b,c=(s.co[s.tri[:,i]] for i in range(3));ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)*weight[s.tri].mean(1);t=rg.choice(len(ar),N,p=ar/ar.sum())
        u,v=rg.random(N),rg.random(N);f=u+v>1;u[f],v[f]=1-u[f],1-v[f];w=np.stack([1-u-v,u,v],1)[:,:,None]
        return (s.co[s.tri[t]]*w).sum(1),nrm((s.no[s.tri[t]]*w).sum(1))
    def out(s,p,gap):
        """keep strands outside the skin by gap"""
        _,i=s.kd.query(p);d=((p-s.co[i])*s.no[i]).sum(1);k=np.maximum(gap-d,0);return p+s.no[i]*k[:,None]

def grow(h,root,n,length,comb,K=14,grav=.25,lift=.35,gap=.03,wave=0,curl=0,end=None,clump=0,nclump=400,frizz=.012):
    """march strands from the roots: combed, pulled down, pushed out of the head, then gathered into locks"""
    N=len(root);length=np.broadcast_to(length,(N,)).copy()*(1+rg.normal(0,.05,N));seg=(length/(K-1))[:,None];gap=np.broadcast_to(gap,(N,))
    d=nrm(n*lift+comb);p=root.copy();P=[p];ph=rg.random(N)*6.28
    for k in range(1,K):
        t=k/(K-1);d=nrm(d+np.array([0,0,-1])*grav*(0.4+t))
        if end is not None: d=nrm(d+end(p,t))
        q=h.out(p+d*seg,gap*min(1,k/3));d=nrm(q-p);p=q;P.append(p)
    P=np.stack(P,1);t=np.linspace(0,1,K)[None,:,None]
    if clump:
        c=rg.choice(N,min(nclump,N),replace=False);_,i=cKDTree(root[c]).query(root);P=P+(P[c[i]]-P-(root[c[i]]-root)[:,None]*.25)*(clump*np.clip(t*1.6,0,1)**1.2)
    f=np.cumsum(rg.normal(0,frizz,(N,K,3)),1)*t;P=P+f
    if wave: a=t[:,:,0]*wave*6.28+ph[:,None]*.35;P[:,:,0]+=np.sin(a)*curl*t[:,:,0];P[:,:,1]+=np.cos(a*1.1)*curl*t[:,:,0]
    return P
def hair_mat(name,col,rough=.28,rad=.42,rand=.35,coat=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n,l=m.node_tree.nodes,m.node_tree.links;n.clear();h=n.new('ShaderNodeBsdfHairPrincipled');h.parametrization='COLOR'
    c=int(col[1:],16);L=[(q/255)**2.2 for q in (c>>16,c>>8&255,c&255)];h.inputs['Color'].default_value=(*L,1);h.inputs['Roughness'].default_value=rough;h.inputs['Radial Roughness'].default_value=rad
    for k,v in (('Random Color',rand),('Random Roughness',.2),('Coat',coat)):
        if k in h.inputs: h.inputs[k].default_value=v
    if rand: # lighter and darker strands
        i=n.new('ShaderNodeHairInfo');r=n.new('ShaderNodeMapRange');r.inputs[3].default_value=1-rand;r.inputs[4].default_value=1+rand;l.new(i.outputs['Random'],r.inputs[0]);x=n.new('ShaderNodeVectorMath');x.operation='SCALE';x.inputs[0].default_value=L;l.new(r.outputs[0],x.inputs['Scale']);l.new(x.outputs[0],h.inputs['Color'])
    o=n.new('ShaderNodeOutputMaterial');l.new(h.outputs[0],o.inputs[0]);return m
def strands(name,P,mat,r0=.0055,r1=.0012):
    N,K,_=P.shape;c=bpy.data.hair_curves.new(name);c.add_curves([K]*N);c.points.foreach_set('position',P.astype(np.float32).ravel())
    r=np.tile(np.linspace(r0,r1,K),N).astype(np.float32);a=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',r);c.materials.append(mat)
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return o

def scalp(h,front=.6,temple=.5,side=-.12,nape=-.75,fade=.05):
    """density over the scalp with a natural hairline; ears are left out"""
    a=np.array([0,38,62,80,98,112,180]);lo=np.array([front,front+.02,temple,side,.18,nape*.6,nape]);line=np.interp(h.az,a,lo)
    ear=(np.abs(h.co[:,0])>h.w*.99)&(h.hh<.3)&(h.hh>-.5)&(np.abs(h.az-95)<22)
    return smooth(line-fade,line+fade,h.hh)*(~ear)*(h.co[:,2]>h.ez-.95)
def brows(h,mat,thick=1,angle=0,arch=1,dens=230,inner=.3,outer=1.95):
    for s in (1,-1):
        t=rg.random(dens)**.85;x=h.ex*(inner+(outer-inner)*t);z=h.ez+.215+.075*arch*np.sin(np.clip(t*1.15,0,1)*math.pi*.82)-.085*np.clip(t-.62,0,1)/.38+angle*(1-t)*.08+rg.normal(0,.017*thick*(1.15-t*.75),dens)
        p,n=h.front(x*s,z);d=nrm(np.stack([s*(.35+t),0*t-.1,.75*(1-t)-.28*t],1)+rg.normal(0,.12,(dens,3))+n*.18);L=(.10*(1-t*.3))[:,None]*rg.uniform(.7,1.1,(dens,1))
        T=np.linspace(0,1,5)[None,:,None];P=(p-n*.004)[:,None]+d[:,None]*L[:,None]*T+n[:,None]*.012*T;P[:,:,2]-=(T[:,:,0]**2)*.012;strands('brow',P,mat,.0048*(.8+.3*thick),.001)
def lashes(H,h,mat,L=1):
    for g,s in (('helper-l-eyelashes-2',1),('helper-r-eyelashes-2',-1),('helper-l-eyelashes-1',1),('helper-r-eyelashes-1',-1)):
        up=g[-1]=='2';c=h.eye*np.array([s,1,1]);P=[]
        for q,_ in H['F'][g]:
            p=H['bv'][q];d=np.linalg.norm(p-c,axis=1);i=np.argsort(d);a,b=p[i[:2]].mean(0),p[i[2:]].mean(0)
            for _ in range(4 if up else 1):
                o=rg.normal(0,.007,3)*(1,.3,.2);e=(b-a)*(.72 if up else .22)*L+rg.normal(0,.008,3);T=np.linspace(0,1,5)[:,None];P.append(a+o+e*T+np.array([0,0,.03 if up else -.004])*T**2)
        strands('lash',np.array(P),mat,.0036 if up else .0022,.0007)

# ---- shapes -------------------------------------------------------------------------------------------------
def tube(name,pts,r,mat,closed=False,flat=1,res=4):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('NURBS' if len(pts)>4 else 'POLY');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    s.use_cyclic_u=closed;s.use_endpoint_u=not closed;s.order_u=4;s.resolution_u=6;c.materials.append(mat);o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return o
def grid(G,name,P,mat,wrap=False,sub=2,thick=0):
    """a surface from a rows x columns array of points"""
    a,b,_=P.shape;f=[[i*b+j,i*b+(j+1)%b,(i+1)*b+(j+1)%b,(i+1)*b+j] for i in range(a-1) for j in range(b if wrap else b-1)];o=G['mesh'](name,P.reshape(-1,3),f,mat,sub=0)
    if thick: m=o.modifiers.new('t','SOLIDIFY');m.thickness=thick;m.offset=0
    if sub: m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=sub
    return o
def cloth_mat(G,name,col,weave=60,rough=.85,k=.25,col2=None):
    m=G['principled'](name,col,rough,Sheen_Weight=.35);n,l=m.node_tree.nodes,m.node_tree.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');h=None
    for ax in ('X','Z'):
        w=n.new('ShaderNodeTexWave');w.bands_direction=ax;w.inputs['Scale'].default_value=weave;w.inputs['Distortion'].default_value=.6;l.new(tc.outputs['Object'],w.inputs[0])
        if h: x=n.new('ShaderNodeMath');x.operation='ADD';l.new(h,x.inputs[0]);l.new(w.outputs['Fac'],x.inputs[1]);h=x.outputs[0]
        else: h=w.outputs['Fac']
    q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=1.6;q.inputs['Detail'].default_value=5;l.new(tc.outputs['Object'],q.inputs[0]);b1=n.new('ShaderNodeBump');b1.inputs['Strength'].default_value=k;b1.inputs['Distance'].default_value=.02;l.new(h,b1.inputs['Height']);b2=n.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.5;b2.inputs['Distance'].default_value=.12;l.new(q.outputs['Fac'],b2.inputs['Height']);l.new(b1.outputs[0],b2.inputs['Normal']);l.new(b2.outputs[0],b.inputs['Normal'])
    r=n.new('ShaderNodeMix');r.data_type='RGBA';l.new(q.outputs['Fac'],r.inputs[0]);L=G['lin'](col);r.inputs[6].default_value=tuple(a*.55 for a in L[:3])+(1,);r.inputs[7].default_value=tuple(min(1,a*1.35) for a in L[:3])+(1,);l.new(r.outputs[2],b.inputs['Base Color']);return m
def shirt(G,H,h,mat,off=.12,neck=(.55,.1),collar=None,cmat=None,vneck=0):
    """cloth over the shoulders: the body pushed out, smoothed and folded. neck=(front drop, back drop) below the jaw line"""
    bv,F=H['bv'],H['F'];nz=h.ez-1.02;y0,y1=h.co[:,1].min(),h.co[:,1].max()
    cut=lambda p:nz-neck[1]-(neck[0]-neck[1])*np.clip((h.cy+.35-p[:,1])/1.1,0,1)-vneck*np.clip(1-np.abs(p[:,0])/.42,0,1)*(p[:,1]<h.cy)
    f=[q[0] for q in F['body'] if bv[q[0],2].min()>2.9 and (bv[q[0],2]<cut(bv[q[0]])).all()];u=np.unique(np.concatenate(f));ix=np.full(len(bv),-1);ix[u]=np.arange(len(u));o=G['mesh']('shirt',bv[u],[[int(ix[a]) for a in q] for q in f],mat)
    for t,kw in (('SMOOTH',dict(factor=.6,iterations=9)),('SUBSURF',dict(levels=2,render_levels=2)),('DISPLACE',dict(strength=off,mid_level=0))):
        m=o.modifiers.new(t,t)
        for a,b in kw.items(): setattr(m,a,b)
    tx=bpy.data.textures.new('folds','CLOUDS');tx.noise_scale=.55;tx.noise_depth=2;m=o.modifiers.new('fold','DISPLACE');m.texture=tx;m.strength=.13;m.mid_level=.5;m=o.modifiers.new('th','SOLIDIFY');m.thickness=.05
    # the neck opening, as a ring of points ordered by angle
    e={};[e.__setitem__(k,e.get(k,0)+1) for q in f for k in [tuple(sorted((q[i],q[(i+1)%len(q)]))) for i in range(len(q))]]
    r=np.unique([a for k,c in e.items() if c==1 for a in k]);r=bv[r];r=r[r[:,2]>cut(r)-.45];r=r[np.abs(r[:,0])<.95];a=np.arctan2(r[:,0],-(r[:,1]-h.cy-.1));T=np.linspace(-math.pi,math.pi,40,endpoint=False);i=np.argsort(a);a,r=a[i],r[i]
    ring=np.stack([np.interp(T,np.r_[a-6.2832,a,a+6.2832],np.tile(r[:,k],3)) for k in range(3)],1);c=ring.mean(0)
    for _ in range(3): ring=(np.roll(ring,1,0)+ring*2+np.roll(ring,-1,0))/4
    o_=nrm((ring-c)*(1,1,0));H['ring'],H['ringo'],H['ringT']=ring,o_,T
    cm=cmat or mat
    if collar=='crew': tube('rib',ring+o_*(off*.55),.06,cm,True)
    if collar=='stand': grid(G,'collar',np.stack([ring+o_*(off*.3)-[0,0,.08],ring+o_*(off*.6)+[0,0,.12],ring+o_*(off*.9)+[0,0,.34],ring+o_*(off*1.2)+[0,0,.40],ring+o_*(off*1.5)+[0,0,.3]]),cm,True,2,.03)
    if collar=='fold': # a shirt collar, open at the throat
        g=np.abs(T)>.24;Tt=T[g];i=np.argsort(np.where(Tt<0,Tt+6.2832,Tt));R,O=ring[g][i],o_[g][i];pt=np.exp(-np.minimum(np.arange(len(R)),np.arange(len(R))[::-1])/3.)[:,None]
        grid(G,'collar',np.stack([R+O*off*.3-[0,0,.05],R+O*off*.5+[0,0,.2],R+O*off*1.0+[0,0,.3],R+O*(off*1.9+.05)+[0,0,.12],R+O*(off*2.6+.12)-[0,0,.12]-np.array([0,.06,.22])*pt]),cm,False,2,.035)
    return o
def torus(loc,rot,R,r,mat,sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc,rotation=rot,major_radius=R,minor_radius=r,major_segments=64,minor_segments=16);o=bpy.context.object;o.scale=sc;bpy.ops.object.shade_smooth();o.data.materials.append(mat);return o
def puck(loc,axis,R,d,mat,bev=.35):
    bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=d,vertices=64,location=loc);o=bpy.context.object;o.rotation_euler=Vector(axis).to_track_quat('Z','Y').to_euler();m=o.modifiers.new('b','BEVEL');m.width=d*bev;m.segments=4;o.data.materials.append(mat);bpy.ops.object.shade_smooth();return o
def lens_mat(col,alpha=.12,rough=.03,metal=0):
    m=bpy.data.materials.new('lens');m.use_nodes=True;n,l=m.node_tree.nodes,m.node_tree.links;n.clear();t=n.new('ShaderNodeBsdfTransparent');g=n.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=rough;c=int(col[1:],16);g.inputs['Color'].default_value=[(q/255)**2.2 for q in (c>>16,c>>8&255,c&255)]+[1]
    f=n.new('ShaderNodeFresnel');f.inputs[0].default_value=1.35;a=n.new('ShaderNodeMath');a.operation='ADD';a.inputs[1].default_value=alpha;l.new(f.outputs[0],a.inputs[0]);x=n.new('ShaderNodeMixShader');l.new(a.outputs[0],x.inputs[0]);l.new(t.outputs[0],x.inputs[1]);l.new(g.outputs[0],x.inputs[2]);o=n.new('ShaderNodeOutputMaterial');l.new(x.outputs[0],o.inputs[0]);return m
def headset(G,h,mat,pad,lift=.17,wide=.1,boom=None,foam=None,cup=.3,band=.045):
    x=h.w+wide;z=h.ez-.06;y=h.cy-.02;top=h.top+lift;a=np.linspace(0,math.pi,23)
    P=np.stack([np.cos(a)*x*(1+.05*np.sin(a)),np.full(23,y),z+np.sin(a)**.8*(top-z)],1);o=np.array([0,.085,0]);grid(G,'band',np.stack([P-o-[0,0,.01],P-o*.6+[0,0,.02],P+o*.6+[0,0,.02],P+o-[0,0,.01]]),mat,False,2,band)
    for s in (1,-1): puck((s*(x+.09),y,z),(1,0,.0),cup,.16,mat);t=torus((s*(x-.02),y,z),(0,math.pi/2,0),cup*.8,.085,pad)
    if boom:
        s=boom;m=h.front(np.array([.30*s]),np.array([h.ez-.66]))[0][0];e=m+np.array([.10*s,-.16,-.02]);p0=np.array([s*(x+.14),y-.1,z-.2]);tube('boom',[p0,p0+[0,-.25,-.25],(p0+e)/2+[s*.14,-.18,-.16],e+[s*.12,.05,-.03],e],.017,mat);bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,location=tuple(e));q=bpy.context.object;q.scale=(1.35,.9,.9);bpy.ops.object.shade_smooth();q.data.materials.append(foam or pad)

# ---- the five looks -----------------------------------------------------------------------------------------
def dress(H,G):
    h=Head(H);who=[k for k,v in G['P'].items() if v is H['p']][0];bpy.context.scene.cycles_curves.shape='RIBBONS';globals()['look_'+who](H,G,h)
def look_dot(H,G,h):
    pr=G['principled'];silver=hair_mat('silver','#cfcac4',.3,.5,.28);wt=scalp(h,.62,.5,-.05,-.7)
    r,n=h.roots(26000,wt);part=.28;s=np.where(r[:,0]>part,1.,-1.);top=np.clip((r[:,2]-h.ez)/(h.top-h.ez),0,1);front=np.clip(-(r[:,1]-h.cy)/.9,-1,1)
    comb=np.stack([s*(.5+.35*top),.30*front,-.35+.1*top],1);L=.55+1.45*top+.25*np.abs(front)*0;L=(r[:,2]-(h.ez-.83))*1.04+.32*top
    P=grow(h,r,n,np.clip(L,.25,3),comb,K=16,grav=.5,lift=.22,gap=.05+.085*top,clump=.7,nclump=560,wave=.5,curl=.035,frizz=.007,end=lambda p,t:np.stack([np.where((p[:,1]<h.cy-.15)&(p[:,2]<h.ez+.75)&(np.abs(p[:,0])<h.w*1.0),np.sign(p[:,0]-part*.0)*1.1,0)-np.sign(p[:,0])*.34*max(0,t-.72)*3*(np.abs(p[:,0])>h.w*1.02),np.where(p[:,1]<h.cy-.25,.55,0),0*p[:,0]],1))
    strands('hair',P,silver,.006,.0022)
    brows(h,hair_mat('b','#8d8276',.4),.9,0,1.1);lashes(H,h,hair_mat('l','#1d1512'),1)
    dark=pr('hs','#20262b',.38);pad=pr('pad','#15181a',.75);headset(G,h,dark,pad,.20,.22,boom=1,foam=pr('foam','#121212',.95))
    red=cloth_mat(G,'cardigan','#c22a22',34,k=.7);shirt(G,H,h,red,.13,(.62,.12),'fold',cloth_mat(G,'white','#f1ece0',90,k=.2))
    yel=pr('frames','#ffc21a',.2,Coat_Weight=.6);le=lens_mat('#ffffff',-.045);z=h.ez-.03
    for s in (1,-1):
        p=h.front(np.array([h.ex*1.06*s]),np.array([z]))[0][0];y=h.eye[1]-.30;torus((h.ex*1.08*s,y,z),(math.pi/2+.06,0,s*.14),.268,.03,yel);puck((h.ex*1.08*s,y-.0,z),(s*.14,-1,0),.262,.012,le)
        tube('arm',[(s*(h.ex*1.08+.262),y+.03,z+.06),(s*(h.w*.98),y+.35,z+.08),(s*(h.w*1.02),h.cy-.1,z+.07),(s*h.w,h.cy+.1,z)],.022,yel)
    tube('bridge',[(-(h.ex*1.08-.25),h.eye[1]-.31,z+.06),(-.03,h.eye[1]-.37,z+.115),(.03,h.eye[1]-.37,z+.115),(h.ex*1.08-.25,h.eye[1]-.31,z+.06)],.026,yel)
def cap(G,h,col,dark,patch):
    """a trucker-style cap: six panels, a curved brim, stitched seams and an invented funnel patch"""
    m=cloth_mat(G,'cap',col,75,k=.3);x0=h.w+.085;y0,y1=h.co[(h.hh>.35)][:,1].min()-.07,h.co[(h.hh>.35)][:,1].max()+.07;cy=(y0+y1)/2;ry=(y1-y0)/2;z0=h.ez+.45;zt=h.top+.20
    T=np.linspace(0,2*math.pi,48,endpoint=False);rows=[]
    for k in np.linspace(0,1,12):
        a=k*math.pi/2;c=math.cos(a)**.62;rows.append(np.stack([np.sin(T)*x0*c,cy-np.cos(T)*ry*c*(1+.02*np.cos(T)*k),z0+(zt-z0)*math.sin(a)**.92+(.05*np.cos(T)-.05)*(1-k)],1))
    grid(G,'crown',np.stack(rows),m,True,1,.02);tube('sweat',np.stack([np.sin(T)*x0*1.005,cy-np.cos(T)*ry*1.005,z0+.05*np.cos(T)-.05],1),.022,m,True)
    st=G['principled']('seam',dark,.8)
    for t in (0,math.pi/3,2*math.pi/3,math.pi,4*math.pi/3,5*math.pi/3): tube('seam',[r[int(round(t/(2*math.pi)*48))%48]*np.array([1.006,1,1])+np.array([0,-.008*math.cos(t),.004]) for r in rows[:-1]],.007,st)
    puck((0,cy,zt+.01),(0,0,1),.055,.05,m)
    U=np.linspace(-1.02,1.02,25);br=[]
    for k in np.linspace(0,1,7): br.append(np.stack([np.sin(U)*x0*(1+.05*k),cy-np.cos(U)*ry-k*.78*np.cos(U*.86)**.8,z0-.005-.10*k*k*.8-.15*np.abs(np.sin(U))**2.2*(.35+.65*k)+.03],1))
    grid(G,'brim',np.stack(br),cloth_mat(G,'brim',dark,75,k=.3),False,2,.035)
    # patch: a dark triangle, point down, set into the front panels
    pt=[]
    for v in np.linspace(0,1,7): zz=z0+.62-.40*v;k=(zz-z0)/(zt-z0);w=.27*(1-v)+.01;xs=np.linspace(-w,w,7);c=math.cos(math.asin(min(1,k**(1/.92))))**.62;pt.append(np.stack([xs,cy-np.sqrt(np.clip(1-(xs/(x0*c))**2,0,1))*ry*c*1.02-.022,np.full(7,zz)],1))
    grid(G,'patch',np.stack(pt),cloth_mat(G,'patch',patch,90,k=.4),False,1,.02)
def look_gus(H,G,h):
    gray=hair_mat('h','#4d4743',.35,.5,.75);wt=scalp(h,.62,.5,-.18,-.5);wt=wt*(h.hh<.62);r,n=h.roots(9000,wt);comb=np.stack([0*r[:,0],.75+0*r[:,1],-.55+0*r[:,2]],1);strands('hair',grow(h,r,n,.16,comb,K=6,lift=.18,gap=.015,clump=.25,nclump=900,frizz=.012),gray,.0052,.002)
    line=h.ez-.66+np.where(np.abs(h.co[:,0])>.40,(np.abs(h.co[:,0])-.40)*1.0,0);b=smooth(-.03,.14,line-h.co[:,2])*(h.co[:,2]>h.ez-1.22)*(h.az<98)*(h.co[:,1]<h.cy+.15)*(np.abs(h.co[:,0])<h.w*.985);mou=(np.abs(h.co[:,0])<.36)*(h.co[:,2]<h.ez-.60)*(h.co[:,2]>h.ez-.80);b=np.maximum(b,mou*(1-h.at['lips'])*(h.co[:,1]<h.cy-.3))*(1-smooth(.05,.3,h.at['lips']))
    r,n=h.roots(15000,b);strands('beard',grow(h,r,n,.06,np.stack([r[:,0]*.4,-.1+0*r[:,1],-.9+0*r[:,2]],1),K=5,lift=.5,gap=.004,frizz=.007),hair_mat('beard','#5b544f',.4,.5,.95),.0040,.0014)
    brows(h,hair_mat('b','#2b2522',.4),1.25,.1,.75,280);lashes(H,h,hair_mat('l','#120d0b'),.4);cap(G,h,'#f0b41c','#c98a10','#15191a')
    shirt(G,H,h,cloth_mat(G,'tee','#d8d2c2',90,k=.2),.05,(.52,.12),'crew');shirt(G,H,h,cloth_mat(G,'olive','#5a6b3c',48,k=.5),.15,(.95,.14),'fold',vneck=.55)
def look_mika(H,G,h):
    dark=hair_mat('h','#17100e',.22,.42,.5,.1);wt=scalp(h,.62,.5,-.12,-.72);r,n=h.roots(27000,wt);top=np.clip((r[:,2]-h.ez)/(h.top-h.ez),0,1);s=np.where(r[:,0]>-.12,1.,-1.);front=np.clip(-(r[:,1]-h.cy)/.9,-1,1)
    comb=np.stack([s*(.35+.25*top),.95*np.clip(front+.45,0,1.2),-.1+.0*top],1);L=(r[:,2]-(h.ez-1.3))*1.02+.25*top
    kw=dict(K=18,grav=.42,lift=.2,clump=.72,nclump=460,wave=1.4,curl=.075,frizz=.008,end=lambda p,t:np.stack([np.sign(p[:,0])*np.where(np.abs(p[:,0])<h.w*1.02,.22,0)*t,np.where((p[:,1]<h.cy-.1)&(t>.25),.4,0),0*p[:,0]],1))
    k=(r[:,0]>.3)&(r[:,1]<h.cy-.25)&(rg.random(len(r))<.8);P=grow(h,r,n,np.clip(L,.3,3.2),comb,gap=.035+.06*top,**kw)
    strands('hair',P[~k],dark,.0058,.002);strands('streak',P[k],hair_mat('t','#0f8f97',.25,.45,.5),.0058,.002)
    brows(h,hair_mat('b','#15100e',.4),1.05,-.05,1.15,260);lashes(H,h,hair_mat('l','#0a0706'),1.15)
    red=cloth_mat(G,'red','#c8321c',30,.6,k=.35);shirt(G,H,h,red,.16,(.5,.05),'stand',cloth_mat(G,'collar','#23272b',60,.7));goggles(G,h,'#ff8a1e','#e9e4d8','#20262a')
    R,O=H['ring'],H['ringo'];tube('zip',[R[20]+O[20]*.2+[0,-.03,.28],R[20]+O[20]*.22+[0,-.05,-.1],R[20]+[0,-.22,-.7],R[20]+[0,-.3,-1.5]],.022,G['principled']('zip','#c9ccd0',.3,Metallic=1))
def goggles(G,h,lens,frame,strap,z=None,up=.56):
    """goggles pushed up on the forehead, wrapped round the head"""
    pr=G['principled'];z=h.ez+up;p=h.co[(np.abs(h.co[:,2]-z)<.1)];a0,b0=np.abs(p[:,0]).max()+.13,(p[:,1].max()-p[:,1].min())/2+.13;cy=(p[:,1].max()+p[:,1].min())/2;T=np.linspace(0,2*math.pi,64,endpoint=False)
    at=lambda t,dz,o=0:np.stack([np.sin(t)*(a0+o),cy-np.cos(t)*(b0+o),z+dz+.10*np.cos(t)-.10],1)
    grid(G,'strap',np.stack([at(T,-.075,.0),at(T,-.02,.02),at(T,.02,.02),at(T,.075,.0)]),cloth_mat(G,'strap',strap,40),True,1,.03)
    U=np.linspace(-.86,.86,33);e=np.clip(1-np.abs(U/.86)**5,0,1)**.5;nose=.12*np.exp(-(U/.13)**2);f=[];g=[]
    for k in np.linspace(-1,1,9): f.append(at(U,0,.05+.09*(1-k*k)**.5)+np.stack([0*U,0*U,k*(.225*e+.015)+nose*(k<0)*(-k)*.9],1))
    grid(G,'lens',np.stack(f),pr('ml',lens,.08,Metallic=.85,Coat_Weight=1),False,1)
    lo,hi=f[0],f[-1];loop=np.concatenate([hi,lo[::-1]]);tube('frame',loop,.043,pr('fr',frame,.35),True)
def look_lon(H,G,h):
    wt=scalp(h,.70,.62,-.1,-.6);r,n=h.roots(9000,wt);strands('hair',grow(h,r,n,.05,np.stack([0*r[:,0],.5+0*r[:,1],.1+0*r[:,2]],1),K=4,lift=.8,gap=.003,frizz=.006),hair_mat('h','#7e4222',.4,.5,.4),.0046,.0016)
    az=h.az;lipd=(1-smooth(.02,.12,h.at['lips']));edge=h.ez-.50-.30*np.exp(-(np.abs(h.co[:,0])/.24)**2)*0-np.where(np.abs(h.co[:,0])<.40,.13,0)+np.where(np.abs(h.co[:,0])>.40,(np.abs(h.co[:,0])-.40)*.9,0)
    b=smooth(-.05,.09,edge-h.co[:,2])*(h.co[:,2]>h.ez-1.35)*(h.az<96)*lipd*(h.co[:,1]<h.cy+.12)*(np.abs(h.co[:,0])<h.w*.985);r,n=h.roots(26000,b);dn=np.clip((h.ez-.45-r[:,2])/.8,0,1);mus=(r[:,2]>h.ez-.80)&(np.abs(r[:,0])<.36)
    comb=np.stack([r[:,0]*.35+np.where(mus,np.sign(r[:,0])*1.1,0),-.55+0*r[:,1],-.8+0*r[:,2]],1);L=np.where(mus,.13,.16+.95*dn**1.1*np.clip(1.15-np.abs(r[:,0])/.85,.2,1))
    P=grow(h,r,n,L,comb,K=12,grav=.3,lift=.55,gap=.03+.05*dn,clump=.62,nclump=650,wave=1.3,curl=.05,frizz=.010,end=lambda p,t:np.stack([-p[:,0]*.55*t,0*p[:,0]+.08*t,0*p[:,0]],1));strands('beard',P,hair_mat('beard','#a94f22',.3,.5,.45),.0062,.002)
    brows(h,hair_mat('b','#8a4a25',.4),1.35,.05,.7,300);lashes(H,h,hair_mat('l','#5a3520'),.45);pr=G['principled'];headset(G,h,pr('muff','#c1301e',.32,Coat_Weight=.4),pr('pad','#17191b',.7),.07,.08,cup=.33,band=.06)
    shirt(G,H,h,cloth_mat(G,'tee','#3b4145',80,k=.25),.07,(.5,.1),'crew');shirt(G,H,h,cloth_mat(G,'canvas','#8a6a3e',34,k=.6),.2,(1.15,.16),'fold',cloth_mat(G,'cord','#5b3f24',22,k=.9),vneck=.75)
def look_priya(H,G,h):
    dark=hair_mat('h','#120b09',.2,.4,.45,.1);wt=scalp(h,.60,.5,-.08,-.72);r,n=h.roots(26000,wt);top=np.clip((r[:,2]-h.ez)/(h.top-h.ez),0,1);s=np.where(r[:,0]>.05,1.,-1.);front=np.clip(-(r[:,1]-h.cy)/.9,-1,1);tie=np.array([-.72,h.cy+.62,h.ez-.72])
    comb=np.stack([s*.35*top,.95+0*top,.05-.3*(1-top)],1);d=np.linalg.norm(r-tie,axis=1)
    P=grow(h,r,n,d*1.16,comb,K=16,grav=.1,lift=.16,gap=.035+.09*top,clump=.6,nclump=380,frizz=.006,end=lambda p,t:nrm(tie-p)*(.25+1.6*t));t=np.linspace(0,1,16)[None,:,None];P=P+(tie+rg.normal(0,.05,(len(r),1,3))-P[:,-1:])*(smooth(.45,1,t))
    strands('hair',P,dark,.0058,.003)
    # a loose braid that comes forward over the shoulder
    K=70;u=np.linspace(0,1,K);C=np.stack([-.72-.42*np.sin(u*2.0),h.cy+.62-1.75*smooth(0,.62,u),h.ez-.72-1.75*u-.0*u],1);rad=.17*(1-.35*u)
    for j in range(3):
        a=u*30+j*2.094;Q=C+np.stack([np.sin(a)*rad,np.sin(2*a)*rad*.45,0*a],1);M=1500;o=rg.normal(0,1,(M,3));o=nrm(o)*rg.random((M,1))**.4*.10*np.array([1,.8,.5]);strands('braid',Q[None]+o[:,None]*(1-.3*u)[None,:,None]+np.cumsum(rg.normal(0,.003,(M,K,3)),1)*.6,dark,.0058,.005)
    r2,n2=h.roots(26,wt*(h.az<75)*(h.hh<.75));strands('loose',grow(h,r2,n2,rg.uniform(.35,.7,26),np.stack([np.sign(r2[:,0])*.6,.1+0*r2[:,1],-.6+0*r2[:,2]],1),K=12,grav=.5,lift=.1,gap=.03,wave=.6,curl=.04),dark,.0045,.0015)
    brows(h,hair_mat('b','#0e0907',.4),1.05,0,1.1,330);lashes(H,h,hair_mat('l','#080504'),1.2);pr=G['principled'];fr=pr('sg','#15191b',.25,Coat_Weight=.5)
    # sunglasses parked on top of the head
    z=h.top-.05;y=h.cy-.62;nf=nrm(np.array([[0,-1,.62]]))[0]
    for s in (1,-1): c=np.array([s*.30,y-.13,z-.10]);q=Vector(nf).to_track_quat('Z','Y').to_euler();o=torus(tuple(c),q,.235,.034,fr,(1.12,.86,1));o=puck(tuple(c),nf,.235,.02,pr('mir','#27b3bb',.06,Metallic=.9,Coat_Weight=1));o.scale=(1.1,.84,1);tube('arm',[c+[s*.24,.0,.02],c+[s*.45,.28,-.08],[s*(h.w+.07),h.cy+.0,h.ez+.42],[s*(h.w+.05),h.cy+.35,h.ez+.16]],.024,fr)
    tube('bridge',[(-.07,y-.17,z-.1),(0,y-.2,z-.06),(.07,y-.17,z-.1)],.03,fr)
    shirt(G,H,h,cloth_mat(G,'tee','#efe9dc',90,k=.2),.05,(.56,.12),'crew');shirt(G,H,h,cloth_mat(G,'teal','#157f88',44,.7,k=.45),.17,(1.0,.12),'fold',vneck=.6)
