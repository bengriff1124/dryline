#!/usr/bin/env python3
"""Models the road-sign hardware for the interface: overhead sign, dash controls, bolts. usage: signs.py OUTDIR what[,what] [scale]
Everything is lit by the same low warm sun from the upper left. The reflections come from a CC0 sky (see data/CREDITS.md)."""
import bpy, sys, os, math, re, base64, numpy as np
from mathutils import Vector
OUT=sys.argv[1];WHAT=sys.argv[2].split(',');K=float(sys.argv[3]) if len(sys.argv)>3 else 1;os.makedirs(OUT,exist_ok=True)
FONT=os.path.expanduser('~/.fonts/Overpass-%d.ttf')
lin=lambda h:tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))+(1,)
def scene(w,h,spp=64,tr=True):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=tr
    s.render.resolution_x,s.render.resolution_y=int(w*K),int(h*K);s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=-.95;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    n,l=w.node_tree.nodes,w.node_tree.links;j=open('/home/claude/t/pm/package/hdri/sunrise.exr.js').read();f=OUT+'/sky.exr';open(f,'wb').write(base64.b64decode(re.search(r'base64,([^"\'`]+)',j).group(1)));e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(f);hs=n.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.22;l.new(e.outputs[0],hs.inputs['Color']);ti=n.new('ShaderNodeMix');ti.data_type='RGBA';ti.blend_type='MULTIPLY';ti.inputs[0].default_value=1;ti.inputs[7].default_value=(1.0,.97,.90,1);l.new(hs.outputs[0],ti.inputs[6]);l.new(ti.outputs[2],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=.95
    m=n.new('ShaderNodeMapping');c=n.new('ShaderNodeTexCoord');l.new(c.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],e.inputs[0]);return s,m
def hexmap():
    """honeycomb sheeting as a repeating height picture"""
    if 'hex' in bpy.data.images: return bpy.data.images['hex']
    N=512;ny=4;nx=4;H=N/ny;y,x=np.mgrid[0:N,0:N].astype(float);d=np.full((N,N),1e9);d2=d.copy();W=N/nx
    for i in range(-1,nx+2):
        for q in range(-1,2*ny+2):
            cx=i*W+(W/2 if q%2 else 0);cy=q*H/2;r=np.maximum(np.abs(x-cx)/W*2,(np.abs(x-cx)/W*2*.5+np.abs(y-cy)/H*2*1.0));d2=np.minimum(d2,np.maximum(d,r));d=np.minimum(d,r)
    v=np.clip((d2-d)*7,0,1);a=np.repeat(v[...,None],4,2);a[...,3]=1;im=bpy.data.images.new('hex',N,N,float_buffer=True);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(a.astype(np.float32).ravel());return im
def bsdf(name,col,rough=.5,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m
def sheet(name,col,cell=.055,hexk=.16,dirt=.16,axes='xy',coat=.35):
    """retroreflective sheeting: fine honeycomb, a little road dirt running down, slightly chalky from the sun"""
    m=bsdf(name,col,.42,Coat_Weight=coat,Coat_Roughness=.22);n,l=m.node_tree.nodes,m.node_tree.links;b=n['Principled BSDF'];c=n.new('ShaderNodeTexCoord')
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/(cell*4),)*3
    if axes=='xz': mp.inputs['Rotation'].default_value=(-math.pi/2,0,0)
    t=n.new('ShaderNodeTexImage');t.image=hexmap();l.new(c.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs[0])
    x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[6].default_value=lin(col);r=n.new('ShaderNodeMapRange');r.inputs[3].default_value=1-hexk;r.inputs[4].default_value=1;l.new(t.outputs[0],r.inputs[0]);l.new(r.outputs[0],x.inputs[7])
    ns=n.new('ShaderNodeTexNoise');ns.inputs['Detail'].default_value=6;ns.inputs['Scale'].default_value=1;m2=n.new('ShaderNodeMapping');m2.inputs['Scale'].default_value=(5,1.1,1.1) if axes=='xy' else (5,1,1.1);l.new(c.outputs['Object'],m2.inputs[0]);l.new(m2.outputs[0],ns.inputs[0]);r2=n.new('ShaderNodeMapRange');r2.inputs[1].default_value=.42;r2.inputs[2].default_value=.75;r2.inputs[4].default_value=dirt;l.new(ns.outputs['Fac'],r2.inputs[0])
    y=n.new('ShaderNodeMix');y.data_type='RGBA';y.inputs[7].default_value=lin('#6b5f4c');l.new(r2.outputs[0],y.inputs[0]);l.new(x.outputs[2],y.inputs[6]);l.new(y.outputs[2],b.inputs['Base Color'])
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;bu.inputs['Distance'].default_value=.004;l.new(t.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);return m
def grain(m,sc=60,k=.25):
    n,l=m.node_tree.nodes,m.node_tree.links;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;c=n.new('ShaderNodeTexCoord');l.new(c.outputs['Object'],t.inputs[0]);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=k;b.inputs['Distance'].default_value=.01;l.new(t.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']);return m
def rr(w,h,r,n=12): # rounded rectangle, or a pill when r is half the height
    p=[]
    for cx,cy,a in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n);p.append((cx+math.cos(t)*r,cy+math.sin(t)*r))
    return p
