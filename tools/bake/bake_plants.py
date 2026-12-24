"""Renders grass, crop, leaf and twig cards in Blender (Cycles, soft white light, so the result is albedo with natural root shade)
and packs them into one atlas: plants_rgb.webp and plants_a.webp. usage: bake_plants.py OUTDIR [cell names]"""
import bpy, numpy as np, sys, os, math, time
from PIL import Image
from scipy import ndimage as ni
OUT=sys.argv[1];ONLY=sys.argv[2:]
R=np.random.default_rng(3)
lin=lambda h:np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(1,3,5)])
rr=lambda a,b:a+(b-a)*R.random()
class Mesh:
    def __init__(s):s.v=[];s.f=[];s.c=[]
    def rib(s,P,W,c0,c1,side=None,fold=0):
        """ribbon along points P with half widths W; colours blend from c0 to c1; fold makes a V-shaped leaf"""
        P=np.array(P,float);n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
        if side is None:a=R.random()*6.28;side=np.array([math.cos(a),math.sin(a),0])
        S=np.cross(T,np.cross(np.tile(side,(n,1)),T));S/=np.linalg.norm(S,axis=1)[:,None]+1e-9;N=np.cross(S,T);b=len(s.v);k=3 if fold else 2
        for i in range(n):
            t=i/(n-1);c=c0*(1-t)+c1*t
            if fold:s.v+=[P[i]-S[i]*W[i]+N[i]*W[i]*fold,P[i],P[i]+S[i]*W[i]+N[i]*W[i]*fold];s.c+=[c,c*.88,c]
            else:s.v+=[P[i]-S[i]*W[i],P[i]+S[i]*W[i]];s.c+=[c,c]
            if i:
                q=b+i*k
                for j in range(k-1):s.f.append((q-k+j,q-k+j+1,q+j+1,q+j))
    def leaf(s,o,d,n,l,w,c,kind=0):
        """flat leaf at o pointing along d with face normal about n"""
        d=d/np.linalg.norm(d);u=np.cross(n,d);u/=np.linalg.norm(u)+1e-9;n=np.cross(d,u);b=len(s.v)
        pr=[(0,0),(.12,.62),(.34,1),(.62,.66),(1,0)] if kind==0 else [(0,0),(.2,.55),(.5,1),(.8,.6),(1,0)]
        for t,h in pr:
            for q in(-1,0,1):
                if h==0 and q:continue
                s.v.append(o+d*l*t+u*w*h*q*.5+n*(abs(q)*w*.16-l*.12*t*t));s.c.append(c*(1.07 if q else .93))
        s.f+=[(b,b+2,b+1),(b,b+3,b+2)]+[(b+1+3*i+q,b+2+3*i+q,b+5+3*i+q,b+4+3*i+q) for i in(0,1) for q in(0,1)]+[(b+7,b+8,b+10),(b+8,b+9,b+10)]
    def tube(s,P,W,c0,c1):
        for a in(0,1.05,2.1):s.rib(P,W,c0,c1,side=np.array([math.cos(a),math.sin(a),.01]))
def arc(o,az,l,lean,droop,n=7):
    """points of a blade that starts nearly upright and bends over toward az"""
    P=[np.array(o,float)];a=lean
    for i in range(n-1):a+=droop/(n-1);h=math.sin(a);P.append(P[-1]+np.array([math.cos(az)*h,math.sin(az)*h,math.cos(a)])*l/(n-1))
    return P
taper=lambda w,n=7,p=1.4:[w*(1-(i/(n-1))**p)+.0002 for i in range(n)]
def pal(*h):
    c=[lin(x) for x in h]
    return lambda:c[R.integers(len(c))]*rr(.82,1.15)
