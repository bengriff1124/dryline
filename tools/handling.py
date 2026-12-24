#!/usr/bin/env python3
"""Compares how often an ordinary player leaves the road. usage: handling.py DIST_DIR_WITH_index.html [three.js path]"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
# a so-so player: reacts late, thumbs all or nothing, sometimes twitches, holds a turn a bit too long
JS='''(a)=>{const d=dryline,[day,cr,seed]=a;let q=seed;Math.random=()=>{q|=0;q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 d.G.crew=cr;d.begin(day);const G=d.G,P=d.P0,ang=(a,b)=>{let x=(b-a)%(Math.PI*2);if(x>Math.PI)x-=Math.PI*2;if(x<-Math.PI)x+=Math.PI*2;return x};
 let off=0,n=0,out=0,was=false,turns=0,sum=0,until=0,dir=0,wait=0;
 for(let i=0;i<30*200&&G.mode==='drive';i++){const dt=1/30,t=i*dt;P.air=0;P.hp=1;for(const s of d.storms)if(s&&s.tor&&Math.hypot(s.tor.x-P.x,s.tor.z-P.z)<420)s.tor.str=0;n++;const on=!P.road||Math.abs(P.road.d)<P.road.hw+1||P.road.onAny;if(!on)off++;if(!on&&!was)out++;was=!on;sum+=P.sp;
  const T=d.route.turn;let want=0;const pts=d.route.pts;let p=null;for(const o of pts)if(Math.hypot(o[0]-P.x,o[1]-P.z)>12+P.sp*.5){p=o;break}
  if(p){const e=ang(P.yaw,Math.atan2(p[0]-P.x,-(p[1]-P.z)));if(Math.abs(e)>.16)want=Math.sign(e)}
  if(Math.random()<dt*.18){dir=Math.random()<.5?-1:1;until=t+.3}         // a twitch
  else if(want!==dir&&t>until){if(!wait)wait=t+.28;if(t>wait){dir=want;until=t+.35;wait=0;if(want)turns++}}else if(want===dir)wait=0;
  d.inp.l=dir<0?1:0;d.inp.r=dir>0?1:0;d.inp.boost=P.b>.6&&!T?1:0;d.step(dt)}
 return {off:off/n,out,mph:sum/n*2.237,turns}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':200,'height':300});pg.on('pageerror',lambda e:print('ERR',str(e)[:600],(e.stack or '')[:400]))
    pg.route('**/three.min.js',lambda r:r.fulfill(path=sys.argv[2],content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.add_init_script('window.dryStop=true')
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    for cr in range(4):
        r=[pg.evaluate(JS,[cr%2*2,cr,s]) for s in (3,11,29)]
        print(f"crew {cr}: off road {sum(x['off'] for x in r)/3*100:.0f}% of the time, left the road {sum(x['out'] for x in r)/3:.0f} times in 200 s, average {sum(x['mph'] for x in r)/3:.0f} mph")
    b.close()