def slab(outs,d,bev,mat,z=0,rot=None,loc=None,bz=4):
    """a flat shape with rounded edges; later outlines cut holes. d is the thickness"""
    c=bpy.data.curves.new('slab','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(d/2-bev,1e-4);c.bevel_depth=bev;c.bevel_resolution=bz
    for p in outs:
        s=c.splines.new('POLY');s.points.add(len(p)-1);s.use_cyclic_u=True
        for q,(x,y) in zip(s.points,p): q.co=(x,y,0,1)
    c.materials.append(mat);o=bpy.data.objects.new('slab',c);bpy.context.collection.objects.link(o);o.location=loc or (0,0,z);o.rotation_euler=rot or (0,0,0);return o
def band(w,h,r,t,d,mat,z,**k): return slab([rr(w,h,r),rr(w-2*t,h-2*t,max(r-t,.01))],d,min(d*.3,.006),mat,z,**k)
def lathe(prof,mat,loc=(0,0,0),seg=128,knurl=None):
    """spin a radius, height profile round z; knurl=(from,to,count,depth) cuts grips"""
    P=[]
    for i,(r,z) in enumerate(prof):
        for j in range(seg):
            a=2*math.pi*j/seg;k=1
            if knurl and knurl[0]<=i<=knurl[1]: k=1-knurl[3]*(.5+.5*math.cos(a*knurl[2]))**2
            P.append((r*k*math.cos(a),r*k*math.sin(a),z))
    F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(len(prof)-1) for j in range(seg)];me=bpy.data.meshes.new('l');me.from_pydata(P,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(mat);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=loc;return o
def dome(R,z0,h,p=2.2,n=14): return [(R*math.sin((1-i/n)*math.pi/2),z0+h*(1-(math.sin((1-i/n)*math.pi/2))**p)) for i in range(n+1)]
def bolt(x,y,z,r=.045,seed=0,rot=None,face=None):
    st=bsdf('steel','#b9bdc0',.32,Metallic=1);w=lathe([(r*1.55,0),(r*1.55,r*.18),(r*1.45,r*.26),(0,r*.27)],st,(x,y,z),40);h=[(math.cos(math.radians(60*i+seed*17))*r,math.sin(math.radians(60*i+seed*17))*r) for i in range(6)];b=slab([h],r*.9,r*.16,st,z+r*.6);b.location.x,b.location.y=x,y;return [w,b]
def text(s,size,mat,wt=900,loc=(0,0,0),rot=(0,0,0),align='CENTER',sp=1):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=bpy.data.fonts.load(FONT%wt);c.size=size;c.align_x=align;c.align_y='CENTER';c.space_character=sp;c.extrude=.004;c.materials.append(mat);o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return o
def sun(d,power,col,ang=1.5):
    L=bpy.data.lights.new('s','SUN');L.energy=power;L.color=lin(col)[:3];L.angle=math.radians(ang);o=bpy.data.objects.new('s',L);bpy.context.collection.objects.link(o);o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
def area(loc,size,power,col):
    L=bpy.data.lights.new('a','AREA');L.energy=power;L.size=size;L.color=lin(col)[:3];o=bpy.data.objects.new('a',L);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def top(w,h,px=200,spp=64):
    """camera straight down on a w x h piece of dashboard; 1 unit is 100 CSS pixels"""
    s,m=scene(w*px,h*px,spp);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h);o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,5);s.camera=o;m.inputs['Rotation'].default_value=(math.radians(-60),0,math.radians(200))
    sun((-.55,.75,1.0),2.6,'#ffe9cf',4);area((-1.6,2.6,2.2),1.2,26,'#fff3e2');return s
