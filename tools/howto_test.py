#!/usr/bin/env python3
"""tools/howto_test.py [picture folder] : the How to play page and the list of versions.
Also checks that a change to the game comes with a new version (compared with origin/main, when git knows it).
Build first (tools/build.sh). Exits with 1 if anything fails."""
import sys,os,re,subprocess,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PICS=sys.argv[1] if len(sys.argv)>1 else None;bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
def ok(n,g,i=''):
    print(('ok    ' if g else 'FAIL  ')+n,i)
    if not g: bad.append(n)
git=lambda *a:subprocess.run(['git','-C',ROOT,*a],capture_output=True,text=True)
# ----- a change needs a new version on top -----
VER=lambda s:[tuple(map(int,v.split('.'))) for v in re.findall(r"^ ?\['(\d+\.\d+)',",s,re.M)]
new=VER(open(ROOT+'/src/48_howto.js').read());ok('versions run from new to old',new==sorted(set(new),reverse=True) and new[-1]==(1,0),new[:3])
if git('rev-parse','origin/main').returncode==0:
    d=git('diff','--name-only','origin/main','--','src','data').stdout.split()+git('ls-files','-o','--exclude-standard','src','data').stdout.split();old=VER(git('show','origin/main:src/48_howto.js').stdout)
    ok('a changed game has a new version',not d or not old or new[0]>old[0],f'{len(d)} files changed, live {old[:1]}, here {new[0]}')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
FIT="""()=>{const o=[],W=innerWidth,H=innerHeight,B=document.getElementById('hBody');if(B.scrollWidth>B.clientWidth+1)o.push('too wide');for(const e of B.querySelectorAll('p,li,dt,dd,h3,h4,summary,b,kbd')){const r=e.getBoundingClientRect();if(r.width&&(r.left<0||r.right>W+1))o.push('off the side: '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.clientWidth)o.push('cut: '+e.textContent.slice(0,30))}if(/undefined|NaN|null|\\[object/.test(B.textContent))o.push('broken words');for(const e of B.querySelectorAll('kbd')){const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();if(a.width&&(a.top<b.top-8||a.bottom>b.bottom+8))o.push('loose key '+e.textContent)}if(B.querySelector('.hi:empty'))o.push('empty picture');return o}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h in((393,852),(852,393),(320,568),(568,320),(820,1180),(1280,720)):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=True).new_page();g.set_default_timeout(20000);g.on('pageerror',lambda e:(bad.append('page error'),print('PAGE ERROR',str(e)[:400])))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true');g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.G');E=g.evaluate;n=f'{w}x{h} '
        E("dryline.setTier(0);dryline.title();dryline.step(.02);dryline.render()")
        def pic(t):
            if PICS: os.makedirs(PICS,exist_ok=True);g.screenshot(path=f'{PICS}/{w}_{t}.png')
        pic('title');r=E("()=>{const q=[...document.querySelectorAll('#title footer button')].filter(e=>e.offsetWidth).map(e=>[e.id,e.getBoundingClientRect(),e.scrollWidth>e.clientWidth+1]),o=[];q.forEach(([i,a,c],k)=>{if(c)o.push('cut '+i);if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)o.push('off '+i);for(const[j,d]of q.slice(k+1))if(a.left<d.right-1&&d.left<a.right-1&&a.top<d.bottom-1&&d.top<a.bottom-1)o.push(i+' on '+j)});return o}");ok(n+'the title has room for the button',not r,r)
        g.locator('#bHow').tap();ok(n+'a new player lands on the game, not the versions',E("document.querySelectorAll('#hBody details').length")>=12);pic('how')
        for s in g.locator('#hBody details:not([open]) summary').element_handles(): s.tap()
        r=E(FIT);ok(n+'every part opens and fits',E("[...document.querySelectorAll('#hBody details')].every(d=>d.open)") and not r,r)
        if PICS: E("document.querySelectorAll('#hBody details')[1].open=true;document.getElementById('hBody').scrollTop=document.querySelectorAll('#hBody details')[1].offsetTop-document.getElementById('hBody').offsetTop");pic('drive');E("document.querySelectorAll('#hBody details')[7].open=true;document.getElementById('hBody').scrollTop=document.querySelectorAll('#hBody details')[7].offsetTop-document.getElementById('hBody').offsetTop");pic('people')
        g.locator('#hTabs [data-t="1"]').tap();r=E(FIT);ok(n+'the versions fit',E("document.querySelectorAll('.hv').length")==len(new) and not r,r);pic('versions')
        g.locator('#hBack').tap();ok(n+'back to the title',E("document.getElementById('title').classList.contains('on')"))
        if w==393:
            ok('names every rig, part and piece of gear',E("()=>{document.getElementById('bHow').click();const t=document.getElementById('hBody').textContent;const m=[...dryline.GEAR,...dryline.Field.ITEMS].filter(g=>!t.includes(g.n)).map(g=>g.n);document.getElementById('hBack').click();return m}")==[])
            E("dryline.SAVE.hype=900;dryline.SAVE.seenV='1.0';dryline.Howto.label()");ok('an old player is told about a new version','New in version' in g.locator('#bHow').inner_text());pic('new');g.locator('#bHow').tap();ok('and sees what is new first',E("document.querySelector('#hTabs [aria-selected=true]').dataset.t")=='1');g.keyboard.press('Escape');ok('once',E("document.getElementById('title').classList.contains('on')") and 'New in' not in g.locator('#bHow').inner_text())
            E("dryline.begin(0);dryline.step(.02);document.getElementById('bPause').click();document.getElementById('bHowP').click()");a=E("[dryline.G.mode,document.getElementById('how').classList.contains('on')]");g.keyboard.press('Escape');ok('from the pause menu and back',a==['pause',True] and E("dryline.G.mode==='pause'&&document.getElementById('pause').classList.contains('on')"),a);pic('pause')
            E("dryline.G.on=false;dryline.Career.on=true;dryline.goHub()");pic('hub');E("document.getElementById('hubHow').click()");a=E("document.getElementById('how').classList.contains('on')");g.locator('#hBack').tap();ok('from the career page and back',a and E("document.getElementById('hub').classList.contains('on')"))
        g.context.close()
    b.close()
print('ALL GOOD' if not bad else f'{len(bad)} PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
