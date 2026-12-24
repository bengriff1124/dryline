# The real start-up, unstepped: normal, 3D that throws, 3D that stays black. python3 tools/boot_test.py
import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
ST='''()=>({boot:document.documentElement.classList.contains('boot'),start:document.getElementById('bStart').textContent,career:document.getElementById('bCareer').offsetParent!==null,safe:dryline.Boot.safe,n:dryline.Boot.n,err:dryline.Boot.err,stop:document.getElementById('noPic')?.children[0].textContent})'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,js in(('normal',''),('throws',"dryline.Post.render=()=>{throw new Error('made to fail')}"),('black',"{const P=dryline.Post,o=P.render;P.render=function(){}}")):
        g=b.new_context(viewport={'width':320,'height':320},has_touch=True,is_mobile=True).new_page();g.set_default_timeout(90000)
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.add_init_script("{let v;Object.defineProperty(window,'dryline',{get:()=>v,set(x){v=x;%s}})}"%js.replace('dryline','v'))
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');a=g.evaluate(ST);g.wait_for_timeout(20000);print(n,'| at once:',a['boot'],a['start'],a['career'],'| later:',g.evaluate(ST))
        if n=='normal':g.tap('#bStart');g.wait_for_timeout(1500);print('  full screen after the first tap:',g.evaluate('!!document.fullscreenElement'))
    b.close()
