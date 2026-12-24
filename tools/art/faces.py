#!/usr/bin/env python3
"""Models and renders the five invented people (offline; needs `import bpy` and the CC0 MakeHuman data, see mh.py).
usage: faces.py OUTDIR who[,who] [--px 300 --spp 48 --bare]"""
import bpy, sys, os, math, argparse, numpy as np
from mathutils import Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mh
from people import P
ap=argparse.ArgumentParser();ap.add_argument('out');ap.add_argument('who');ap.add_argument('--px',type=int,default=300);ap.add_argument('--spp',type=int,default=48);ap.add_argument('--bare',action='store_true')
A=ap.parse_args();os.makedirs(A.out,exist_ok=True)
B=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)              # MakeHuman (y up, faces +z) to Blender (z up, faces -y)
lin=lambda h:tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))+(1,)

def nodes(mat):
    mat.use_nodes=True;return mat.node_tree.nodes,mat.node_tree.links
def principled(name,col,rough=.5,**k):
    m=bpy.data.materials.new(name);n,l=nodes(m);b=n['Principled BSDF'];b.inputs['Base Color'].default_value=lin(col) if isinstance(col,str) else col;b.inputs['Roughness'].default_value=rough
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m
def mesh(name,v,f,mat=None,smooth=True,sub=0):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(q) for q in v],[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mat: me.materials.append(mat)
    if sub: s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def attr(o,name,val):
    a=o.data.attributes.new(name,'FLOAT','POINT');a.data.foreach_set('value',np.asarray(val,np.float32))

def skin_mat(p):
    """layered skin: base tone, redness on cheeks, nose and ears, lips, pores, freckles, beard shadow, light passing through"""
    m=bpy.data.materials.new('skin');n,l=nodes(m);b=n['Principled BSDF'];s=p['skin']
    def at(k): a=n.new('ShaderNodeAttribute');a.attribute_name=k;return a.outputs['Fac']
    def mixc(f,a,c,mode='MIX',k=1):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=mode
        if k!=1: q=n.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=k;l.new(f,q.inputs[0]);f=q.outputs[0]
        l.new(f,x.inputs[0]);l.new(a,x.inputs[6]) if not isinstance(a,tuple) else setattr(x.inputs[6],'default_value',a)
        x.inputs[7].default_value=c if isinstance(c,tuple) else lin(c);return x.outputs[2]
    tc=n.new('ShaderNodeTexCoord')
    def noise(sc,det=4,lo=.35,hi=.65):
        q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;l.new(tc.outputs['Object'],q.inputs['Vector'])
        r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=lo;r.inputs[2].default_value=hi;l.new(q.outputs['Fac'],r.inputs[0]);return r.outputs[0]
    c=mixc(noise(2.2),lin(s['base']),s['deep'],k=.45)
    c=mixc(at('red'),c,s['red'],k=s.get('redk',.55))
    c=mixc(at('orbit'),c,s['deep'],k=s.get('orbk',.5))
    if s.get('stubble'): c=mixc(at('beard'),c,s['stubble'],k=s.get('stubk',.35))
    c=mixc(noise(26,2,.57,.66),c,s['deep'],k=s.get('freck',.12))
    c=mixc(at('lips'),c,s['lip'],k=s.get('lipk',.8))
    l.new(c,b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value=s.get('sss',.24);b.inputs['Subsurface Radius'].default_value=(1,.32,.16);b.inputs['Subsurface Scale'].default_value=.055
    ro=n.new('ShaderNodeMix');ro.data_type='FLOAT';l.new(at('lips'),ro.inputs[0]);ro.inputs[2].default_value=s.get('rough',.56);ro.inputs[3].default_value=.3;l.new(ro.outputs[0],b.inputs['Roughness'])
    b.inputs['Specular IOR Level'].default_value=.36
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.16;bu.inputs['Distance'].default_value=.012
    v=n.new('ShaderNodeTexNoise');v.inputs['Scale'].default_value=48;v.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],v.inputs['Vector']);l.new(v.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
    return m

def eye(c,r,p,look):
    """a white, an iris with a dark rim, and a clear bulging cornea"""
    m=bpy.data.materials.new('eye');n,l=nodes(m);b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');se=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],se.inputs[0])
    ve=n.new('ShaderNodeVectorMath');ve.operation='LENGTH';mu=n.new('ShaderNodeVectorMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=(1,0,1);l.new(tc.outputs['Object'],mu.inputs[0]);l.new(mu.outputs[0],ve.inputs[0])
    ra=n.new('ShaderNodeValToRGB');l.new(ve.outputs['Value'],ra.inputs[0]);e=ra.color_ramp.elements;k=r
    e[0].position=0;e[0].color=(.003,.003,.003,1);e[1].position=.98*k;e[1].color=(.55,.25,.2,1)
    ir,ir2=lin(p['iris'][0]),lin(p['iris'][1])
    for pos,col in ((.19,(.003,.003,.003,1)),(.215,ir2),(.33,ir),(.45,ir2),(.5,(.02,.014,.01,1)),(.545,(.6,.55,.52,1)),(.75,(.66,.6,.57,1))): q=e.new(pos*k);q.color=col
    l.new(ra.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.35;b.inputs['Subsurface Weight'].default_value=.05;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.02
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=32,location=tuple(c));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m)
    # push the front out a little so the eye catches the light like a real cornea
    co=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);d=np.hypot(co[:,0],co[:,2])/r;f=(co[:,1]<0);co[:,1]-=f*np.clip(1-(d/.52)**2,0,1)*.1*r;o.data.vertices.foreach_set('co',co.ravel())
    o.rotation_euler=(look[1],0,look[0]);return o

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=A.spp;c.use_denoising=True;c.max_bounces=6;c.transparent_max_bounces=12;c.caustics_reflective=c.caustics_refractive=False
    s.render.resolution_x=s.render.resolution_y=A.px;s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='16'
    return s
