#!/usr/bin/env python3
"""Render game scenes to PNG on a software GPU.
  tools/shot.py OUT.png SCENE [SCENE ...]  [--w 412 --h 820 --dpr 1.5 --tier 2 --nohud --js 'code'] 
Scenes (several are tiled left to right):
  title | crew:N | days[:TOWN] | town:TOWN | drive:DAY | near:DAY:TYPE[:DIST[:SIDE]] | cam:DAY:TYPE[:DIST] | shot:DAY:TYPE | wide:DAY | hail:DAY | rain:DAY
  dirt:DAY | farm:DAY | side:DAY:CREW (rig close-up from the side) | front:DAY:CREW | rear:DAY:CREW | traffic:DAY | toss:DAY | boost:DAY | bolt:DAY | radar | end | pause
DAY 0-3, TYPE 0 rope 1 cone 2 stovepipe 3 elephant trunk 4 wedge, CREW 0-3. --crew N picks the rig for driving scenes.
--js runs extra code (d = window.dryline) before the last render. --crop x0,y0,x1,y1 crops each scene in CSS px. Runs tools/build.sh first."""
import sys,os,argparse,subprocess,threading,http.server,functools,time,io
from playwright.sync_api import sync_playwright
from PIL import Image
a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('scenes',nargs='+')
a.add_argument('--w',type=int,default=412);a.add_argument('--h',type=int,default=820);a.add_argument('--dpr',type=float,default=1.5);a.add_argument('--tier',type=int,default=2);a.add_argument('--crew',type=int,default=0)
a.add_argument('--nohud',action='store_true');a.add_argument('--js',default='');a.add_argument('--crop',default='');a.add_argument('--seed',type=int,default=7);a.add_argument('--nobuild',action='store_true')
A=a.parse_args();ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if not A.nobuild and subprocess.call(['bash',ROOT+'/tools/build.sh']): sys.exit('build failed')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''(a)=>{const d=dryline,[k,x,y,z,w]=a.s,n=v=>v===undefined?undefined:+v;const G=d.G;d.inp.go=1;const go=(s,dt=.03)=>{for(let i=0;i<s;i++)d.step(dt)};
const near=(day,typ,dist=430,sd=-.3)=>{G.crew=a.crew;d.begin(day);const s=d.storms[0],P=d.P0,an=P.yaw+sd;s.x=P.x+Math.sin(an)*(dist+45);s.z=P.z-Math.cos(an)*(dist+45);d.touch(s,typ,200);s.t=20;s.g=1;s.tor.d=1;s.tor.down=true;s.tor.x=s.x-15;s.tor.z=s.z+10;go(45);d.U.uFl.value.w=0;for(const b of [0])0;};
const view=(day,cr,px,py,pz,yaw,pit,fov)=>{a.crew=G.crew=cr;near(day,1,700,-.5);d.G.mode='hold';const P=d.P0;P.sp=0;d.step(.001);const f=[Math.sin(P.yaw),-Math.cos(P.yaw)],r=[-f[1],f[0]];d.cam.position.set(P.x+f[0]*pz+r[0]*px,P.y+py,P.z+f[1]*pz+r[1]*px);d.cam.fov=fov;d.cam.lookAt(P.x+f[0]*0,P.y+pit,P.z);d.cam.updateProjectionMatrix();d.cam.updateMatrixWorld()};
if(k==='title'){d.title();d.step(.016)}
else if(k==='crew'){d.goCrew();for(let i=0;i<+x;i++)d.turn(1);d.step(.016)}
else if(k==='gar'){G.crew=a.crew;d.goGarage();if(x)d.setLook(new Function('return '+decodeURIComponent(x))());d.garageTab(+(y||0));for(let i=0;i<40;i++)d.step(.05)}
else if(k==='days'){d.SAVE.hype=9;d.goCrew();d.goDays();if(x)d.Outlook.mark(x);d.step(.016)}
else if(k==='town'){G.crew=a.crew;d.Outlook.go(x,1);go(110);d.U.uFl.value.w=0}
else if(k==='drive'){G.crew=a.crew;d.begin(+x);go(110);d.U.uFl.value.w=0}
else if(k==='near')near(+x,+y,n(z),n(w));
else if(k==='cam'){near(+x,+y,n(z));d.openCam();go(8)}
else if(k==='shot'){near(+x,+y,n(z));d.openCam();go(8);d.snap();d.step(.03)}
else if(k==='wide'){G.crew=a.crew;d.begin(+x);const s=d.storms[0],P=d.P0;s.g=1;s.x=P.x+1300;s.z=P.z-500;go(30);d.openCam();go(8);d.U.uFl.value.w=0}
else if(k==='hail'||k==='rain'){G.crew=a.crew;d.begin(+x);const s=d.storms[0],P=d.P0,q=k==='hail'?0:270;s.g=1;s.x=P.x-430+60-q;s.z=P.z+330;go(60);s.x=P.x-430+20-q;s.z=P.z+330;go(6);d.U.uFl.value.w=0}
else if(k==='dirt'||k==='farm'){near(+x,1,k==='dirt'?420:900,.25);const P=d.P0;let j=Math.round(P.x/420);P.z+=k==='farm'?0:150;for(let q=0;q<30&&![1,2].includes(d.Roads.cls('z',j,P.z));q++)j++;
  if(k==='farm'){let b=null;for(let q=0;q<40&&!b;q++)for(const m of d.marks())if(m.t==='barn'){const D=Math.hypot(m.x-P.x,m.z-P.z);if(!b||D<b.D)b={D,m}}if(b){P.x=b.m.x-46;P.z=b.m.z+38;P.yaw=.35;j=null}}
  if(j!==null){P.x=d.rx(j,P.z);P.yaw=d.roadAt(P.x,P.z,0).a;}P.vx=Math.sin(P.yaw)*(k==='farm'?1:34);P.vz=-Math.cos(P.yaw)*(k==='farm'?1:34);d.K.yaw=P.yaw;d.populate(P.x,P.z);const s=d.storms[0];s.x=P.x+Math.sin(P.yaw+.25)*520;s.z=P.z-Math.cos(P.yaw+.25)*520;s.tor.x=s.x;s.tor.z=s.z;go(k==='farm'?2:26);d.U.uFl.value.w=0}
else if(k==='side')view(+x,+y,-7.2,1.7,-.6,0,.75,40);
else if(k==='front')view(+x,+y,-3.6,1.6,6.6,0,.75,40);
else if(k==='rear')view(+x,+y,-3.4,1.9,-6.6,0,.8,40);
else if(k==='traffic'){near(+x,1,700,-.5);const P=d.P0;P.vx*=.2;P.vz*=.2;go(20);let q=0;for(const c of d.cars.slice(0,3)){c.ax='x';c.arc=null;c.k=Math.round(P.z/420);c.s=P.x+16+q*13;c.dir=q%2?-1:1;c.v=0;c.lane=8.5*.48;q++}d.step(.016);d.U.uFl.value.w=0}
else if(k==='toss'){near(+x,1);const P=d.P0,s=d.storms[0];P.air=1.6;P.tor=s.tor;P.ta=2;P.tr=20;go(5)}
else if(k==='boost'){near(+x,1);go(30)}
else if(k==='bolt'){near(+x,1,900);const P=d.P0;d.strike(P.x+Math.sin(P.yaw+.12)*620,P.z-Math.cos(P.yaw+.12)*620,true);d.step(.016)}
else if(k==='radar'){near(0,1,900);d.openRadar();d.step(.2)}
else if(k==='end'){near(0,1);d.openCam();go(8);d.snap();d.endAir(true);d.finish();d.step(.03)}
else if(k==='pause'){near(0,1);document.getElementById('bPause').click();d.step(.01)}
else throw new Error('no scene '+k);
if(a.js)(new Function('d',a.js))(d);
if(a.nohud)document.head.insertAdjacentHTML('beforeend','<style>body>*:not(canvas){display:none!important}</style>');
const t=performance.now();d.render();const gl=d.R.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return [Math.round(performance.now()-t),d.R.info.render.calls,d.R.info.render.triangles]}'''
ims=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for s in A.scenes:
        c=b.new_context(viewport={'width':A.w,'height':A.h},device_scale_factor=A.dpr,has_touch=True);pg=c.new_page()
        seen=set()
        pg.on('console',lambda m:(seen.add(m.text[:160]),print('  console',m.type,m.text[:700])) if m.text[:160] not in seen and len(seen)<8 and m.type in('error','warning') and not any(q in m.text for q in('GPU stall','ERR_FAILED','deprecated with r150')) else None)
        pg.on('pageerror',lambda e:print('  PAGE ERROR',str(e)[:800],(e.stack or '')[:500]))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort())
        pg.add_init_script("window.dryStop=true;{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"%A.seed)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
        if A.tier!=2: pg.evaluate(f'dryline.setTier({A.tier})')
        t0=time.time()
        try: r=pg.evaluate(JS,{'s':s.split(':'),'crew':A.crew,'nohud':A.nohud,'js':A.js});print(f'{s}: last frame {r[0]} ms on a software GPU, final-pass calls {r[1]}, total {time.time()-t0:.1f}s')
        except Exception as e: print('  FAILED',s,str(e)[:900])
        pg.wait_for_timeout(450);im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        if A.crop: x0,y0,x1,y1=[int(float(v)*A.dpr) for v in A.crop.split(',')];im=im.crop((x0,y0,x1,y1))
        ims.append(im);c.close()
    b.close()
w=sum(i.width for i in ims);o=Image.new('RGB',(w,ims[0].height));x=0
for i in ims: o.paste(i,(x,0));x+=i.width
o.save(A.out);print('saved',A.out,o.size)
