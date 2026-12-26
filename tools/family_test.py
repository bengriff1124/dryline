# Players, synced progress and the shared board, against a stand-in database: python3 tools/family_test.py [shots folder]
import http.server,threading,functools,os,sys,json
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
DB={};bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,'' if c else x)
MOCK='''window.dryStop=true;window.claude={use:async n=>n==='user'?{can:async()=>window.RO?false:true}:n==='db'?(()=>{const doc=p=>({get:async()=>{const v=await dbGet(p);return{exists:v!==null,data:()=>v}},set:async d=>{if(window.RO)throw{code:'invalid_argument'};await dbSet(p,d)}});
 return{doc,collection:c=>({onSnapshot(cb){let old={};const go=async()=>{const a=await dbAll(c),ch=[];for(const k in a)if(JSON.stringify(a[k])!==old[k]){ch.push({type:old[k]?'modified':'added',doc:{id:k,data:()=>a[k]}});old[k]=JSON.stringify(a[k])}cb({metadata:{fromCache:false},docChanges:()=>ch})};go();setInterval(go,400)}})}})():null};'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def dev(w,h,mock=True,extra=''):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(60000);g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.expose_function('dbGet',lambda k:DB.get(k));g.expose_function('dbSet',lambda k,v:DB.__setitem__(k,v));g.expose_function('dbAll',lambda c:{k.split('/')[1]:v for k,v in DB.items() if k.startswith(c+'/')})
        g.add_init_script((MOCK if mock else 'window.dryStop=true;')+extra);g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_timeout(900);return g
    pic=lambda g,n:OUT and (g.evaluate("dryline.render()"),g.screenshot(path=f'{OUT}/fam_{n}.png'))
    show=lambda g,d,h:g.evaluate("([d,h])=>{const D=dryline;D.begin(d);for(let i=0;i<5;i++)D.step(.05);D.G.hype=h;D.finish()}",[d,h])
    A=dev(412,915);A.evaluate("()=>{dryline.SAVE.hype=5000;dryline.Career.s.cash=777}");pic(A,'title')
    show(A,0,9000);ok('guest is offered the board',A.inner_text('#endFam').startswith('Put this score'));A.locator('#endFam').scroll_into_view_if_needed();pic(A,'end');A.tap('#endFam');A.fill('#whoN','Ben');A.tap('#whoF button');A.wait_for_timeout(800)
    ok('first player keeps old progress',A.evaluate("dryline.SAVE.career.cash")==777);ok('score posted',any(v.get('n')=='Ben' and v['best'][0]==9000 for v in DB.values()),DB);ok('board shows Ben','Ben' in A.inner_text('#whoL'))
    A.tap('#famB');A.tap('#bWho');A.fill('#whoN','<b>Cam"');A.tap('#whoF button');A.wait_for_timeout(700);ok('second player starts fresh',A.evaluate("dryline.SAVE.hype")==0);ok('names are cleaned',A.evaluate("dryline.PLAYERS.list[dryline.PLAYERS.cur].n")=='bCam')
    show(A,0,12000);A.wait_for_timeout(500);ok('rank on the end screen',A.inner_text('#endFam')=='bCam is 1st in the family',A.inner_text('#endFam'));show(A,0,300);A.wait_for_timeout(500);ok('a worse show does not lower the score',[v for v in DB.values() if v.get('n')=='bCam'][0]['best'][0]==12000)
    B=dev(915,412);pic(B,'title_wide');B.tap('#bWho');B.wait_for_timeout(300);pic(B,'who_wide');ok('other device lists both players',B.locator('#whoL button').count()==2);B.locator('#whoL button',has_text='Ben').tap();B.wait_for_timeout(900);ok('progress follows the player',B.evaluate("dryline.SAVE.career&&dryline.SAVE.career.cash")==777)
    show(B,1,15000);B.wait_for_timeout(600);A.wait_for_timeout(600);A.evaluate("dryline.Family.goBoard('title')");ok('other device sees it live','24,000' in A.inner_text('#whoL'),A.inner_text('#whoL'));pic(A,'board');B.evaluate("dryline.Family.goBoard('title')");pic(B,'board_wide')
    A.tap('#famB');A.tap('#bWho');pic(A,'who');A.locator('#whoL button',has_text='Ben').tap();A.wait_for_timeout(700);ok('switching back restores',A.evaluate("dryline.SAVE.hype")>=5000)
    C=dev(320,568,False);C.wait_for_timeout(300);C.tap('#bWho');C.fill('#whoN','Aunt Jo');C.tap('#whoF button');show(C,2,8000);code=C.evaluate("dryline.Family.code()");C.evaluate("dryline.Family.goBoard('title')");pic(C,'board_small');C.tap('#famB');pic(C,'title_small');C.reload();C.wait_for_timeout(600);ok('stays logged in',' '.join(C.inner_text('#bWho').split()).startswith('Logged in as Aunt Jo'))
    m=A.evaluate("c=>dryline.Family.useCode(c)",'Look! '+code);A.wait_for_timeout(400);ok('score code works',any(v.get('n')=='Aunt Jo' for v in DB.values()),m);ok('changed code refused','not look right' in A.evaluate("c=>dryline.Family.useCode(c)",code.replace('8000','90000')))
    D=dev(412,915,True,'window.RO=1;');D.tap('#bWho');D.fill('#whoN','Guest');D.tap('#whoF button');D.wait_for_timeout(500);n=len(DB);show(D,0,99999);D.wait_for_timeout(500);ok('a viewer cannot post but sees the board',len(DB)==n and 'Ben' in D.locator('#whoL').text_content());D.evaluate("dryline.Family.goBoard('title')");ok('and is told',"stay on this device" in D.inner_text('#famS'),D.inner_text('#famS'))
    # hostile shared data
    DB['players/pevil1234']={'n':'<img src=x onerror=alert(1)>','best':[1e99,'x',None,-5],'star':'z'};DB['saves/pevil1234']={'j':json.dumps({'hype':9,'looks':{'mudcat':{'plate':'"><img src=x>'}}})};A.wait_for_timeout(600);A.evaluate("dryline.Family.login('pevil1234')");A.wait_for_timeout(600);A.evaluate("dryline.goCrew();dryline.goGarage('crew');dryline.garageTab(5)");A.evaluate("dryline.Family.goBoard('title')");ok('hostile text stays text',A.evaluate("document.querySelectorAll('img[src=x]').length")==0)
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS')
sys.exit(bool(bad))