Z=np.array([0,0,1.])
def grass(m,W,n,h,wd,cols,D=.22,edge=.86,head=0,hc=None,droop=(.5,1.7)):
    for i in range(n):
        x=np.clip(R.normal(0,.27),-.5,.5)*W*edge;y=R.uniform(-D,D);l=rr(*h);az=rr(0,6.28);c=cols();p=arc((x,y,-.01),az,l,rr(0,.32),rr(*droop));m.rib(p,taper(rr(*wd)),c*.72,c*1.06)
    for i in range(head):
        x=np.clip(R.normal(0,.25),-.45,.45)*W*edge;y=R.uniform(-D,D);l=rr(h[1]*.95,h[1]*1.22);az=rr(0,6.28);p=arc((x,y,0),az,l,rr(0,.14),rr(.05,.4),9);c=hc();m.rib(p,[.0011]*9,c*.8,c)
        a,b=p[-1],p[-3];
        for q in range(34):
            t=R.random();o=b*(1-t)+a*t;d=(a-b)/np.linalg.norm(a-b)+R.normal(0,.55*(1.15-t),3);m.leaf(o,d,R.normal(0,1,3),rr(.012,.03),.005,c*rr(.8,1.25),1)
def wheat(m,W):
    st=pal('#cfb274','#c2a262','#d9c088','#b89a5c');hd=pal('#cda860','#d8b874','#c09a52','#e0c68c');lf=pal('#bfa468','#cdb680','#a88e56')
    for i in range(150):
        x=R.uniform(-.5,.5)*W*.93;y=R.uniform(-.24,.24);l=rr(.66,.86);az=rr(0,6.28);p=arc((x,y,-.01),az,l,rr(0,.1),rr(.05,.35),9);c=st();m.rib(p,[.0022]*9,c*.62,c)
        for q in range(2):
            k=R.integers(2,7);c=lf();m.rib(arc(p[k],rr(0,6.28),rr(.12,.26),rr(.3,.9),rr(1,2.2)),taper(.0045),c*.8,c)
        a=p[-1];d=a-p[-2];d/=np.linalg.norm(d);d=d+np.array([math.cos(az),math.sin(az),-.2])*rr(.1,.7);c=hd()
        for q in range(9):
            o=a+d*.0095*q
            for sg in(-1,1):
                e=np.cross(d,[math.sin(q*1.57+az),math.cos(q*1.57+az),.3])*sg;m.leaf(o,d*.8+e*.6,np.cross(d,e),.017,.0095,c*rr(.86,1.12),1);aw=d*1.+e*rr(.12,.35);aw/=np.linalg.norm(aw);m.rib([o,o+aw*.05,o+aw*rr(.07,.1)],[.0006,.0005,.0002],c,c*1.12)
def corn(m,seed):
    for x,y in((-.26,.1),(.25,-.1)):corn1(m,x,y,seed)
def corn1(m,X,Y,seed,dry=0):
    gl=pal('#5f8a35','#6b963c','#557d30','#739c45') if not dry else pal('#a8904e');sc=lin('#7f9a4a');h=rr(1.86,2.02);P=[np.array([X+math.sin(z*.9+seed+X)*.012,Y,z*h/9]) for z in range(10)];m.tube(P,[.017*(1-.55*i/9) for i in range(10)],sc*.75,sc)
    for i in range(13):
        z=.12+i*h*.069;az=(i%2)*3.1416+rr(-.45,.45);l=rr(.62,.86)*(1 if 2<i<10 else .7);c=gl()
        if i<2:c=lin('#a99a5a')
        p=arc((X,Y,z),az,l*.92,rr(.2,.42),rr(1.7,2.7),12);w=[.066*math.sin(min(1,(k+1.6)/4.2)*1.57)*(1-max(0,(k-4)/7.2)**1.6)+.0004 for k in range(12)];m.rib(p,w,c*.92,c*1.08,side=np.array([-math.sin(az),math.cos(az),0]),fold=.32)
    for z in(.42,.5):
        a=rr(0,6.28);o=np.array([X,Y,h*z]);e=np.array([math.cos(a)*.35,math.sin(a)*.35,1]);c=lin('#93a65a');m.tube([o,o+e*.07,o+e*.15,o+e*.21],[.012,.024,.02,.004],c*.9,c);
        for q in range(8):m.rib(arc(o+e*.2,rr(0,6.28),.08,.5,1.6,4),[.0012]*4,lin('#8a5a34'),lin('#6e4226'))
    for q in range(15):c=lin('#c2a968');m.rib(arc(P[-1]-Z*.02*(q%4),rr(0,6.28),rr(.14,.25),rr(.05,.6),rr(.2,.9),6),[.0035]*5+[.001],c*.9,c)
