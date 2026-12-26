#!/usr/bin/env python3
"""tools/camset_test.py [picture folder] : the camera settings, by touch and keyboard, on small and large screens.
Build first (tools/build.sh). Exits with 1 if anything fails."""
import sys,os,io,threading,http.server,functools
from PIL import Image,ImageStat,ImageChops
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PICS=sys.argv[1] if len(sys.argv)>1 else None;bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,g,i=''):
    print(('ok    ' if g else 'FAIL  ')+n,i)
    if not g: bad.append(n)
OPEN="""own=>{const d=dryline;d.setTier(0);d.Career.on=false;d.SAVE.field={own:own?{trig:1}:{}};if(own){d.Career.on=true;d.SAVE.career={v:1,cash:900,hype:60000,earned:6000,show:9,gear:{},rigs:{},hires:0,fav:0,last:null,tier:2}}d.begin(0);const s=d.storms[0];d.storms[1]=d.storms[2]=null;d.touch(s,1,300);s.t=30;s.v=.001;s.x=d.P0.x+300;s.z=d.P0.z-900;Object.assign(s.tor,{x:s.x,z:s.z,d:1,str:1,down:true});d.P0.park=1;d.step(.03);d.Media.photo=0;d.openCam();for(let i=0;i<4;i++)d.step(.03);return d.G.mode}"""
BOLT="""ms=>new Promise(r=>setTimeout(()=>{const d=dryline,s=d.storms[0];d.K.sub=s;d.step(.001);for(let i=0;i<6&&d.G.mode==='cam';i++){d.strike(s.tor.x,s.tor.z);d.step(.03)}r(d.G.mode)},ms))"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr=1):
        g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True).new_page();g.set_default_timeout(20000);g.on('pageerror',lambda e:(bad.append('page error'),print('PAGE ERROR',str(e)[:400])))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true');g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.G');return g
    for w,h in((393,852),(852,393),(320,568),(568,320),(820,1180),(1180,820),(1280,720)):
        g=page(w,h);E=g.evaluate;n=f'{w}x{h} ';m=E(OPEN,True)
        r=E("""()=>{const o=[],B=['bCamS','bCamX','shut'].map(i=>[i,document.getElementById(i).getBoundingClientRect()]);for(const[i,r]of B){if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)o.push(i+' off screen');if(r.height<44)o.push(i+' small');for(const[j,q]of B)if(i<j&&r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)o.push(i+' on '+j)}for(const e of document.querySelectorAll('.cl button'))if(e.scrollWidth>e.clientWidth+1)o.push('cut '+e.id);const z=document.querySelector('.lens').getBoundingClientRect();if(z.bottom>B[0][1].top+1)o.push('buttons on the lens');return o}""");ok(n+'the buttons fit',m=='cam' and not r,r)
        if PICS: os.makedirs(PICS,exist_ok=True);E('dryline.render()');g.screenshot(path=f'{PICS}/{w}_cam.png')
        F=E('dryline.K.fr');shot=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').crop([round(q) for q in(F['x'],F['y'],F['x']+F['w'],F['y']+F['h'])]);E('for(let i=0;i<3;i++){dryline.step(.03);dryline.render()}');s0=shot()
        g.locator('#bCamS').tap();E('dryline.step(.03);dryline.render()');df=max(ImageStat.Stat(ImageChops.difference(s0,shot())).mean);ok(n+'the picture still shows beside the panel',df<12,round(df,1))
        r=E("""()=>{const o=[],p=document.getElementById('csB'),f=document.getElementById('fr').getBoundingClientRect(),q=document.getElementById('camSet').getBoundingClientRect();if(p.scrollWidth>p.clientWidth+1)o.push('too wide');if(q.top<f.bottom-1&&q.left<f.right-1)o.push('covers the picture');for(const e of p.querySelectorAll('button')){if(e.scrollWidth>e.clientWidth+1)o.push('cut '+e.textContent);if(e.getBoundingClientRect().height<44)o.push('small '+e.textContent)}return o}""");ok(n+'the panel fits beside the picture',E('dryline.CamSet.open') and not r,r)
        if PICS: E('dryline.render()');g.screenshot(path=f'{PICS}/{w}_set.png')
        for k,v in(('trig',0),('grid',0),('aim',2)): g.locator(f'#camSet [data-k={k}][data-v="{v}"]').tap()
        t=E("()=>{const d=dryline,a=d.G.t;for(let i=0;i<30;i++)d.step(.03);return d.G.t-a}");g.locator('#csN').tap();c=E('dryline.SAVE.cam===undefined');g.locator('#camSet [data-k=trig][data-v="0"]').tap();g.locator('#csX').tap()
        ok(n+'every row can be tapped, the clock waits, Done closes',t==0 and c and not E('dryline.CamSet.open') and E('dryline.G.mode')=='cam',[t,c]);g.context.close()
    g=page(400,600);E=g.evaluate
    E(OPEN,True);ok('trigger on: a bolt takes the photo',E(BOLT,400)=='air')
    E("dryline.SAVE.cam={trig:0}");E(OPEN,True);ok('trigger off: it never does',E(BOLT,400)=='cam');ok('and the shutter still works',E("(dryline.snap(),dryline.G.mode)")=='air')
    E("dryline.save&&dryline.save()");E(OPEN,False);g.locator('#bCamS').tap();ok('no trigger row without the gear',E("!document.querySelector('#camSet [data-k=trig]')&&document.querySelectorAll('.cr').length===5"));g.locator('#camSet [data-k=aim][data-v="1"]').tap();ok('kept after a reload',E("JSON.parse(localStorage.getItem('dryline.v1')).cam.trig")==0);g.locator('#csX').tap()
    def lum(v): E("v=>{dryline.SAVE.cam={light:v};for(let i=0;i<4;i++){dryline.step(.02);dryline.render()}}",v);f=E("dryline.K.fr");i=Image.open(io.BytesIO(g.screenshot(clip={'x':f['x'],'y':f['y'],'width':f['w'],'height':f['h']}))).convert('L');return ImageStat.Stat(i).mean[0]
    r=[round(lum(v)) for v in(0,1,2)];ok('brightness changes the picture',r[0]+8<r[1]<r[2]-8,r)
    def turn(v): E("v=>{dryline.SAVE.cam={aim:v};dryline.K.ox=0}",v);g.keyboard.press('ArrowRight');return E('dryline.K.ox')
    r=[turn(v) for v in(0,1,2)];ok('aiming speed',0<r[0]<r[1]<r[2],r)
    E(OPEN,True);E("dryline.SAVE.cam={find:0}");g.keyboard.press('Escape');E("dryline.openCam();for(let i=0;i<3;i++)dryline.step(.03)");a=E("[!dryline.K.sub,Math.abs(dryline.K.zoom-.2)<.01]");E("dryline.SAVE.cam={};dryline.storms[0].g=1");g.keyboard.press('Escape');E("dryline.openCam()");ok('finding the storm can be turned off',a==[True,True] and E("!!dryline.K.sub"),a)
    sh="()=>{const d=dryline,l=[];for(let i=0;i<40;i++){d.step(.03);l.push(d.cam.rotation.z)}return Math.max(...l)-Math.min(...l)}";E("dryline.SAVE.cam={shake:0}");x=E(sh);E("dryline.SAVE.cam={}");y=E(sh);ok('hand shake',x==0 and y>0,[x,y])
    g.keyboard.press('s');q=E('dryline.CamSet.open');g.keyboard.press('Space');ok('keyboard: S opens, Space presses Done and takes no photo',q and not E('dryline.CamSet.open') and E('dryline.G.mode')=='cam');g.keyboard.press('s');g.keyboard.press('Escape');ok('Escape closes only the panel',E('[dryline.CamSet.open,dryline.G.mode]')==[False,'cam'])
    b.close()
print('ALL GOOD' if not bad else f'{len(bad)} PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