def shot(name): bpy.context.scene.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True)

def gantry(sd=1):
    """sd 1 hangs from an arm on the left of the screen, -1 from the right"""
    s,m=scene(1000,600,72);W,H,R=3.62,1.58,.17;X=(math.pi/2,0,0);m.inputs['Rotation'].default_value=(0,0,math.radians(75))
    al=grain(bsdf('galv','#b4b8b8',.5,Metallic=.55),9,.3);gr=sheet('green','#006b4c',.06,.20,.15,'xz');wh=sheet('white','#f6f4ea',.06,.12,.10,'xz',.2);edge=bsdf('edge','#c4c8c8',.4,Metallic=1)
    def panel(w,h,r,x,z,y,t=.034,inset=.045):
        slab([rr(w,h,r)],.05,.006,edge,loc=(x,y+.012,z),rot=X);slab([rr(w-.012,h-.012,r)],.05,.004,gr,loc=(x,y,z),rot=X);band(w-inset*2,h-inset*2,r-inset*.6,t,.006,wh,0,loc=(x,y-.027,z),rot=X)
    panel(W,H,R,0,0,0);panel(1.06,.36,.09,W/2-.62,H/2+.205,0,.026,.034);text('Exit 57',.235,wh,700,(W/2-.62,-.028,H/2+.19),X)
    n0=len(bpy.data.objects)
    text('Dryline',1.13,wh,900,(0,-.03,.10),X,sp=.955);text('A storm chase racer',.265,wh,700,(0,-.03,-.545),X)
    # box truss behind the sign, held from the left
    def rod(a,b,r):
        a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=20,location=(a+b)/2);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();bpy.ops.object.shade_smooth();o.data.materials.append(al)
    x0,x1,zb,zt,yf,yb=-7,1.98,.02,1.02,.34,1.14
    for y in (yf,yb):
        for z in (zb,zt): rod((x0,y,z),(x1,y,z),.055)
    n=11;st=(x1-x0)/n
    for i in range(n+1):
        x=x1-i*st
        for y in (yf,yb): rod((x,y,zb),(x,y,zt),.03)
        for z in (zb,zt): rod((x,yf,z),(x,yb,z),.026)
        if i<n:
            a,b=(zb,zt) if i%2 else (zt,zb);rod((x,yf,a),(x-st,yf,b),.028);rod((x,yb,b),(x-st,yb,a),.028);rod((x,yf,zt),(x-st,yb,zt),.022)
    for z in (zb,zt):
        for y in (yf,yb): bpy.ops.mesh.primitive_uv_sphere_add(radius=.057,location=(x1,y,z));bpy.context.object.data.materials.append(al)
    if sd<0: # turn the arm round
        for o in list(bpy.data.objects)[:]:
            if o.data and o.name.split('.')[0] in('Cylinder','Sphere'): o.location.x*=-1;e=o.rotation_euler.copy();q=o.rotation_euler.to_matrix();v=q@Vector((0,0,1));v.x*=-1;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    for x in (-1.2,0,1.2): slab([rr(.13,2.35,.01)],.05,.004,al,loc=(x,.15,.30),rot=X);slab([rr(.05,2.35,.01)],.16,.004,al,loc=(x,.2,.30),rot=X)
    for x in (-1.2,0,1.2):
        for z in (-.70,.70):
            for q in bolt(0,0,0,.026,int(x*3+z*5)): q.rotation_euler=X;q.location=(x,-.026-(.0156 if q.data.name.startswith('slab') else 0),z)
    sun((-.62,-1,.55),3.4,'#ffe2ba',.6);area((2,-5,-3),4,90,'#e6e6e2')
    c=bpy.data.cameras.new('c');c.lens=70;c.sensor_width=36;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(-.45*sd,-8.35,-1.55);o.rotation_euler=(Vector((.0,0,.24))-o.location).to_track_quat('-Z','Y').to_euler();s.camera=o;shot('gantry' if sd>0 else 'gantryr')
