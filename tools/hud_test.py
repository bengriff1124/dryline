#!/usr/bin/env python3
"""tools/hud_test.py [picture folder] : a big hype number, a streak and the clock share one line without touching, on every screen size;
and the card of a drone picture shows a real number."""
import sys,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PICS=sys.argv[1] if len(sys.argv)>1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start();bad=0
def ok(n,g,x=''):
    global bad;bad+=not g;print('ok   ' if g else 'FAIL ',n,'' if g else x)
SIZES=[(320,568),(360,640),(375,667),(393,852),(412,915),(820,1180),(568,320),(640,360),(667,375),(852,393),(915,412),(1180,820),(1280,720),(1920,1080)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':852,'height':393},has_touch=True).new_page();g.set_default_timeout(60000);g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]))
    g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true');g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.Crew')
    g.evaluate("()=>{const d=dryline;d.setTier(0);d.SAVE.career={v:1,cash:9000,hype:60000,earned:6000,show:9,gear:{},rigs:{},co:{n:'Test Co.'},hires:2,fav:0,last:null,tier:2};d.Career.on=true;d.begin(0);for(let i=0;i<30;i++)d.step(.05)}")
    for w,h in SIZES:
        g.set_viewport_size({'width':w,'height':h});r=[]
        for font in('','Verdana'):  # a wide font stands in for one that has not loaded
            for hy in(0,8400,43965,143965):
                for st in(0,2,12):
                    r+=[g.evaluate("""([hy,st,f])=>{const d=dryline,e=document.getElementById('side');e.style.fontFamily=f;d.G.hype=hy;d.G.streak=st;d.G.streakT=90;d.K.t+=1.1;for(let i=0;i<6;i++)d.step(.05);const R=document.createRange();R.selectNodeContents(e.firstElementChild);const a=R.getBoundingClientRect(),c=document.getElementById('clkW').getBoundingClientRect(),q=e.getBoundingClientRect(),n=document.getElementById('hyp');return[a.right<=c.left-3&&c.right<=q.right+.5&&a.width>4,hy,st,f,n.textContent,document.getElementById('hypL').textContent,Math.round(c.left-a.right)]}""",[hy,st,font])]
                    if PICS and hy==43965 and st==2 and not font:os.makedirs(PICS,exist_ok=True);g.evaluate('dryline.render()');g.screenshot(path=f'{PICS}/hud_{w}x{h}.png')
        ok(f'{w}x{h} hype, streak and clock',all(x[0] for x in r),[x for x in r if not x[0]][:4])
    r=g.evaluate("""()=>{const d=dryline,C=d.Crew,seen=[];document.getElementById('side').style.fontFamily='';for(let i=0;i<40;i++){d.begin(0);const s=d.storms[0];d.touch(s,1,300);s.tor.d=s.tor.str=1;C.shotTest('june',0,450);for(let k=0;k<20;k++)d.step(.05);const t=document.getElementById('cpT').textContent;seen.push(t);break}return seen}""")
    ok('a drone picture shows its hype','NaN' not in r[0] and 'undefined' not in r[0] and '1,080 hype' in r[0],r)
    b.close()
print('ALL GOOD' if not bad else f'{bad} FAILED');sys.exit(bool(bad))
