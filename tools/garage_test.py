import http.server,threading,functools,json,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
    g.add_init_script("window.dryStop=true");g.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    print(g.evaluate('''()=>{const d=dryline,o=[];for(let day=0;day<4;day++)for(let n=0;n<4;n++){d.begin(day);const P=d.P0;o.push(day+' head '+Math.round(P.yaw*57)+' | '+d.storms.filter(Boolean).map(s=>`${s.st} ${Math.round(Math.hypot(s.x-P.x,s.z-P.z))}m at ${Math.round(((Math.atan2(s.x-P.x,-(s.z-P.z))-P.yaw)*57.3+540)%360-180)}deg v${s.v.toFixed(0)} x${s.left}`).join('; '))}return o.join('\\n')}'''))
    # aim must not change zoom
    print(g.evaluate('''()=>{const d=dryline,K=d.K,cv=document.getElementById('cam'),z=document.getElementById('zoom');d.begin(0);d.openCam();const r=[];const t=(n,f)=>{const a=[K.zoom,K.ox];f();r.push(n+' zoom '+(K.zoom-a[0]).toFixed(3)+' aim '+(K.ox-a[1]).toFixed(3))};
     cv.setPointerCapture=()=>{};const pe=(ty,id,x,y)=>cv.dispatchEvent(new PointerEvent(ty,{pointerId:id,clientX:x,clientY:y,bubbles:true}));
     t('drag',()=>{pe('pointerdown',1,300,200);for(let i=0;i<20;i++)pe('pointermove',1,300+i*5,200);pe('pointerup',1,400,200)});
     t('two fingers sliding',()=>{pe('pointerdown',1,300,200);pe('pointerdown',2,420,210);for(let i=0;i<20;i++){pe('pointermove',1,300+i*5,200);pe('pointermove',2,420+i*5+(i%3)*4,210)}pe('pointerup',1,0,0);pe('pointerup',2,0,0)});
     t('pinch',()=>{pe('pointerdown',1,300,200);pe('pointerdown',2,400,200);for(let i=0;i<20;i++){pe('pointermove',1,300-i*4,200);pe('pointermove',2,400+i*4,200)}pe('pointerup',1,0,0);pe('pointerup',2,0,0)});
     t('trackpad swipe',()=>{for(let i=0;i<10;i++)cv.dispatchEvent(new WheelEvent('wheel',{deltaX:12,deltaY:3,cancelable:true}))});
     return r.join('\\n')}'''))
    g.evaluate("document.getElementById('zoom').focus()");a=g.evaluate("[dryline.K.zoom,dryline.K.ox]")
    for _ in range(6): g.keyboard.press('ArrowRight')
    print('arrows with lens ring focused',a,g.evaluate("[dryline.K.zoom,dryline.K.ox]"))
    g.keyboard.press('Escape')
    # garage taps, persistence, both sizes
    for w,h in((844,390),(320,568),(390,844)):
        g.set_viewport_size({'width':w,'height':h});g.evaluate("dryline.goCrew()");g.click('#bRig')
        bad=g.evaluate('''()=>{const W=innerWidth,H=innerHeight;return[...document.querySelectorAll('#garage .top button,#gActs button,#gName')].map(e=>[e.id,e.getBoundingClientRect()]).filter(([i,r])=>r.left<0||r.right>W+1||r.bottom>H+1||r.top<0).map(x=>x[0])}''')
        for t in range(6):
            g.click(f'#gTabs button[data-t="{t}"]')
            for i in range(g.locator('#gRows .gr').count()):
                q=g.locator('#gRows .gr').nth(i).locator('button')
                if q.count()>1:q.nth(1).click()
        g.fill('#gPlate','ben-42!');g.evaluate('dryline.step(.05)');g.click('#gRand');g.click('#gNext');g.evaluate('dryline.step(.05)');g.click('#gDone')
        print(w,h,'outside',bad,g.evaluate("dryline.G.mode"))
    g.reload();print('kept',g.evaluate("JSON.stringify(dryline.SAVE.looks||JSON.parse(localStorage['dryline.v1']).looks)")[:400])
    b.close()
