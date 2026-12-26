# Thumbs on the drone's sticks while photos, clips and pauses come and go: python3 tools/drone_touch_test.py [shots folder] [size, such as 852x393]
import http.server,threading,functools,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else None;bad=0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,'' if c else x)
STATE="()=>{const d=dryline.Drone.d;return d?{num:[d.x,d.y,d.z,d.vx,d.vy,d.vz,d.yaw,d.pit,d.bat,d.wn].every(Number.isFinite),st:d.st,mode:dryline.G.mode,bat:document.getElementById('fBat').textContent,wind:document.getElementById('fWind').textContent}:{num:false,gone:1,mode:dryline.G.mode}}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h in([tuple(map(int,sys.argv[2].split('x')))] if len(sys.argv)>2 else((852,393),(393,852),(1180,820))):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true')
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_timeout(900);t=c.new_cdp_session(g);pts={}
        send=lambda k:t.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in pts.items()]})
        def down(i,x,y):pts[i]=(x,y);send('touchStart')
        def move(i,x,y):pts[i]=(x,y);send('touchMove')
        def up(i):x,y=pts.pop(i);t.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':x,'y':y,'id':i}] if pts else []}) # an end names the finger that lifted
        st=lambda n:g.evaluate("n=>{for(let i=0;i<n;i++)dryline.step(.033);dryline.render()}",n)
        mid=lambda q:g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}",q)
        g.evaluate("()=>{const d=dryline;d.begin(0);d.Field.data().asked=1;d.Field.data().book=0;for(let i=0;i<5;i++)d.step(.03);d.Drone.launch('sparrow')}");st(75);s=g.evaluate(STATE);ok(f'{w}x{h} flies',s['num'] and s['st']=='fly',s)
        for stick in('#st_r','#st_l'):
            x,y=mid(stick);cx,cy=mid('#fCam');down(1,x,y);move(1,x+8,y-22);st(4);down(2,cx,cy);up(2);st(2);m=g.evaluate('dryline.G.mode');ok(f'{w}x{h} {stick} photo card opens over the stick',m=='air',m)
            move(1,x+14,y-30);st(3);move(1,x-20,y+6);st(3);s=g.evaluate(STATE);ok(f'{w}x{h} {stick} numbers stay whole behind the card',s['num'],s)
            g.evaluate('dryline.endAir()');st(20);up(1);st(20);s=g.evaluate(STATE);ok(f'{w}x{h} {stick} flies on',s['num'] and 'NaN' not in s['bat']+s['wind'] and s['mode']=='fly',s);g.evaluate('dryline.Media.photo=0')
        x,y=mid('#st_r');down(1,x,y);move(1,x,y-25);st(3);g.evaluate('dryline.Drone.pause()');move(1,x+9,y-9);st(2);up(1);g.evaluate("document.getElementById('bRes').click()");st(12);s=g.evaluate(STATE);ok(f'{w}x{h} pause with a thumb on the stick',s['num'] and s['mode']=='fly',s)
        g.evaluate('dryline.Drone.d.vx=NaN');st(4);s=g.evaluate(STATE);ok(f'{w}x{h} recovers from a broken number',s['num'] and 'NaN' not in s['bat']+s['wind'],s)
        # the light after a broken camera, while the sky is being captured
        if w==852:
            g.evaluate("()=>{const d=dryline;d.Drone.stop({quiet:1});d.Env.dirty=true;for(let i=0;i<3;i++){d.step(.05);d.cam.position.set(NaN,NaN,NaN);d.cam.rotation.set(NaN,0,0);d.cam.fov=NaN;d.cam.updateMatrixWorld();d.render()}for(let i=0;i<4;i++){d.step(.05);d.render()}}")
            m=g.evaluate("()=>Math.max(...dryline.U.uSH.value.flatMap(v=>[v.x,v.y,v.z]).map(v=>Number.isFinite(v)?Math.abs(v):999))");ok(f'{w}x{h} light stays right after a broken camera',m<3,m)
        # the Dandelion's kill switch: one tap asks, the second lets go, and a slow second tap only asks again
        g.evaluate("()=>{const d=dryline;if(d.Drone.on)d.Drone.stop({quiet:1});d.Field.data().dand=2;d.Drone.launch('dand')}");st(75);lab=lambda:g.evaluate("document.querySelector('#fHome span').textContent")
        a=lab();x,y=mid('#fHome');down(1,x,y);up(1);st(8);bb=lab();s=g.evaluate(STATE);ok(f'{w}x{h} kill switch asks first',a=='Shut off' and bb=='Sure?' and s['mode']=='fly',(a,bb,s))
        if OUT:g.screenshot(path=f'{OUT}/kill_{w}.png')
        st(100);a=lab();down(1,x,y);up(1);st(8);ok(f'{w}x{h} a late tap asks again',a=='Shut off' and lab()=='Sure?' and g.evaluate('dryline.Drone.on'),(a,lab()))
        down(1,x,y);up(1);st(6);r=g.evaluate("[dryline.Drone.on,dryline.G.mode,dryline.Field.data().dand,Object.keys(dryline.Drone.lost).length,document.getElementById('hud').classList.contains('on')]");ok(f'{w}x{h} second tap goes back to the rig',r==[False,'drive',1,0,True],r)
        g.evaluate("()=>{const d=dryline;d.Drone.launch('sparrow')}");st(75);a=lab();down(1,x,y);up(1);st(6);ok(f'{w}x{h} other drones still go home',a=='Home' and g.evaluate("dryline.Drone.d.st")=='home',a)
        if OUT:g.screenshot(path=f'{OUT}/drone_{w}.png')
        c.close()
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS');sys.exit(bool(bad))
