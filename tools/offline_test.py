# The public site: offline start, updates, and moving progress: bash tools/site.sh && python3 tools/offline_test.py [shots folder]
import time,http.server,threading,functools,os,sys,shutil,tempfile
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else None
D=tempfile.mkdtemp()+'/s';shutil.copytree(ROOT+'/_site',D);bad=0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class H2(H): # a request that never gets an answer keeps the old version busy
    def do_GET(self):
        if self.path.startswith('/hang'):threading.Event().wait(100);return
        return super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H2,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/'
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def dev(w=412,h=915):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);c.set_default_timeout(90000);c.add_init_script('window.dryStop=true');g=c.new_page();g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]));g.goto(URL);return c,g
    c,g=dev();g.evaluate("navigator.serviceWorker.ready.then(()=>0)");g.wait_for_function("!!navigator.serviceWorker.controller")
    c.set_offline(True);g.reload();g.wait_for_function("window.dryline&&window.LandTex!==0");g.wait_for_timeout(1500)
    ok('opens offline',g.evaluate("THREE.REVISION")=='160');ok('ground pictures offline',g.evaluate("fetch('data_land.js').then(r=>r.ok)"))
    c.set_offline(False)
    # a new version
    for f,a,z in(('index.html','<title>','<title>New '),('sw.js',"VER='dryline-","VER='dryline-new")):
        s=open(D+'/'+f).read();assert a in s;open(D+'/'+f,'w').write(s.replace(a,z,1))
    g.reload();g.wait_for_function("document.title.startsWith('New ')");ok('an update shows by itself',True)
    ok('old copy removed',g.evaluate("caches.keys().then(k=>k.filter(x=>x!=='dryline-fonts').length)")==1)
    # install.js registers after the load event, and only then does coming back look for a new version
    def READY():g.wait_for_function("window.dryline&&navigator.serviceWorker.controller&&document.readyState==='complete'");g.evaluate("navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>0)");g.wait_for_timeout(1500)
    # a new version while the game is open and in use: found when the game comes back, never swapped during a chase
    def newer(n):
        for f,a,z in(('index.html','<title>','<title>'+n+' '),('sw.js',"VER='dryline-","VER='dryline-"+n)):
            s=open(D+'/'+f).read();open(D+'/'+f,'w').write(s.replace(a,z,1))
    BACK="()=>{const t=Date.now;Date.now=()=>t()+60000;document.dispatchEvent(new Event('visibilitychange'));Date.now=t}"
    READY();g.mouse.click(5,5);newer('Two');g.evaluate("dryline.begin(0)");g.evaluate(BACK)
    g.wait_for_function("!!document.getElementById('newV')");g.evaluate(BACK);g.wait_for_timeout(800);ok('no switch during a chase',not g.title().startswith('Two') and g.evaluate("dryline.G.mode")=='drive')
    g.evaluate("dryline.title()");g.wait_for_timeout(300);r=g.evaluate("(()=>{const r=document.getElementById('newV').getBoundingClientRect();return[r.left,r.right,innerWidth,r.height]})()");ok('the update button fits',r[0]>=0 and r[1]<=r[2] and r[3]>=44,r)
    if OUT:g.evaluate("dryline.render()");g.screenshot(path=OUT+'/update.png')
    g.tap('#newV');g.wait_for_function("document.title.startsWith('Two')");ok('the button updates',True)
    READY();g.mouse.click(5,5);newer('Three');g.evaluate(BACK);g.wait_for_function("!!document.getElementById('newV')");g.evaluate("document.dispatchEvent(new Event('visibilitychange'))");g.wait_for_function("document.title.startsWith('Three')");ok('or it switches when the game comes back on the title',True)
    # a new version that has to wait for the old one is offered all the same, and the button gets it in
    READY();g.mouse.click(5,5);g.evaluate("()=>{fetch('hang').catch(()=>{})}");newer('Four');g.evaluate(BACK);g.wait_for_function("navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)")
    g.wait_for_function("!!document.getElementById('newV')");ok('a waiting version is offered',not g.title().startswith('Four'));t0=time.time();g.tap('#newV');g.wait_for_function("document.title.startsWith('Four')");ok('and its button updates soon',time.time()-t0<25,time.time()-t0)
    # progress from one browser to another
    READY();g.evaluate("()=>{dryline.SAVE.hype=5000;dryline.Career.s.cash=777;dryline.Family.add('Zoë')}");g.wait_for_timeout(300);code=g.evaluate("dryline.Family.pack()");print('     code length',len(code))
    c2,h=dev(320,568);h.wait_for_function("window.dryline");h.wait_for_timeout(500);h.tap('#bWho');h.tap('#grown summary');h.fill('#mvN',code);h.tap('#mvF button');h.wait_for_timeout(300)
    ok('progress moves',h.evaluate("[dryline.SAVE.hype,dryline.SAVE.career.cash]")==[5000,777],h.inner_text('#mvX'));ok('with its player','Zoë' in h.inner_text('#whoL'))
    if OUT:h.screenshot(path=OUT+'/move.png')
    h.evaluate("dryline.SAVE.hype=9000");m=h.evaluate("c=>dryline.Family.unpack(c)",code);ok('asks before replacing','replaces' in m and h.evaluate("dryline.SAVE.hype")==9000,m)
    h.evaluate("c=>dryline.Family.unpack(c)",code);ok('second tap replaces',h.evaluate("dryline.SAVE.hype")==5000)
    ok('damaged code refused','not look right' in h.evaluate("c=>dryline.Family.unpack(c)",code[:-9]+code[-8:]))
    h.reload();h.wait_for_function("window.dryline");ok('kept after a restart',h.evaluate("dryline.SAVE.career.cash")==777)
    b.close()
print('failed:' if bad else 'all good',bad or '');sys.exit(bool(bad))
