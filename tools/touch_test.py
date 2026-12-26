# Real multi-touch through the browser's own input path: python3 tools/touch_test.py
import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h in((412,915),(360,740),(320,568),(915,412),(667,375)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(150000);errs=[];g.on('pageerror',lambda e:errs.append(str(e)[:200]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.add_init_script("window.dryStop=true;window.dryTouch=true");g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');cd=c.new_cdp_session(g);T={}
        def send(t):cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in T.items()]})
        def mid(s):r=g.locator(s).bounding_box();return(r['x']+r['width']/2,r['y']+r['height']/2)
        def down(i,at):T[i]=at if isinstance(at,tuple) else mid(at);send('touchStart')
        def move(i,at):T[i]=at;send('touchMove')
        def up(i):
            q=T.pop(i);k=dict(T);T.clear();T[i]=q;send('touchEnd');T.clear();T.update(k)
        st=lambda n=1:g.evaluate("n=>{for(let i=0;i<n;i++)dryline.step(.05)}",n);ev=g.evaluate
        ev("()=>{dryline.begin(0);document.querySelectorAll('.cards button')}");st(3)
        g.tap('#bPause')
        g.wait_for_timeout(100);n=g.locator('#bSide');n.scroll_into_view_if_needed();n.tap();g.wait_for_timeout(600);ok('sides swap',ev("document.getElementById('bGo').getBoundingClientRect().left<innerWidth/2||document.documentElement.classList.contains('lefty')"));g.tap('#bSide');g.wait_for_timeout(300);g.tap('#bRes');g.wait_for_timeout(300)
        t0=ev("dryline.G.t");st(20);ok(f'{w}x{h} clock waits for the first Go',ev("dryline.G.t")==t0)
        # nothing in the control strip overlaps or leaves the screen (the shifter is T-shaped, on the pad, with the gear button in its corner: tools/shifter_test.py checks those)
        ok('controls fit',ev("""()=>{const q=['pad','gate','bDrift','bGo','bCam','bVid','spd','rig','bGear','bCrew'].map(i=>document.getElementById(i)).filter(e=>e&&e.offsetParent!==null).map(e=>[e.id,e.getBoundingClientRect()]).filter(x=>x[1].width);const o=[];for(const[i,r]of q){if(r.left<0||r.right>innerWidth||r.bottom>innerHeight)o.push(i+' off')}
          for(let a=0;a<q.length;a++)for(let b=a+1;b<q.length;b++){const A=q[a][1],B=q[b][1];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1&&!['bCam'].includes(q[a][0])&&!['bCam'].includes(q[b][0])&&!(q[a][0]==='pad'&&q[b][0]==='gate')&&!(q[a][0]==='gate'&&q[b][0]==='bGear'))o.push(q[a][0]+'/'+q[b][0])}return o}""")==[],ev("""()=>{const r=i=>document.getElementById(i).getBoundingClientRect();return 'pad '+[r('pad').left,r('pad').right].map(Math.round)+' drift '+[r('bDrift').left,r('bDrift').right].map(Math.round)+' go '+Math.round(r('bGo').right)}"""))
        down(1,'#bGo');st(5);ok('go',ev("dryline.inp.go")==1);down(2,'#bPause');up(2);ok('pause with Go held',ev("dryline.G.mode")=='pause');up(1);g.tap('#bRes')
        down(1,'#bGo');down(2,'#bRadar');up(2);ok('radar with Go held',ev("dryline.G.mode")=='radar');down(2,'#bRX');up(2);ok('close radar',ev("dryline.G.mode")=='drive');up(1);ok('go released',ev("dryline.inp.go")==0)
        x,y=mid('#pad');W=ev("document.getElementById('pad').getBoundingClientRect().width");down(1,(x+W*.05,y));ok('landing near the middle is straight on',ev("dryline.inp.ana")==0);move(1,(x-W*.2,y));ok('then slides left',ev("dryline.inp.ana")<-.4,ev("dryline.inp.ana"));down(2,(x+5,y));up(2);move(1,(x-W*.22,y));ok('a second finger does not steal the pad',ev("dryline.inp.ana")<-.4);up(1);ok('pad lets go',ev("dryline.inp.ana")==0)
        g.wait_for_timeout(450);ev('dryline.G.cruise=0');x,y=mid('#bGo');down(1,(x,y));up(1);down(1,(x,y));up(1);st(10);v=ev("[dryline.G.cruise,dryline.P0.gas]");ok('double-tap Go cruises',v==[1,True],v);down(1,'#bDrift');up(1);ok('Drift ends cruise',not ev("dryline.G.cruise"))
        x,y=mid('#bCam');ev("dryline.setPark");down(1,(x,y));up(1);down(1,(x,y));up(1);ok('double tap on Camera keeps the zoom',ev("dryline.G.mode")=='cam' and abs(ev("dryline.K.zoom")-ev("+document.getElementById('zoom').value/100"))<.02,ev("dryline.K.zoom"));g.wait_for_timeout(450)
        z=ev("dryline.K.zoom");x,y=mid('.lens');down(1,(x+60,y));a=ev("dryline.K.zoom");move(1,(x+90,y));q=ev("dryline.K.zoom");up(1);ok('ring turns, no jump',a==z and q>z+.05,(z,a,q))
        ev("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}");ok('a call in the viewfinder pauses',ev("dryline.G.mode")=='pause')
        ok('no errors',not errs,errs);c.close()
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS')
import sys;sys.exit(bool(bad))
