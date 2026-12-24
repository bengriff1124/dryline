#!/usr/bin/env python3
"""tools/play.py : plays full days with an automatic driver, then walks the real screens with taps. Reports errors."""
import sys,os,threading,http.server,functools,subprocess
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if subprocess.call(['bash',ROOT+'/tools/build.sh']): sys.exit('build failed')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
BOT='''(a)=>{const d=dryline,[day,cr]=a;d.G.crew=cr;d.begin(day);const G=d.G,P=d.P0;let cool=0,bad=0,off=0,n=0,maxs=0;
 const ang=(a,b)=>{let x=(b-a)%(Math.PI*2);if(x>Math.PI)x-=Math.PI*2;if(x<-Math.PI)x+=Math.PI*2;return x};
 for(let i=0;i<60000&&G.mode!=='end';i++){const dt=1/30;
  if(G.mode==='drive'){n++;cool-=dt;if(P.road&&!P.road.onAny)off++;maxs=Math.max(maxs,P.sp);d.inp.l=d.inp.r=d.inp.drift=0;d.inp.go=1;
    let t=null;for(const p of d.route.pts){if(Math.hypot(p[0]-P.x,p[1]-P.z)>18+P.sp*.45){t=p;break}}
    if(t){const e=ang(P.yaw,Math.atan2(t[0]-P.x,-(t[1]-P.z)));if(Math.abs(e)>.13){d.inp[e>0?'r':'l']=1;if(Math.abs(e)>.7&&P.sp>14)d.inp.drift=1}}
    let go=false;for(const s of d.storms){if(!s)continue;const q=s.tor,D=Math.hypot((q||s).x-P.x,(q||s).z-P.z);if(q&&q.d>=1&&D<600&&q.str>.3||s.st==='rot'&&D<500)go=true}
    if(go&&cool<0&&P.air<=0&&!d.Media.rec){if(d.Media.clip<=0&&d.Media.photo>0){d.rollClip();if(d.Media.rec)d.Media.rec.frames.push(document.createElement('canvas'))}else if(d.Media.photo<=0){d.openCam();cool=4}}}
  else if(G.mode==='air')d.endAir(true);else if(G.mode==='cam'){for(let k=0;k<20;k++)d.step(dt);d.snap();for(let k=0;k<30;k++)d.step(dt);d.endAir(true)}
  d.step(dt);if(!isFinite(P.x+P.z+P.yaw+P.sp)){bad=1;break}}
 return {day,cr,hype:G.hype,shots:G.shots.map(s=>(s.f||s.wasClip?'clip ':'')+s.t+' '+s.pts).join(', '),bad,off:(off/n).toFixed(2),mph:Math.round(maxs*2.237),mode:G.mode}}'''