def area(loc,aim,size,power,col):
    L=bpy.data.lights.new('l','AREA');L.size=size;L.energy=power;L.color=lin(col)[:3];o=bpy.data.objects.new('l',L);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o

def person(who):
    p=P[who];s=reset();v=mh.build(p['gender'],p['race'],p['old'],p['morph'],p.get('weight','averageweight'),p.get('muscle','averagemuscle'));_,_,F=mh.base()
    keep=[q[0] for q in F['body'] if v[q[0],1].min()>3.2 and abs(v[q[0],0]).max()<3.2];used=np.unique(np.concatenate(keep));ix=np.full(len(v),-1);ix[used]=np.arange(len(used))
    bv=B(v);body=mesh('body',bv[used],[[int(ix[a]) for a in q] for q in keep],skin_mat(p),sub=2)
    y=v[:,1];ey=v[np.unique([a for q in F['helper-l-eye'] for a in q[0]])];mo=mh.mask('mouth/mouth-lowerlip-volume-incr','mouth/mouth-upperlip-volume-incr')
    lips=np.clip((mo-.22)/.3,0,1);red=np.maximum(mh.mask('cheek/*-cheek-volume-incr')*.8,np.maximum(mh.mask('nose/nose-point-width-incr'),mh.mask('ears/*-ear-lobe-incr')*.7))
    orb=mh.mask('eyes/*-eye-bag-incr');beard=np.clip((ey[:,1].mean()-.32-y)*4,0,1)*np.clip((y-6.05)*4,0,1)*(1-lips)*np.clip((v[:,2]-.2)*2,0,1)
    for k,val in (('lips',lips),('red',red),('orbit',orb),('beard',beard)): attr(body,k,np.asarray(val)[used])
    for g,side in (('helper-l-eye',1),('helper-r-eye',-1)):
        e=bv[np.unique([a for q in F[g] for a in q[0]])];c=(e.min(0)+e.max(0))/2;r=(e[:,0].max()-e[:,0].min())/2;eye(c+np.array([0,.006,0]),r*1.0,p,p.get('look',(0,0)))
    if p.get('teeth',1):
        tm=principled('teeth','#efe6d6',.22,Subsurface_Weight=.1)
        for g in ('helper-upper-teeth','helper-lower-teeth'):
            i=np.unique([a for q in F[g] for a in q[0]]);k=np.full(len(v),-1);k[i]=np.arange(len(i));mesh(g,bv[i],[[int(k[a]) for a in q[0]] for q in F[g]],tm,sub=2)
    H=dict(v=v,bv=bv,F=F,p=p,eye=bv[np.unique([a for q in F['helper-l-eye'] for a in q[0]])].mean(0),body=body,A=A)
    if not A.bare: import groom;groom.dress(H,globals())
    # camera, a long portrait lens
    hc=np.array([0,-.35,(y[used].max()+6.35)/2]);cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);s.camera=co;cam.lens=85;cam.sensor_width=36
    tu=math.radians(p.get('turn',14));D=p.get('dist',8.3);aim=Vector((p.get('sx',0),0,hc[2]+p.get('up',-.12)));co.location=aim+Vector((math.sin(tu)*D,-math.cos(tu)*D,p.get('camup',.25)));co.rotation_euler=(aim-co.location).to_track_quat('-Z','Y').to_euler()
    if p.get('roll'): co.rotation_euler.rotate_axis('Z',math.radians(p['roll']))
    L=p['light'];side=1 if L.get('side','l')=='l' else -1;a=tuple(aim)
    k=L.get('keyup',2.3);area((-3.7*side,-6.2,a[2]+k),a,2.4,L['key'][0],L['key'][1]);area((5.2*side,-5.6,a[2]+.1),a,5,L['fill'][0],L['fill'][1]);area((math.sin(tu)*7-.4*side,-7.4,a[2]+.5),a,.7,L.get('eye',46),'#fff2e2')
    area((4.6*side,5.2,a[2]+2.6),a,1.6,L['rim'][0],L['rim'][1]);area((-5*side,4.6,a[2]+1.5),a,1.6,L['rim2'][0],L['rim2'][1])
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin(L.get('amb','#8fa6b8'));w.node_tree.nodes['Background'].inputs[1].default_value=L.get('ambk',.25)
    s.render.filepath=f'{A.out}/{who}.png';bpy.ops.render.render(write_still=True)
for w in A.who.split(','): person(w)
