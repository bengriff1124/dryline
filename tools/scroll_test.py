# Swipes up from many points on every menu screen; each must scroll. python3 tools/scroll_test.py
import http.server,threading,functools,os,json
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
OPEN={'title':'0','crew':'d.goCrew()','days':'d.goDays()','garage':"d.goGarage('crew')",'garage2':"d.goGarage('crew');d.garageTab(4)",'hub':'d.goHub()','shop':'d.goShop()','shopfield':"d.goShop();document.querySelector('#shTabs [data-t=field]').click()",'shopcrew':"d.goShop();document.querySelector('#shTabs [data-t=crew]').click()",
 'mates':"d.goHub();[...document.querySelectorAll('#hub button')].find(b=>/crew/i.test(b.textContent)&&!/rig|chaser/i.test(b.textContent)).click()",'how':"d.title();document.getElementById('bHow').click();[...document.querySelectorAll('#hBody details')].forEach(e=>e.open=true)",'versions':"d.title();document.getElementById('bHow').click();document.querySelector('#hTabs [data-t=\\'1\\']').click()",'camset':"d.begin(0);d.step(.05);d.openCam();d.step(.05);document.getElementById('bCamS').click()",'guide':"d.goHub();document.getElementById('hubGuide').click()",
 'fore':"d.goDays();d.Outlook.mark('dodge')",'fore2':"window.DRY_MAPS={norfolk:1};d.SAVE.hype=9;d.goDays();d.Outlook.mark('norfolk');d.Outlook.choose();for(let i=0;i<40;i++)d.step(.03)",'pause':"d.begin(0);d.step(.05);document.getElementById('bPause').click()",'end':"d.begin(0);for(let i=0;i<40;i++)d.step(.05);d.finish()",'quiz':"document.getElementById('bQuiz').click()"}
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h in((412,915),(320,568),(915,412)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(90000);g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.add_init_script("window.dryStop=true;try{localStorage['dryline.v1']=JSON.stringify({career:{v:1,cash:3000,hype:60000,earned:9000,show:9,gear:{cam:1},hires:3,fav:0,last:null,tier:2}})}catch(e){}")
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');cd=c.new_cdp_session(g);g.evaluate("dryline.Career.on=true")
        for n,js in OPEN.items():
            try:g.evaluate("()=>{const d=dryline;%s}"%js)
            except Exception as e:print('?',n,str(e)[:120]);continue
            g.wait_for_timeout(450)
            pts=g.evaluate('''()=>{const o=[],sc=[...document.querySelectorAll('.scr.on,.scr.on *,#camSet.on *')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+12&&e.clientHeight>40);window.SC=sc;
              for(let y=30;y<innerHeight-10;y+=innerHeight/11)for(const x of[.12,.38,.62,.88].map(q=>q*innerWidth)){let e=document.elementFromPoint(x,y),q=e;while(q&&!sc.includes(q))q=q.parentElement;const r=q&&q.getBoundingClientRect();if(q&&y>r.top+1&&y<r.bottom-1)o.push([x,y,(e.id||e.className||e.tagName)+''])}return o}''')
            fail=[];before=g.evaluate("dryline.G.mode+document.querySelector('.scr.on')?.id")
            for x,y,nm in pts:
                g.evaluate("SC.forEach(e=>e.scrollTop=0)")
                cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
                for k in range(1,7):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-k*14}]})
                cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
                if g.evaluate("Math.max(0,...SC.map(e=>e.scrollTop))")<4:fail.append(nm[:18])
            after=g.evaluate("dryline.G.mode+document.querySelector('.scr.on')?.id")
            bad+=len(fail)+(before!=after);print(f'{w}x{h} {n:10} {len(pts)-len(fail)}/{len(pts)} swipes scroll',sorted(set(fail)) or '','SWIPE PRESSED SOMETHING' if before!=after else '')
        c.close()
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS')
import sys;sys.exit(bool(bad))