def page(b,w,h,dpr):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True);pg=c.new_page()
    pg.on('console',lambda m:print('  console',m.type,m.text[:1200]) if m.type in('error','warning') and not any(q in m.text for q in('GPU stall','ERR_FAILED','deprecated with r150')) else None)
    pg.on('pageerror',lambda e:print('  PAGE ERROR',str(e)[:800],(e.stack or '')[:500]))
    pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort())
    return c,pg
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    U=f'http://127.0.0.1:{srv.server_port}/index.html'
    if 'taps' not in sys.argv:
        c,pg=page(b,240,400,.4);pg.add_init_script('window.dryStop=true');pg.goto(U);pg.evaluate('dryline.setTier(0)')
        for a in ([0,0],[1,1],[2,2],[3,3]): print(pg.evaluate(BOT,a))
        c.close()
    if 'bot' not in sys.argv:
        for w,h in () if "keys" in sys.argv else ((360,700),(412,820),(844,390),(320,568)):
            c,pg=page(b,w,h,.35);pg.goto(U);pg.wait_for_timeout(1500);pg.evaluate('dryline.setTier(0)')
            m=lambda:pg.evaluate('dryline.G.mode')
            def tap(s,want=None):
                pg.locator(s).first.tap(timeout=30000);pg.wait_for_timeout(900);g=m();print(' ',s,'->',g,'' if want in(None,g) else 'EXPECTED '+want)
            print(w,h);tap('#bStart','crew');tap('#bNext');tap('#bPick','days');tap('#dayList button','drive')
            x=pg.locator('#pad').bounding_box();y0=pg.evaluate('dryline.P0.yaw');pg.mouse.move(x['x']+x['width']*.9,x['y']+x['height']/2);pg.mouse.down();pg.wait_for_timeout(900);print('  steer',pg.evaluate('[dryline.inp.ana,dryline.P0.yaw]'),'from',y0);pg.mouse.up()
            B=lambda:pg.evaluate("""async()=>{const b=document.getElementById('bDrift'),w=t=>new Promise(r=>setTimeout(r,t)),e=n=>b.dispatchEvent(new PointerEvent(n,{bubbles:true,pointerId:1}));const o=b.setPointerCapture;b.setPointerCapture=()=>{};dryline.P0.air=0;dryline.inp.ana=0;for(let i=0;i<2;i++){e('pointerdown');e('pointerup')}const p=!!dryline.P0.park;await w(500);e('pointerdown');e('pointerup');b.setPointerCapture=o;return [p,!!dryline.P0.park]}""");print('  double-tap Drift parks, one tap drives on:',B());tap('#bRadar','radar');tap('#cells button');tap('#bRX','drive')
            pg.evaluate('dryline.P0.air=0');tap('#bCam','cam');tap('#shut','air');pg.wait_for_timeout(200);pg.evaluate("document.getElementById('air').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");pg.wait_for_timeout(500);print('  card closed ->',m())
            pg.evaluate('dryline.P0.air=0;dryline.Media.clip=0');tap('#bVid','drive');print('  recording',pg.evaluate('!!dryline.Media.rec'));pg.wait_for_function('!dryline.Media.rec||dryline.Media.rec.t>2.4',timeout=60000);pg.locator('#recX').dispatch_event('pointerdown');pg.wait_for_timeout(400);print('  clip card ->',m(),pg.evaluate("[document.getElementById('air').className,dryline.G.shots.map(s=>(s.f?s.f.length+' frame clip ':'')+s.t+' '+s.pts)]"));pg.evaluate('dryline.endAir(true)');tap('#bPause','pause');tap('#bRes','drive');pg.evaluate('dryline.finish()');pg.wait_for_timeout(600);tap('#bCrew','crew');tap('#bBack1','title')
            print('  page width',pg.evaluate('document.documentElement.scrollWidth'),'of',w);c.close()
        # laptop: keyboard only
        c=b.new_context(viewport={'width':1280,'height':720},device_scale_factor=.4);pg=c.new_page();pg.on('pageerror',lambda e:print('  PAGE ERROR',str(e)[:600]))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.goto(U);pg.wait_for_timeout(1500);pg.evaluate('dryline.setTier(0)')
        m=lambda:pg.evaluate('dryline.G.mode');print('1280 720 keyboard');pg.click('#bStart');pg.click('#bPick');pg.click('#dayList button');pg.wait_for_timeout(600);print('  begin ->',m());pg.evaluate('dryline.P0.air=0')
        def key(k,w=700): pg.keyboard.press(k);pg.wait_for_timeout(w);print('  key',k,'->',m(),pg.evaluate('[!!dryline.Media.rec,+dryline.Media.photo.toFixed(1)]'))
        key('c');key('Space');key('Space',900);key('c');key('v',2500);key('v');key('Space');key('r');key('r');key('p');key('p')
        sp=lambda:pg.evaluate('[!!dryline.P0.park,Math.round(dryline.P0.sp*2.237)]');pg.evaluate('dryline.P0.air=0;for(let i=0;i<60;i++)dryline.step(.05)');run='for(let i=0;i<80;i++)dryline.step(.05)';pg.keyboard.down('ArrowUp');pg.evaluate(run);print('  moving',sp());pg.keyboard.up('ArrowUp');pg.evaluate("dryline.P0.air=0;for(let i=0;i<2;i++)for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{key:' '}))");pg.evaluate(run);print('  double-tapped',sp());pg.evaluate(run);print('  still held',sp());pg.wait_for_timeout(400);pg.keyboard.down('ArrowUp');pg.evaluate(run);print('  up held',sp());pg.keyboard.press('c');pg.wait_for_timeout(500);print('  camera while up is held',m());pg.keyboard.press('Escape');pg.evaluate(run);print('  back, up still held',sp());pg.keyboard.up('ArrowUp');pg.evaluate(run);pg.evaluate(run);pg.evaluate(run);pg.evaluate(run);pg.evaluate(run);print('  let go of up',sp());pg.keyboard.down('ArrowUp');pg.evaluate(run)
        pg.keyboard.down('Space');pg.evaluate('for(let i=0;i<40;i++)dryline.step(.05)');print('  Space held, straight',sp());pg.keyboard.up('Space');pg.evaluate(run);print('  let go',sp())
        pg.keyboard.down('ArrowLeft');pg.keyboard.press('Space');pg.keyboard.press('Space');print('  double tap while turning',sp());pg.keyboard.up('ArrowLeft');c.close()
    b.close()
