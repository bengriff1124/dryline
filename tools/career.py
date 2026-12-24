#!/usr/bin/env python3
"""tools/career.py : simulates careers for three skill levels, then walks the real career screens. Reports errors."""
import re,sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
SIM='''([base,moments])=>{const d=dryline,C=d.Career;delete d.SAVE.career;C.on=true;const s=C.s,out=[];const keys=['touch','drop','torbolt','rope','close','bow','two'];
 for(let n=1;n<=60;n++){d.fitGear&&d.fitGear();const c=s.gear.cam|0,g=s.gear.gim|0,m=s.gear.card|0,e=s.gear.eng|0;d.G.hype=Math.round(base*(1+[0,.1,.2,.35][c])*(1+[0,.04,.08,.13][g])*(1+.05*m)*(1+.02*e));d.G.tows=base<3000?1:0;d.G.shots=[];C.sold={};d.Media.count={};
  for(let k=0;k<moments;k++){const q=keys[(n+k)%keys.length];C.sold[q]=q;d.Media.count[q]=1}C.sponsor=null;d.Crew.simulate(3);d.paycheck();const pay=s.last.sum;
  for(let guard=0;guard<30;guard++){let best=null;d.GEAR.forEach((q,i)=>{const l=s.gear[q.id]|0;if(l<3){const c=d.priceOf(q,l);if(!best||c<best.c)best={c,i,t:'g'}}});d.Crew.open().forEach(([i,c])=>{if(!best||c<best.c*(best.t==='h'?1:1.5))best={c,i,t:'h'}});if(!best||best.c>s.cash)break;d.buy(best.t,best.i);if(best.t==='h'){d.Crew.meetSay(n%3);d.Crew.meetSay(0)}}
  if(n<=4||n%4===0||s.last.won)out.push(`show ${n}: hype ${d.G.hype}, paid $${pay}, star power ${d.power()}, place ${d.place5()}, tier ${s.tier}, gear ${Object.values(s.gear).reduce((a,b)=>a+b,0)}/24, team ${d.Crew.list().length}`);if(s.fav){out.push('DOT\\'S FAVORITE after show '+n);break}}
 delete d.SAVE.career;C.on=false;return out}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:500]))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.add_init_script('window.dryStop=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');return pg
    pg=page(300,500,.4);pg.evaluate('dryline.setTier(0)')
    for n,a in (('weak',[1800,1]),('average',[5000,2]),('strong',[11000,4])): print('--',n);print('\n'.join(pg.evaluate(SIM,a)))
    pg=page(412,820,1.5);T=lambda s:pg.evaluate(f"document.querySelector('{s}').click()");m=lambda:pg.evaluate('dryline.G.mode');R=lambda:pg.evaluate('dryline.step(.016);dryline.render()')
    os.makedirs(ROOT+'/shots',exist_ok=True)
    R();pg.screenshot(path=ROOT+'/shots/c0.png');T('#bCareer');print('first start ->',m());T('#bPick');print('pick ->',m());R();pg.screenshot(path=ROOT+'/shots/c1.png')
    T('#hubGo');print('open days',pg.evaluate("[...document.querySelectorAll('#dayList button')].map(b=>!b.disabled)"));T('#dayList button');print('day ->',m(),pg.evaluate('dryline.Career.sponsor[0]'))
    print('views:',pg.evaluate('''()=>{const d=dryline,P=d.P0,s=d.storms[0],o={};const look=(st,f)=>{d.Media.reset();s.x=P.x+500;s.z=P.z-160;s.g=1;d.touch(s,1,200);s.t=st;f&&f(s);s.tor.x=s.x;s.tor.z=s.z;d.openCam();for(let i=0;i<6;i++)d.step(.03);const e=d.readFrame(d.K.fr);d.G.mode='cam';document.getElementById('bCamX').click();d.G.mode='drive';return e.items.map(i=>i.key+' '+i.p)};
      o.falling=look(3.5);o.down=look(8);return o}'''))
    print('sponsored show:',pg.evaluate('''()=>{const d=dryline;d.G.mode='drive';d.G.hype=6200;d.Career.sold={torbolt:'tornado and lightning'};d.Media.count={'mark:barn':1,torbolt:1};d.finish();return JSON.stringify(d.Career.s.last)}'''));R();pg.screenshot(path=ROOT+'/shots/c2.png')
    T('#bAgain');print('after pay ->',m());R();pg.screenshot(path=ROOT+'/shots/c3.png');T('#hubShop');pg.evaluate('dryline.Career.s.cash=1500;dryline.goShop()');T('#gear button');T('#team button');print('meeting ->',m());T('#meetB button');T('#meetB button');print('bought',pg.evaluate('JSON.stringify([dryline.Career.s.gear,dryline.Career.s.hires,dryline.Career.s.cash])'));R();pg.screenshot(path=ROOT+'/shots/c4.png')
    T('#shopX');T('#hubX');print('title ->',m(),pg.evaluate("document.getElementById('bCareer').textContent"));pg.reload();print('kept after reload',pg.evaluate("[document.getElementById('bCareer').textContent,dryline.SAVE.career.cash]"));T('#bStart');print('single chase gear off',pg.evaluate('dryline.Career.on'))
    b.close()