def gantryr(): gantry(-1)
def cap(R,z,mat,h=.05): return lathe([(R,z-.10),(R,z-.02),(R*.985,z-.004)]+[(r,q) for r,q in dome(R*.97,z,h,2.6)],mat)
rub=lambda c='#1b1e20',r=.55:grain(bsdf('rubber',c,r,Specular_IOR_Level=.45),90,.18)
def boost():
    top(1.08,1.08);R=.5;al=bsdf('al','#a9adb0',.28,Metallic=1);lathe([(R,-.05),(R,.03),(R*.975,.05),(R*.93,.05),(R*.915,.035),(R*.91,-.04),(0,-.04)],al,seg=160);lathe([(R*.905,-.03),(R*.905,-.012),(0,-.012)],bsdf('well','#060708',.6));cap(R*.70,.045,rub(),.055);shot('boost')
def drift():
    top(.9,.9);R=.41;al=bsdf('al','#a9adb0',.28,Metallic=1);lathe([(R,-.05),(R,.03),(R*.97,.05),(R*.91,.05),(R*.89,.03),(R*.885,-.05),(0,-.05)],al,seg=160);cap(R*.87,.04,rub(),.05);shot('drift')
def shutter():
    top(1.12,1.12);R=.52;al=bsdf('al','#b4b8bb',.24,Metallic=1);dk=bsdf('dk','#1a1c1e',.4,Metallic=.6)
    lathe([(R,-.06),(R,.02),(R*.97,.05),(R*.90,.062),(R*.80,.062),(R*.785,.05),(R*.78,-.05),(0,-.05)],al,seg=360,knurl=(0,2,90,.018));lathe([(R*.77,-.05),(R*.77,.0),(0,.0)],dk)
    red=bsdf('red','#d3231a',.26,Coat_Weight=.8,Coat_Roughness=.1,Metallic=.25);lathe([(R*.70,-.03),(R*.70,.05),(R*.685,.072)]+[(r,.079-q) for r,q in [(R*.66,0),(R*.5,.012),(R*.3,.020),(R*.12,.0235),(0,.024)]],red,seg=160);shot('shutter')
def pad():
    top(1.76,.92);al=bsdf('al','#a9adb0',.28,Metallic=1);w,h=1.68,.84;slab([rr(w,h,h/2-.001,24),rr(w-.055,h-.055,h/2-.03,24)],.10,.012,al,.02);slab([rr(w-.05,h-.05,h/2-.026,24)],.03,.004,rub('#121516',.62),-.03)
    slab([rr(w-.36,.07,.034,12)],.02,.006,bsdf('slot','#050606',.5),-.012);shot('pad')
def knob():
    top(.64,.64);R=.29;lathe([(R,-.06),(R,.05),(R*.97,.085),(R*.90,.10),(R*.84,.098)]+[(R*.80*math.cos(a),.098-.030*math.sin(a)) for a in np.linspace(0,math.pi/2,10)],rub('#2a2e31',.5),seg=240,knurl=(0,3,40,.05));lathe([(R*.845,.0985),(R*.825,.103),(R*.80,.0985)],bsdf('al','#c8ccce',.2,Metallic=1));shot('knob')
def diamond():
    top(1.16,1.16,200,80);bk=bsdf('ink','#101312',.5);y=sheet('yellow','#ffc20e',.05,.16,.10);q=(0,0,math.pi/4);w=.80
    slab([rr(w,w,.085)],.035,.005,bsdf('edge','#c4c8c8',.4,Metallic=1),-.004,rot=q);slab([rr(w-.008,w-.008,.083)],.035,.004,y,0,rot=q);band(w-.05,w-.05,.066,.026,.004,bk,.0185,rot=q);bolt(0,.44,.0175,.02,1);bolt(0,-.44,.0175,.02,2);shot('diamond')
def speed():
    top(.70,.86,200,80);w,h=.64,.80;bk=bsdf('ink','#101312',.5);slab([rr(w,h,.055)],.035,.005,bsdf('edge','#c4c8c8',.4,Metallic=1),-.004);slab([rr(w-.008,h-.008,.053)],.035,.004,sheet('white','#f7f5ec',.05,.10,.12),0);band(w-.045,h-.045,.04,.024,.004,bk,.0185);bolt(0,h/2-.065,.0175,.017,1);bolt(0,-h/2+.065,.0175,.017,3);shot('speed')