def milo(m,W):
    gl=pal('#5f7f3a','#6b8b42','#56743a','#7d8f4a')
    for x in np.linspace(-.42,.42,6)*W:
        x+=rr(-.03,.03);y=rr(-.14,.14);h=rr(.95,1.12);P=[np.array([x,y,z*h/6]) for z in range(7)];m.tube(P,[.009]*7,lin('#8a9a5a')*.7,lin('#a6a868'))
        for i in range(8):
            az=(i%2)*3.14+rr(-.7,.7);c=gl();p=arc((x,y,.12+i*h*.093),az,rr(.4,.58),rr(.25,.5),rr(1.3,2.1),9);w=[.042*math.sin(min(1,(k+1.4)/3.4)*1.57)*(1-max(0,(k-3)/5.2)**1.6)+.0004 for k in range(9)];m.rib(p,w,c*.9,c*1.07,side=np.array([-math.sin(az),math.cos(az),0]),fold=.3)
        hc=pal('#8c4a2a','#a05a32','#7a3c24','#b06e40')
        for q in range(900):
            t=R.random();r=.044*math.sin(.35+t*2.6)*math.sqrt(R.random());a=rr(0,6.28);o=np.array([x+math.cos(a)*r,y+math.sin(a)*r,h+t*.22]);m.leaf(o,R.normal(0,1,3)+Z,R.normal(0,1,3),.011,.011,hc(),1)
def forbs(m,W):
    grass(m,W,90,(.3,.75),(.002,.004),pal('#7b8a4c','#8f9558','#a39a62'),.2)
    for i in range(9):
        x=rr(-.4,.4)*W;y=rr(-.15,.15);h=rr(.7,1.5);P=arc((x,y,0),rr(0,6.28),h,rr(0,.12),rr(0,.3),8);m.tube(P,[.006*(1-.6*k/7) for k in range(8)],lin('#6d7a40')*.7,lin('#7f8f4c'))
        for q in range(34):
            k=rr(.8,7);j=int(k);o=P[j]*(1-k+j)+P[min(7,j+1)]*(k-j);a=rr(0,6.28);m.leaf(o,np.array([math.cos(a),math.sin(a),rr(-.3,.6)]),Z+R.normal(0,.4,3),rr(.06,.15)*(1.2-k/9),rr(.025,.05),pal('#6a8240','#7a9048','#5a7238')())
        for q in range(4 if i%2 else 0):
            o=P[-1]+np.array([rr(-.09,.09),rr(-.09,.09),rr(-.16,.05)]);f=np.array([rr(-.5,.5),-1,rr(.1,.8)]);f/=np.linalg.norm(f);u=np.cross(f,Z);u/=np.linalg.norm(u);v=np.cross(u,f)
            for k in range(13):a=k*.483;m.leaf(o,u*math.cos(a)+v*math.sin(a)-f*.1,f,.042,.016,lin('#e0a820')*rr(.85,1.1),1)
            for k in range(24):m.leaf(o-f*-.004+u*rr(-.013,.013)+v*rr(-.013,.013),R.normal(0,1,3),f,.009,.008,lin('#4a3020')*rr(.7,1.3),1)
