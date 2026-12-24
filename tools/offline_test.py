# The public site: offline start, updates, and moving progress: bash tools/site.sh && python3 tools/offline_test.py [shots folder]
import http.server,threading,functools,os,sys,shutil,tempfile
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else None
D=tempfile.mkdtemp()+'/s';shutil.copytree(ROOT+'/_site',D);bad=0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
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
    # progress from one browser to another
    g.evaluate("()=>{dryline.SAVE.hype=5000;dryline.Career.s.cash=777;dryline.Family.add('Zoë')}");g.wait_for_timeout(300);code=g.evaluate("dryline.Family.pack()");print('     code length',len(code))
    c2,h=dev(320,568);h.wait_for_function("window.dryline");h.wait_for_timeout(500);h.tap('#bWho');h.fill('#mvN',code);h.tap('#mvF button');h.wait_for_timeout(300)
    ok('progress moves',h.evaluate("[dryline.SAVE.hype,dryline.SAVE.career.cash]")==[5000,777],h.inner_text('#mvX'));ok('with its player','Zoë' in h.inner_text('#whoL'))
    if OUT:h.screenshot(path=OUT+'/move.png')
    h.evaluate("dryline.SAVE.hype=9000");m=h.evaluate("c=>dryline.Family.unpack(c)",code);ok('asks before replacing','replaces' in m and h.evaluate("dryline.SAVE.hype")==9000,m)
    h.evaluate("c=>dryline.Family.unpack(c)",code);ok('second tap replaces',h.evaluate("dryline.SAVE.hype")==5000)
    ok('damaged code refused','not look right' in h.evaluate("c=>dryline.Family.unpack(c)",code[:-9]+code[-8:]))
    h.reload();h.wait_for_function("window.dryline");ok('kept after a restart',h.evaluate("dryline.SAVE.career.cash")==777)
    b.close()
print('failed:' if bad else 'all good',bad or '');sys.exit(bool(bad))