def bolts():
    top(.2,.2,320,48);bolt(0,0,0,.055,1);shot('bolt')
def bezel(): # drawn once, cut in nine by CSS so that it fits any screen
    top(1.6,1.6);slab([rr(1.56,1.56,.13),rr(1.45,1.45,.06)],.12,.025,grain(bsdf('plastic','#1f2325',.42),70,.22),.0);band(1.465,1.465,.07,.010,.05,bsdf('al','#8f9496',.3,Metallic=1),-.01);shot('bezel')
def desk():
    """the studio desk at night, seen from above: walnut, a pool of lamplight, a mug, a pencil, a loupe and the corner of a chart"""
    s,m=scene(760,1440,56,False);n=s.world.node_tree.nodes;n['Background'].inputs[1].default_value=.10;s.view_settings.exposure=-.2;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=14.4;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,20);s.camera=o
    w=bsdf('wood','#5a3a22',.38,Coat_Weight=.25,Coat_Roughness=.25);n,l=w.node_tree.nodes,w.node_tree.links;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.22,2.6,1);l.new(tc.outputs['Object'],mp.inputs[0])
    a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.3;a.inputs['Detail'].default_value=9;a.inputs['Distortion'].default_value=1.2;l.new(mp.outputs[0],a.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.30;e[0].color=lin('#2c190d');e[1].position=.72;e[1].color=lin('#8a5c36');q=e.new(.5);q.color=lin('#5e3b21');l.new(a.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=.02;l.new(a.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal'])
    for i in range(-3,4): slab([rr(9,2.36,.03)],.3,.02,w,loc=(rng.random()*.0,i*2.4,-.15))
    cer=bsdf('mug','#e8e2d2',.2,Coat_Weight=.6);lathe([(1.0,0),(1.05,.1),(1.05,1.9),(1.0,1.98),(.93,1.9),(.93,1.2),(0,1.2)],cer,(2.75,5.55,0),96);lathe([(.93,1.45),(0,1.45)],bsdf('coffee','#1a0c05',.06),(2.75,5.55,0),96);t=[(math.cos(v)*.62,math.sin(v)*.62) for v in np.linspace(0,2*math.pi,40,endpoint=False)];slab([t,[(x*.62,y*.62) for x,y in t]],.26,.1,cer,loc=(1.62,5.1,1.0),rot=(math.pi/2,0,math.radians(22)))
    pa=bsdf('paper','#ded6c0',.8);slab([rr(5.2,4.2,.02)],.02,.004,pa,loc=(-3.1,-6.2,.02),rot=(0,0,math.radians(14)));ink=bsdf('ink','#6d7f86',.8)
    for i in range(9): slab([rr(5.0,.015,.005)],.004,.001,ink,loc=(-3.1-math.sin(math.radians(14))*(i*.45-1.8),-6.2+math.cos(math.radians(14))*(i*.45-1.8),.036),rot=(0,0,math.radians(14)));slab([rr(.015,4.0,.005)],.004,.001,ink,loc=(-3.1+math.cos(math.radians(14))*(i*.55-2.2),-6.2+math.sin(math.radians(14))*(i*.55-2.2),.036),rot=(0,0,math.radians(14)))
    pc=slab([rr(3.4,.15,.02)],.15,.03,bsdf('pencil','#d9a21c',.35),loc=(2.2,-6.1,.1),rot=(0,0,math.radians(-28)));lathe([(.62,0),(.62,.5),(.55,.62),(.46,.62),(.46,.35),(0,.33)],bsdf('loupe','#141618',.3,Coat_Weight=.4),(3.0,-4.1,0),96)
    L=bpy.data.lights.new('lamp','SPOT');L.energy=5200;L.spot_size=math.radians(62);L.spot_blend=1;L.shadow_soft_size=.7;L.color=lin('#ffcf94')[:3];o=bpy.data.objects.new('lamp',L);bpy.context.collection.objects.link(o);o.location=(-5.2,5.0,10.5);o.rotation_euler=(Vector((.2,.6,0))-o.location).to_track_quat('-Z','Y').to_euler();shot('desk')
rng=np.random.default_rng(2)
for w in WHAT: globals()[w]()
