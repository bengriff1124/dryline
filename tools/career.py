#!/usr/bin/env python3
"""tools/career.py : simulates careers for three skill levels, then walks the real career screens. Reports errors."""
import re,sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
# what each piece of field gear adds in one show, [hype, dollars], for an average player, after the time it costs elsewhere
FIELD={'sparrow':[500,45],'pods':[350,95],'balloon':[120,60],'hail':[250,10],'trig':[180,40],'survey':[120,30],'dand':[350,75],'owl':[300,0],'hen':[450,85]}
SIM='''([base,moments,skill,use])=>{const d=dryline,C=d.Career,FB=@FIELD@;delete d.SAVE.career;delete d.SAVE.field;C.on=true;const s=C.s,out=[],F=d.Field;let extra=0;const keys=['touch','drop','torbolt','rope','close','bow','two'];
 for(let n=1;n<=60;n++){d.fitGear&&d.fitGear();const c=s.gear.cam|0,g=s.gear.gim|0,m=s.gear.card|0,e=s.gear.eng|0;d.G.hype=Math.round(base*(1+[0,.1,.2,.35,.45,.55][c])*(1+[0,.04,.08,.13,.16,.2][g])*(1+.05*m)*(1+.02*e)*(1+.012*((s.gear.mic|0)+(s.gear.prd|0)+(s.gear.sat|0)+(s.gear.now|0))))+Math.round(110*skill*(s.gear.dash|0));F.F.sales={};extra=0;if(use)for(const k in FB)if(F.data().own[k]||k==='dand'&&F.data().dand>0){if(k==='sparrow'&&F.data().own.hen)continue;d.G.hype+=Math.round(FB[k][0]*skill);F.F.sales[k]=Math.round(FB[k][1]*skill);extra+=F.F.sales[k];if(k==='dand')F.data().dand--}d.G.tows=base<3000?1:0;d.G.shots=[];C.sold={};d.Media.count={};
  for(let k=0;k<moments;k++){const q=keys[(n+k)%keys.length];C.sold[q]=q;d.Media.count[q]=1}C.sponsor=null;d.Crew.simulate(3);d.paycheck();const pay=s.last.sum;
  for(let guard=0;guard<30;guard++){let best=null;d.GEAR.forEach((q,i)=>{const l=s.gear[q.id]|0;if(l<d.maxOf(q)&&d.power()>=d.opensAt(q,l)){const c=d.priceOf(q,l);if(!best||c<best.c)best={c,i,t:'g'}}});d.Crew.open().forEach(([i,c])=>{if(!best||c<best.c*(best.t==='h'?1:1.5))best={c,i,t:'h'}});if(use)for(const o of F.ITEMS){if(o.pack?F.data().dand>0:F.data().own[o.id])continue;if(d.power()>=o.p&&(!best||o.c<best.c*1.4)){best={c:o.c,i:o.id,t:'f'}}}if(!best||best.c>s.cash)break;best.t==='f'?F.buyIt(best.i):d.buy(best.t,best.i);if(best.t==='h'){d.Crew.meetSay(n%3);d.Crew.meetSay(0)}}
  if(n<=4||n%4===0||s.last.won)out.push(`show ${n}: hype ${d.G.hype}, paid $${pay}, star power ${d.power()}, place ${d.place5()}, tier ${s.tier}, gear ${Object.values(s.gear).reduce((a,b)=>a+b,0)}/${d.GEAR.reduce((a,q)=>a+d.maxOf(q),0)}, team ${d.Crew.list().length}${use?`, field gear ${Object.keys(F.data().own).length}/8 paying $${extra}`:''}`);if(s.fav){out.push('DOT\\'S FAVORITE after show '+n);break}}
 delete d.SAVE.career;delete d.SAVE.field;C.on=false;return out}'''.replace('@FIELD@',str(FIELD))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:500]))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.add_init_script('window.dryStop=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');return pg
    pg=page(300,500,.4);pg.evaluate('dryline.setTier(0)')
    pg.wait_for_function('window.dryline&&dryline.Field',polling=200,timeout=120000)
    for n,a in (('weak',[1800,1,.45]),('average',[5000,2,1]),('strong',[11000,4,1.6])):
        q=[pg.evaluate(SIM,a+[u]) for u in(0,1)];k=[int(re.search(r'after show (\d+)',l[-1]).group(1)) if 'after show' in l[-1] else 99 for l in q];print('--',n);print('\n'.join(q[1]));print(f'career length: {k[0]} shows without field gear, {k[1]} with it ({(k[1]/k[0]-1)*100:+.0f}%)')
    pg=page(412,820,1.5);T=lambda s:pg.evaluate(f"document.querySelector('{s}').click()");m=lambda:pg.evaluate('dryline.G.mode');R=lambda:pg.evaluate('dryline.step(.016);dryline.render()')
    os.makedirs(ROOT+'/shots',exist_ok=True)
    R();pg.screenshot(path=ROOT+'/shots/c0.png');T('#bCareer');T('[data-drive="0"]');print('first start ->',m());T('#bPick');print('pick ->',m());R();pg.screenshot(path=ROOT+'/shots/c1.png')
    T('#hubGo');print('open days',pg.evaluate("[...document.querySelectorAll('#dayList button')].map(b=>!b.disabled)"));T('#dayList button');print('day ->',m(),pg.evaluate('dryline.Career.sponsor[0]'))
    print('views:',pg.evaluate('''()=>{const d=dryline,P=d.P0,s=d.storms[0],o={};const look=(st,f)=>{d.Media.reset();s.x=P.x+500;s.z=P.z-160;s.g=1;d.touch(s,1,200);s.t=st;f&&f(s);s.tor.x=s.x;s.tor.z=s.z;d.openCam();for(let i=0;i<6;i++)d.step(.03);const e=d.readFrame(d.K.fr);d.G.mode='cam';document.getElementById('bCamX').click();d.G.mode='drive';return e.items.map(i=>i.key+' '+i.p)};
      o.falling=look(3.5);o.down=look(8);return o}'''))
    print('sponsored show:',pg.evaluate('''()=>{const d=dryline;d.G.mode='drive';d.G.hype=6200;d.Career.sold={torbolt:'tornado and lightning'};d.Media.count={'mark:barn':1,torbolt:1};d.finish();return JSON.stringify(d.Career.s.last)}'''));R();pg.screenshot(path=ROOT+'/shots/c2.png')
    T('#bAgain');print('after pay ->',m());R();pg.screenshot(path=ROOT+'/shots/c3.png');T('#hubShop');pg.evaluate('dryline.Career.s.cash=1500;dryline.goShop()');T('#gear button');T('#team button');print('meeting ->',m());T('#meetB button');T('#meetB button');print('bought',pg.evaluate('JSON.stringify([dryline.Career.s.gear,dryline.Career.s.hires,dryline.Career.s.cash])'));R();pg.screenshot(path=ROOT+'/shots/c4.png')
    T('#shopX');T('#hubX');print('title ->',m(),pg.evaluate("document.getElementById('bCareer').textContent"));pg.reload();print('kept after reload',pg.evaluate("[document.getElementById('bCareer').textContent,dryline.SAVE.career.cash]"));T('#bStart');print('single chase gear off',pg.evaluate('dryline.Career.on'))
    b.close()
