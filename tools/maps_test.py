#!/usr/bin/env python3
"""Drives the maps without drawing: gas only, dead ends, lakes, traffic, guide. usage: tools/maps_test.py [DATA_MAP.js ...] (extra maps replace their day)"""
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
PRE='''window._rng=s=>{let q=s;Math.random=()=>{q|=0;q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
window._put=(ax,k,t,dir,v=20)=>{const d=dryline,P=d.P0,yaw=d.Roads.yaw(ax,k,t,dir);P.x=(ax==='x'?t:d.rx(k,t))+Math.cos(yaw)*4;P.z=(ax==='x'?d.rz(k,t):t)+Math.sin(yaw)*4;P.yaw=yaw;P.vx=Math.sin(yaw)*v;P.vz=-Math.cos(yaw)*v;P.tn=null;P.calm=0;P.road=null;P.air=0;P.hp=1;d.populate(P.x,P.z)};
window._calm=()=>{const d=dryline;d.P0.hp=1;d.P0.air=0;for(const s of d.storms)if(s&&s.tor)s.tor.str=0}'''
# gas held, hands off the wheel: the rig must keep to the roads by itself, through bends and T crossings
HANDS='''([day,seed])=>{const d=dryline;_rng(seed);d.G.crew=seed%4;d.begin(day);const P=d.P0;for(let q=0,z=seed*7;q<400;q++){z=(z*37+11)%1021;const k=z%d.Roads.map.nz,j=(z>>2)%d.Roads.map.nx,c=d.Roads.segCls('x',k,j);if(c>0&&c<3&&!d.Roads.trap(k,j)&&!d.Roads.trap(k,j+1)){_put('x',k,(j+.4)*420,seed%2?1:-1,25);break}}let off=0,n=0,slow=0,tr=0,turns=0,was=null,trap=0;const w=[];
 for(let i=0;i<30*150&&d.G.mode==='drive';i++){_calm();d.inp.l=d.inp.r=0;d.inp.go=1;d.step(1/30);n++;const on=P.road&&P.road.onAny;if(!on){off++;if(w.length<4&&(!w.length||i-w[w.length-1][0]>60))w.push([i,Math.round(P.x),Math.round(P.z),+P.road.d.toFixed(1),+P.sp.toFixed(1)])}if(Math.abs(P.sp)<3&&i>60)slow++;if(P.tn&&P.tn.auto&&!was)turns++;if(i%30===0&&seed===7)for(const s of d.storms)if(s){s.x=P.x+Math.sin(i*.003)*2500;s.z=P.z-Math.cos(i*.003)*2500}was=P.tn&&P.tn.auto;
  for(const p of d.route.nodes||[])if(d.Roads.trap(p.i,p.j)){trap++}}
 return{day,seed,off:+(off/n*100).toFixed(1),slow:+(slow/n*100).toFixed(1),turns,trap,w}}'''
DEAD='''(day)=>{const d=dryline;_rng(3);d.G.crew=1;d.begin(day);const R=d.Roads,o=[];for(let i=0;i<R.map.nz;i++)for(let j=0;j<R.map.nx;j++)if(R.legs(i,j)===1&&o.length<6){let e=[0,1,2,3].find(q=>R.exit(i,j,q)),ax=e%2?'z':'x',c=R.cross(i,j),dir=e<2?-1:1,t=(ax==='x'?c.x:c.z)-dir*300;_put(ax,ax==='x'?i:j,t,dir,35);const P=d.P0;let far=0,off=0,back=0;for(let q=0;q<30*40;q++){_calm();d.inp.l=d.inp.r=0;d.inp.go=1;d.step(1/30);if(!P.road.onAny)off++;const D=Math.hypot(P.x-c.x,P.z-c.z);if(q>200&&D>260&&!back)back=q/30}o.push({i,j,back:+back.toFixed(1),off:+(off/30).toFixed(1)})}return o}'''
LAKE='''(day)=>{const d=dryline;_rng(3);d.G.crew=0;d.begin(day);const R=d.Roads,o=[];for(const l of R.lakePts.slice(0,3)){_put("x",0,0,1);const P=d.P0;P.x=l.x;P.z=l.z;P.vx=P.vz=0;let out=0;for(let q=0;q<30*30;q++){_calm();d.inp.go=1;d.step(1/30);if(R.gap(P.x,P.z)>1){out=q/30;break}}o.push([l.n,+out.toFixed(1)])}return o}'''
CARS='''(day)=>{const d=dryline;_rng(5);d.begin(day);let n=0,bad=0,arcs=0,jump=0;const last=new Map();for(let i=0;i<30*80;i++){_calm();d.inp.go=i%300<150?1:0;d.step(1/30);for(const c of d.cars){const r=d.roadAt(c.x,c.z,c.yaw);n++;if(!r.onAny)bad++;if(c.arc)arcs++;const l=last.get(c);if(l&&Math.hypot(l[0]-c.x,l[1]-c.z)>3.5)jump++;last.set(c,[c.x,c.z])}}return{day,cars:n,offRoad:+(bad/n*100).toFixed(2),turning:+(arcs/n*100).toFixed(1),jump}}'''
WALL='''()=>{const d=dryline;d.begin(0);const P=d.P0;let t=performance.now();for(let i=0;i<40;i++)d.populate(P.x+i*150,P.z);const a=(performance.now()-t)/40;t=performance.now();for(let i=0;i<20000;i++)d.roadAt(P.x+i,P.z,1);const b=(performance.now()-t)/20;return{populate_ms:+a.toFixed(1),thousand_roadAt_ms:+b.toFixed(2)}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':200,'height':300});pg.set_default_timeout(600000);pg.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:600],(e.stack or '')[:400]))
    pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.add_init_script('window.dryStop=true')
    for f in sys.argv[1:]: pg.add_init_script(open(f,encoding='utf-8').read())
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');pg.evaluate(PRE)
    print('speed',pg.evaluate(WALL),flush=True)
    for day in range(4):
        print(['Kansas','Texas','Nebraska','Oklahoma'][day],pg.evaluate('(day)=>{dryline.begin(day);return dryline.Roads.map.src}',day))
        for s in(1,2,7): print('  hands off',pg.evaluate(HANDS,[day,s]),flush=True)
        print('  dead ends: seconds until back out',pg.evaluate(DEAD,day),flush=True);print('  out of the lake after',pg.evaluate(LAKE,day));print('  traffic',pg.evaluate(CARS,day),flush=True)
    b.close()