def cotton(m,W):
    gl=pal('#5a7a3a','#67863f','#4e6c33','#76904a')
    for x in np.linspace(-.42,.42,5)*W:
        x+=rr(-.03,.03);y=rr(-.12,.12);h=rr(.42,.56);P=arc((x,y,0),rr(0,6.28),h,0,.15,6);m.tube(P,[.006]*6,lin('#6b4a34'),lin('#7f6a44'))
        for q in range(70):
            k=rr(.6,4.99);j=int(k);o=P[j]*(1-k+j)+P[j+1]*(k-j);a=rr(0,6.28);d=np.array([math.cos(a),math.sin(a),rr(-.2,.5)]);o=o+d*rr(.02,.17)*(1.25-k/6);m.leaf(o,d,Z+R.normal(0,.5,3),rr(.06,.1),rr(.065,.105),gl())
def stubble(m,W):
    st=pal('#d0b67c','#c2a566','#dcc792','#b3965a')
    for i in range(170):x=R.uniform(-.5,.5)*W*.96;y=rr(-.05,.05)+(-.09 if i%2 else .09);c=st();p=arc((x,y,-.01),rr(0,6.28),rr(.12,.24),rr(0,.25),rr(0,.3),3);m.rib(p,[.0026]*3,c*.6,c)
    for i in range(70):x=R.uniform(-.5,.5)*W*.85;c=st();a=rr(0,6.28);p=[np.array([x,rr(-.15,.15),rr(.01,.06)])];p+=[p[0]+np.array([math.cos(a),math.sin(a)*.5,rr(-.1,.25)])*rr(.08,.2)];m.rib(p,[.0022]*2,c*.8,c)
def yucca(m,W):
    for i in range(110):
        a=rr(0,6.28);e=rr(.05,1.45);c=pal('#7d8a62','#8c9670','#6c7a54')();p=arc((math.cos(a)*.03,math.sin(a)*.03,.03),a,rr(.42,.62),e,rr(.05,.3),6);m.rib(p,taper(.009,6,2.2),c*.6,c,fold=.4)
    grass(m,W,120,(.2,.42),(.0016,.003),pal('#a59a62','#b6a870','#8b8a52'),.25,.95)
def branch(m,o,d,l,w,depth,c,put,bend=.35,kids=(3,5),spread=.75,up=.12):
    n=6;P=[o];dd=d/np.linalg.norm(d)
    for i in range(n-1):dd=dd+R.normal(0,bend/n*1.6,3)+Z*up/n;dd/=np.linalg.norm(dd);P.append(P[-1]+dd*l/(n-1))
    m.tube(P,[w*(1-.55*i/(n-1)) for i in range(n)],c*rr(.85,1.1),c)
    if put:put(P,depth)
    if depth>0:
        for q in range(R.integers(*kids)):
            k=rr(1.2,n-1);j=min(n-2,int(k));oo=P[j]*(1-k+j)+P[j+1]*(k-j);t=(P[j+1]-P[j]);t/=np.linalg.norm(t);s=np.cross(t,R.normal(0,1,3));s/=np.linalg.norm(s)+1e-9;branch(m,oo,t*(1-spread*.4)+s*spread,l*rr(.45,.68),w*.55,depth-1,c,put,bend,kids,spread,up)
        branch(m,P[-1],dd,l*rr(.5,.7),w*.45,depth-1,c,put,bend,kids,spread,up)
def cluster(m,W,cols,ls,lw,per,bark,kind,hang=.6):
    def put(P,dp):
        if dp>1:return
        for q in range(per):
            k=rr(0,4.99);j=int(k);o=P[j]*(1-k+j)+P[j+1]*(k-j);d=R.normal(0,1,3)-Z*hang;d/=np.linalg.norm(d);oo=o+d*rr(.01,.05);m.leaf(oo,d,R.normal(0,.6,3)+Z*.9,rr(*ls),rr(*lw),cols(),kind)
    for a in(-1.2,-.6,-.1,.45,1.,1.7,-1.8,2.5,-2.5):branch(m,np.array([rr(-.05,.05),0,.42*W]),np.array([math.sin(a),rr(-.35,.35),math.cos(a)]),W*rr(.18,.27),.006*W,2,bark,put,.45,(3,6),.85,.0)
