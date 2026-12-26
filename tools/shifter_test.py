# The shifter on the steering pad, with real touches: python3 tools/shifter_test.py [shots folder] [size ...]
import http.server,threading,functools,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else None;bad=0
SIZES=sys.argv[2:] or['852x393','393x852','360x780','320x568','568x320','1180x820','820x1180','1280x720']
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,'' if c else x,flush=True)
OVER="""()=>{const r=['#pad','#gate','#spd','#rig','#bGear','#bMate','#bVid','#bCam','#bDrift','#bGo','#bRadar','#nav','#dot'].map(q=>[q,document.querySelector(q).getBoundingClientRect()]).filter(x=>x[1].width),o=[];
 for(const[q,a]of r)if(a.left<0||a.top<0||a.right>innerWidth||a.bottom>innerHeight)o.push(q+' off screen');
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const[a,A]=r[i],[b,B]=r[j],x=Math.min(A.right,B.right)-Math.max(A.left,B.left),y=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(x>2&&y>2&&!(a==='#gate'&&['#bGear','#bMate'].includes(b)&&y<48)&&!(a==='#pad'&&b==='#gate'&&y<8))o.push(`${a} ${b} ${x|0}x${y|0}`)}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for z in SIZES:
        w,h=map(int,z.split('x'));desk=w==1280;c=b.new_context(viewport={'width':w,'height':h},has_touch=not desk,is_mobile=not desk,device_scale_factor=1);g=c.new_page();g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true')
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_timeout(900)
        g.evaluate("()=>{const d=dryline;d.setTier(0);d.begin(0);for(let i=0;i<4;i++)d.step(.03);d.render()}")
        run=lambda t:g.evaluate("t=>{for(let i=0;i<t*30;i++)dryline.step(1/30)}",t)
        S=lambda:g.evaluate("(()=>{const k=dryline.P0,f=Math.sin(k.yaw)*k.vx-Math.cos(k.yaw)*k.vz;return{gear:k.park?'P':k.reverse?'R':'D',v:+f.toFixed(1),knob:document.querySelector('#gate b.on').textContent,go:document.querySelector('#bGo span').textContent}})()")
        g.evaluate("document.getElementById('bMate').hidden=false");o=g.evaluate(OVER);ok(f'{z} nothing overlaps',not o,o)
        if OUT:g.screenshot(path=f'{OUT}/gate_{z}.png')
        def at(q,fy=.5,fx=.5):r=g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.left,r.top,r.width,r.height]}",q);return r[0]+r[2]*fx,r[1]+r[3]*fy
        arm=lambda v:at('#gate',*{'D':(.24,.5),'R':(.76,.15),'P':(.76,.85),'mid':(.77,.5)}[v])
        if desk:
            g.keyboard.down('s');run(3);g.keyboard.up('s')
            for want in'RPD':x,y=arm(want);g.mouse.click(x,y);run(.2);s=S();ok(f'{z} click {want}',s['gear']==want==s['knob'],s)
            g.keyboard.press('x');run(.2);ok(f'{z} X parks',S()['gear']=='P'==S()['knob'],S());g.keyboard.press('x');g.keyboard.down('ArrowDown');run(2);s=S();ok(f'{z} down arrow still backs up',s['gear']=='R'==s['knob'] and s['v']<-2,s);g.keyboard.up('ArrowDown');c.close();continue
        t=c.new_cdp_session(g);pts={}
        def send(k):t.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in pts.items()]})
        def down(i,q):pts[i]=q;send('touchStart')
        def move(i,q):pts[i]=q;send('touchMove')
        def up(i):x,y=pts.pop(i);t.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':x,'y':y,'id':i}] if pts else []}) # an end names the finger that lifted
        def tap(i,q):down(i,q);up(i)
        def flick(i,v):
            a,q=arm('mid'),arm(v);down(i,a);[move(i,(a[0]+(q[0]-a[0])*n/4,a[1]+(q[1]-a[1])*n/4)) for n in(1,2,3)];up(i)
        flick(1,'R');run(.1);s=S();ok(f'{z} R refused at speed',s['gear']=='D'==s['knob'],s)
        down(1,at('#bDrift'));run(4);s=S();ok(f'{z} Brake stops it',abs(s['v'])<.1,s);run(1);up(1);s=S();ok(f'{z} Brake never backs up',s['gear']=='D' and abs(s['v'])<.1,s)
        tap(1,arm('mid'));run(.1);ok(f'{z} a tap on the knob does nothing',S()['gear']=='D',S())
        flick(1,'R');run(.1);s=S();ok(f'{z} flick left is R',s['gear']=='R'==s['knob'] and s['go']=='Back',s)
        down(2,at('#bGo'));run(1.5);s=S();ok(f'{z} Go backs up in R',s['v']<-3,s)
        down(3,at('#bDrift'));run(1.2);s=S();up(3);ok(f'{z} Brake stops it in R',abs(s['v'])<.5 and s['gear']=='R',s);run(1);ok(f'{z} still backing after the brake',S()['v']<-2,S())
        flick(3,'P');run(.2);s=S();ok(f'{z} P refused while rolling',s['gear']=='R'==s['knob'],s)
        up(2);run(2.5);tap(1,arm('P'));run(.2);s=S();ok(f'{z} tap P parks',s['gear']=='P'==s['knob'] and s['go']=='Go',s)
        down(2,at('#bGo'));run(.6);ok(f'{z} Go does nothing in P',abs(S()['v'])<.05,S());flick(1,'D');run(1.2);s=S();ok(f'{z} flick up with Go held drives off',s['gear']=='D'==s['knob'] and s['v']>3,s)
        x,y=at('#pad',.5,.9);down(3,(x,y));run(.1);a=g.evaluate('dryline.inp.ana');tap(4,arm('D'));e=g.evaluate('dryline.inp.ana');ok(f'{z} steering is not disturbed',a==1==e,(a,e));up(3);up(2)
        # the camera hides the shifter while a finger is on it
        down(1,arm('P'));g.evaluate('dryline.openCam()');g.evaluate('dryline.step(.03)');move(1,(w*.5,h*.9));up(1);g.keyboard.press('Escape');run(.2);s=S();ok(f'{z} hidden mid-slide changes nothing',s['gear']=='D'==s['knob'],s)
        g.evaluate("document.documentElement.classList.add('lefty')");o=g.evaluate(OVER);ok(f'{z} right thumb: nothing overlaps',not o,o)
        if OUT:g.evaluate('dryline.render()');g.screenshot(path=f'{OUT}/gateL_{z}.png')
        c.close()
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS');sys.exit(bool(bad))