def cedar(m,W):
    cs=pal('#3f5a34','#4a6638','#36502f','#587044','#64723f','#6f6a3c')
    def put(P,dp):
        for q in range(70 if dp<2 else 30):
            k=rr(.3,4.99);j=int(k);o=P[j]*(1-k+j)+P[j+1]*(k-j);t=P[j+1]-P[j];t/=np.linalg.norm(t);d=t*1.1+R.normal(0,.5,3);d/=np.linalg.norm(d);l=rr(.03,.075);c=cs();m.rib([o,o+d*l*.5,o+d*l],[.0042,.005,.0012],c*.75,c*1.15)
    for a in np.linspace(-1.9,1.9,11):branch(m,np.array([0,0,.3*W]),np.array([math.sin(a),rr(-.4,.4),math.cos(a)*.95+.05]),W*rr(.2,.27),.006*W,2,lin('#5a4636'),put,.3,(5,8),.6,.08)
def arc3(o,d,l):
    d=d/np.linalg.norm(d);P=[o]
    for i in range(3):d=d+Z*.07+R.normal(0,.08,3);P.append(P[-1]+d*l/3)
    return P
def bare(m,W):
    for a in(-.9,-.35,.1,.55,1.05):branch(m,np.array([rr(-.02,.02),0,0]),np.array([math.sin(a),rr(-.3,.3),math.cos(a)+.2]),W*rr(.3,.4),.0085*W,3,lin('#7a6a5a'),None,.42,(3,5),.62,.12)
G=lambda *h:pal(*h)
# name: x, y, w, h in the atlas, then metres across, builder
CELLS={
 'corn1':(0,0,256,512,1.15,lambda m,W:corn(m,1)),'corn2':(256,0,256,512,1.15,lambda m,W:corn(m,2)),
 'milo':(512,0,512,512,1.42,milo),
 'cotton1':(1024,0,512,512,2.4,lambda m,W:cluster(m,W,G('#6f8f42','#7d9c4a','#61803a','#8ca653','#92a45c'),(.075,.115),(.07,.1),7,lin('#8a7a64'),0)),
 'elm':(1536,0,512,512,2.4,lambda m,W:cluster(m,W,G('#4f6c30','#5a7836','#446029','#67843f'),(.065,.1),(.036,.056),10,lin('#5c4c3e'),1,.3)),
 'wheat':(0,512,512,512,1.0,wheat),
 'tall':(512,512,512,512,1.15,lambda m,W:grass(m,W,430,(.45,.98),(.0018,.0036),G('#7e8f48','#8f9a55','#a8a062','#b5a56c','#6d8240'),.26,.9,26,G('#b59c68','#c4ae7c','#a58a5a'))),
 'cedar':(1024,512,512,512,1.7,cedar),'bare':(1536,512,512,512,2.6,bare),
 'short':(0,1024,512,256,1.1,lambda m,W:grass(m,W,780,(.12,.4),(.0018,.0036),G('#7f9048','#94a058','#aea566','#6f8640','#b9ab74'),.24,1.25,5,G('#b59c68'),(.9,2.2))),
 'stub':(0,1280,512,256,1.1,stubble),
 'cotton':(512,1024,512,256,1.15,cotton),'yucca':(512,1280,512,256,1.15,yucca),
 'forbs':(1024,1024,512,512,1.6,forbs)}
def render(name):
    x,y,w,h,W,f=CELLS[name];global R;R=np.random.default_rng(abs(hash(name))%1000 if 0 else sum(map(ord,name)));bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;m=Mesh();f(m,W)
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in m.v],[],m.f);a=me.color_attributes.new('C','FLOAT_COLOR','POINT');c=np.ones((len(m.v),4),'f4');c[:,:3]=np.clip(np.array(m.c),0,1);a.data.foreach_set('color',c.ravel());o=bpy.data.objects.new('o',me);s.collection.objects.link(o)
    mt=bpy.data.materials.new('m');mt.use_nodes=True;N=mt.node_tree;N.nodes.clear();at=N.nodes.new('ShaderNodeVertexColor');at.layer_name='C';d=N.nodes.new('ShaderNodeBsdfDiffuse');t=N.nodes.new('ShaderNodeBsdfTranslucent');mx=N.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.35;ou=N.nodes.new('ShaderNodeOutputMaterial')
    for q in(d,t):N.links.new(at.outputs[0],q.inputs[0])
    N.links.new(d.outputs[0],mx.inputs[1]);N.links.new(t.outputs[0],mx.inputs[2]);N.links.new(mx.outputs[0],ou.inputs[0]);me.materials.append(mt)
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;n=wd.node_tree;bg=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground');tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=.8;mr.inputs[3].default_value=.45;mr.inputs[4].default_value=1.35
    n.links.new(tc.outputs['Generated'],sp.inputs[0]);n.links.new(sp.outputs[2],mr.inputs[0]);n.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);s.camera=cam;Hm=W*h/w;cd.ortho_scale=max(W,Hm);cam.location=(0,-6,Hm/2);cam.rotation_euler=(math.pi/2,0,0)
    s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.cycles.max_bounces=4;s.cycles.pixel_filter_type='BOX' if False else 'BLACKMAN_HARRIS';s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.render.resolution_x=w*2;s.render.resolution_y=h*2;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='8';s.render.threads_mode='FIXED';s.render.threads=2
    s.render.filepath=f'{OUT}/cell_{name}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('CELL',name,len(m.f),'faces',round(time.time()-t0,1),'s',file=sys.stderr)
os.makedirs(OUT,exist_ok=True)
for k in CELLS:
    if (not ONLY or k in ONLY) and ONLY!=['pack']:render(k)
# pack: average in linear light with alpha weights, spread colour into the clear parts so that edges and small mips do not go dark
import imageio.v3 as iio
AW,AH=2048,1536;A=np.zeros((AH,AW,4),'f4')
for k,(x,y,w,h,W,f) in CELLS.items():
    p=f'{OUT}/cell_{k}.png'
    if not os.path.exists(p):continue
    i=np.asarray(iio.imread(p));i=i.astype('f4')/(65535 if i.dtype==np.uint16 else 255);a=i[...,3:];c=np.where(i[...,:3]<=.04045,i[...,:3]/12.92,((i[...,:3]+.055)/1.055)**2.4)
    q=np.concatenate([c*a,a],2).reshape(h,2,w,2,4).mean((1,3))
    if 1:q[:, :2]=0;q[:,-2:]=0;q[:2]=0
    A[y:y+h,x:x+w]=q
    rgb,al=q[...,:3].copy(),q[...,3].copy();num,den=rgb.copy(),al.copy()+0
    for s in(1,2,4,8,16,40,120):
        b=ni.gaussian_filter(al,s,mode='nearest');bc=ni.gaussian_filter(rgb,(s,s,0),mode='nearest');u=np.clip(1-den/.5,0,1)
        num+=bc*u[...,None];den+=b*u
    A[y:y+h,x:x+w,:3]=num/np.maximum(den,1e-6)[...,None];print(k,'mean',(rgb.sum((0,1))/al.sum()).round(3),'cover',al.mean().round(2))
c=np.clip(A[...,:3],0,1);c=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
Image.fromarray((c*255+.5).astype('u1')).save(OUT+'/plants_rgb.webp',quality=86,method=6);Image.fromarray((np.clip(A[...,3],0,1)*255+.5).astype('u1')).convert('RGB').save(OUT+'/plants_a.webp',quality=72,method=6)
print({f:os.path.getsize(OUT+'/'+f)//1024 for f in('plants_rgb.webp','plants_a.webp')})
