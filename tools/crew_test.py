#!/usr/bin/env python3
"""tools/crew_test.py : the hired people. Hiring, old saves, talk, questions, trips, moods, leaving and coming back, reload.
   tools/crew_test.py shots DIR   also saves pictures of every crew screen at four sizes."""
import sys,os,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
bad=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or bad.append(n)
SIZES=((320,568),(390,844),(844,390),(1280,720))
# a chase without drawing: everything is stepped, photos are faked now and then, questions are answered by `how` (a number, 'ignore' or 'mix')
CHASE='''([day,how,trips])=>{const d=dryline,C=d.Crew,G=d.G,P=d.P0,log=[],asks=[];d.begin(day);d.inp.go=1;let last=null,cur=null,n=0,sent=0,rep=0;const seen=new Set();const show0=d.Media.PHOTO_WAIT;
 for(let i=0;i<14000&&G.mode!=='end';i++){d.step(.045);P.air=0;const t=document.getElementById('dotT').textContent,cl=document.getElementById('dot').className;
  if(cl.includes('radio')&&t!==last){last=t;if(!log.some(q=>q[1]===t))log.push([Math.round(G.t),t]);else rep++}
  const a=C.asking;if(a&&a!==cur){cur=a;asks.push([Math.round(G.t),a.who,a.text,a.options.map(o=>o[0]).join(' / ')])}
  if(a&&how!=='ignore'&&a.T-a.t>2)C.answer(how==='mix'?Math.random()*a.options.length|0:Math.min(how,a.options.length-1));
  if(trips&&i%600===270&&G.mode==='drive'){for(const f of C.active()){const k=d.storms.findIndex(s=>s&&s.st!=='die'&&!C.out.some(m=>m.k===s.k));if(k>=0&&C.send(f.id,k)){sent++;break}}}
  if(i%470===230&&G.mode==='drive'&&!a){const o={n:1+(Math.random()*5|0),pts:400,tags:[{t:'x',p:1,c:''}],line:'',still:document.createElement('canvas'),title:'x'};n++;const q=Math.random()<.5;d.Mods.run('deliver',Object.assign(o,{e:{tors:q?[1]:[1,2],bolt:q}}));d.G.hype+=o.pts}}
 return{log,asks,sent,rep,hype:G.hype,mode:G.mode,last:d.Career.s.last,mood:C.list().map(q=>[q.id,q.skill,Math.round(q.mood)])}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr=.4,save=None,fonts=False):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True);pg=c.new_page();pg.set_default_timeout(180000);pg.on('pageerror',lambda e:(bad.append('page error'),print('PAGE ERROR',str(e)[:600],(e.stack or '')[:500])))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort());pg.add_init_script('window.dryStop=true')
        if save: pg.add_init_script("if(!localStorage.getItem('dryline.v1'))localStorage.setItem('dryline.v1',%s)"%json.dumps(json.dumps(save)))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');pg.wait_for_function('window.dryline&&dryline.Crew');return pg
    mode=lambda pg:pg.evaluate('dryline.G.mode')
    click=lambda pg,s:pg.evaluate(f"document.querySelector('{s}').click()")
    if 'shots' not in sys.argv:
        pg=page(300,500);pg.evaluate('dryline.setTier(0)')
        n=pg.evaluate('Object.fromEntries(Object.entries(dryline.Crew.LINE).map(([k,v])=>[k,Object.values(v).flat().length]))');ok('at least 40 lines each',min(n.values())>=40,n)
        ok('no two lines alike',pg.evaluate("(()=>{const a=Object.values(dryline.Crew.LINE).flatMap(v=>Object.values(v).flat());return a.length===new Set(a).size})()"))
        # hiring
        r=pg.evaluate("(()=>{const d=dryline;delete d.SAVE.career;d.Career.on=true;d.Career.s.cash=9000;d.Career.s.co={n:'Test Co.'};d.goShop();const n=document.querySelectorAll('#team button').length;d.buy('h',1);const early=d.Career.s.hires;d.buy('h',0);return[n,early,d.Career.s.hires,d.Career.s.cash,d.G.mode]})()")
        ok('five in the shop, first three in order, money taken, then you meet',r==[5,0,1,8400,'meet'],r)
        click(pg,'#meetB button:nth-child(2)');t=pg.evaluate("dryline.Crew.rec('cole').tone");click(pg,'#meetB button');ok('one choice sets the tone, then back to the shop',t=='fun' and mode(pg)=='shop',t)
        pg.evaluate("for(const i of [1,2,3,4]){dryline.goShop();dryline.buy('h',i);dryline.Crew.meetSay(i%3);dryline.Crew.meetSay(0)}");ok('the whole team hired',pg.evaluate('dryline.Crew.list().length')==5 and pg.evaluate('dryline.Career.s.hires')==3)
        # chases
        said=[];asks=set();moods=None
        for k in range(int(os.environ.get('CHASES','4'))):
            r=pg.evaluate(CHASE,[k%4,'mix' if k else 0,True]);said.append(len(r['log']));asks|={a[2] for a in r['asks']}
            if k in(0,2): print('\n'.join(f'   {t//60}:{t%60:02d} {x}' for t,x in r['log'][:40]));print('   asked:');print('\n'.join(f'   {a[0]} {a[1]}: {a[2]} [{a[3]}]' for a in r['asks']));print('   ',json.dumps(r['last'])[:700])
            ok(f'chase {k+1}: ends, no line twice, they talk, ask and travel',r['mode']=='end' and r['rep']<=2 and len(r['log'])>=8 and len(r['asks'])>=3 and r['sent']>0,(len(r['log']),len(r['asks']),r['sent'],r['rep'],r['hype'],r['mood']))
        ok('radio is not flooded (lines per 5 minute chase)',max(said)<=40,said)
        # every question, every answer
        r=pg.evaluate('''()=>{const d=dryline,C=d.Crew,o=[],miss=[];const n=C.ASKLIST.length;for(const a of C.ASKLIST){let done=0;for(let i=0;i<3;i++){d.begin(2);d.inp.go=1;for(let q=0;q<20;q++)d.step(.03);const s=d.storms[0];d.touch(s,1,200);s.t=20;s.tor.d=1;s.g=1;if(d.storms[1]){d.storms[1].st='rot';d.storms[1].g=1;d.storms[1].t=0;d.storms[1].dur=90}
           s.x=d.P0.x+700;s.z=d.P0.z;s.tor.x=s.x;s.tor.z=s.z;d.P0.hp=.5;if(a.id==='pie')d.G.t=d.G.len-50;if(a.id==='post'){d.Mods.run('deliver',{n:5,pts:1,tags:[{}],e:{tors:[1]}})}
           const q=C.tryAsk(a.id);if(!q){miss.push(a.id);break}if(!q.o[i])break;const h=d.G.hype;C.ask({who:q.w,text:q.t,options:q.o,seconds:9,fallback:q.f});if(!C.asking)miss.push(a.id+' did not open');C.answer(i);for(let k=0;k<330;k++)d.step(.03);done++}
          o.push(a.id+' '+done);if(!done)miss.push(a.id)}return[n,o,miss]}''');ok('every question opens and every answer works',r[0]>=12 and not r[2],r)
        r=pg.evaluate("(()=>{const d=dryline,C=d.Crew;d.begin(0);let f=0;for(let i=0;i<20;i++)d.step(.03);C.ask({who:'June Castellano',text:'x',options:[['a',()=>f=1],['b',()=>f=2]],seconds:2,fallback:()=>f=9});for(let i=0;i<120;i++)d.step(.03);return[f,!!C.asking]})()");ok('an ignored question falls back',r==[9,False],r)
        r=pg.evaluate("(()=>{const d=dryline,C=d.Crew;d.begin(0);for(let i=0;i<20;i++)d.step(.03);let f=0;C.ask({who:'cole',text:'x',options:[['a',()=>f=1],['b',()=>f=2]]});dispatchEvent(new KeyboardEvent('keydown',{key:'2'}));return f})()");ok('number keys answer',r==2)
        r=pg.evaluate('''()=>{const d=dryline,C=d.Crew;d.begin(1);for(let i=0;i<30;i++)d.step(.03);d.openRadar();document.getElementById('bSend').click();const f=document.querySelectorAll('#sWho button').length;const b=[...document.querySelectorAll('#sTo button')].find(q=>!q.disabled);b.click();const m=d.G.mode,o=C.out.length,h=d.G.hype;for(let i=0;i<1800&&C.out.length;i++){d.step(.03);d.P0.air=0}for(let i=0;i<30;i++)d.step(.03);return[f,m,o,C.out.length,d.G.hype>h,C.pics.length]}''');ok('sent from the radar screen, came back with hype',r[:5]==[5,'drive',1,0,True],r)
        r=pg.evaluate("(()=>{const d=dryline;d.begin(0);let f=0;for(let i=0;i<3;i++)d.storms[i]=null;/* storm news goes first, so a busy sky can crowd out small talk */for(let i=0;i<700;i++)d.step(.03);d.radio('Otis Brandt','Hello from a stranger');for(let i=0;i<1500&&!f;i++){for(let k=0;k<3;k++)d.storms[k]=null;if(i%250===249)d.radio('Otis Brandt','Hello from a stranger');d.step(.03);if(document.getElementById('dotT').textContent.includes('stranger'))f=1}return f})()");ok('strangers can use the radio too',r==1)
        # team hype: a part of your own hype, on top of it, for those who came, and the end screen adds up
        r=pg.evaluate('''()=>{const d=dryline,C=d.Crew,s=d.Career.s,keep=JSON.stringify(s),was=d.SAVE.hype,o={};const run=h=>{d.begin(0);d.G.hype=h;d.G.shots=[];const h0=s.hype,A=d.SAVE.hype;d.finish();return{g:d.G.hype,t:C.team&&{own:C.team.own,sum:C.team.sum,n:C.team.L.length,add:C.team.L.reduce((a,r)=>a+r[1],0)},career:s.hype-h0,all:d.SAVE.hype-A,shown:document.getElementById('endN').textContent,hid:document.getElementById('endT').hidden,chips:document.querySelectorAll('#endT>span').length}};
           const set=(x,m)=>{for(const q of C.list()){const p=C.rec(q.id);p.x=x;p.mood=m}};set(0,70);o.fresh=run(20000);set(60,100);o.best=run(20000);o.zero=run(0);d.Career.on=false;o.single=run(20000);d.Career.on=true;Object.assign(s,JSON.parse(keep));d.SAVE.hype=was;return o}''');f,q=r['fresh'],r['best']
        ok('a new full team adds about 10%',.085<f['t']['sum']/20000<.12 and f['t']['n']==5==f['chips'],f);ok('a trained, happy one about 30%',.28<q['t']['sum']/20000<.34,q)
        ok('team hype counts for the show, the career and the board, and is shown',all(k['g']==k['t']['own']+k['t']['add']==k['career']==k['all'] and k['shown']==f"{k['g']:,}" for k in(f,q)),r)
        ok('nothing from nothing, and none in a single chase',r['zero']['g']==0 and r['zero']['hid'] and r['single']['g']==20000 and r['single']['hid'],[r['zero'],r['single']])
        # mood, leaving, coming back
        r=pg.evaluate('''()=>{const d=dryline,C=d.Crew,s=d.Career.s,o=[];C.rec('cole').mood=70;C.rec('cole').tone='care';C.rec('cole').raise=0;let warned=0,left=0;for(let i=1;i<40&&!left;i++){d.begin(0);d.G.hype=500;d.G.shots=[];d.finish();const p=C.rec('cole');if(p.warn&&!warned)warned=i;if(p.gone)left=i;o.push(Math.round(p.mood))}
           const inc=s.last.L.some(l=>l[0].startsWith('Cole')),boss=C.rec('cole').boss;d.goHub();const hub=document.getElementById('hubMates').textContent;s.cash=900;C.goMates('cole');C.doMate('back');return{o,warned,left,boss,hub,back:!C.rec('cole').gone,cash:s.cash,mood:C.rec('cole').mood}}''');ok('ignored for a long time: warns at least 3 shows ahead, leaves, can be won back',r['left']-r['warned']>=3 and r['warned']>=6 and r['back'],r)
        r=pg.evaluate("(()=>{const d=dryline,C=d.Crew,p=C.rec('nell');p.mood=30;p.ate=-1;d.Career.s.cash=500;C.goMates('nell');C.doMate('eat');C.doMate('train');C.doMate('raise');return[p.mood,p.x,d.Career.s.cash]})()");ok('supper, training and a raise work',r[0]>65 and r[2]<500,r)
        a=pg.evaluate("JSON.stringify(dryline.SAVE.career.team)");pg.evaluate("document.getElementById('matesX').click()");pg.reload();pg.wait_for_function('window.dryline&&dryline.Crew');c=pg.evaluate("JSON.stringify(dryline.SAVE.career.team)");ok('kept after a reload',len(c)>200 and json.loads(c)['m'].keys()==json.loads(a)['m'].keys())
        # a save from before this feature
        old={'hype':9000,'best':{},'crew':1,'career':{'v':1,'cash':800,'hype':22000,'earned':5200,'show':9,'gear':{'cam':1},'hires':2,'fav':0,'last':{'L':[['x',5]],'sum':5,'dp':1},'tier':2}}
        g=page(390,844,save=old);click(g,'#bCareer');r=g.evaluate("[dryline.G.mode,dryline.Crew.list().map(q=>q.id).join(),document.getElementById('hubMates').textContent]");ok('old save: the two hires are there and want to say hello',r[0]=='hub' and r[1]=='cole,june' and 'hello' in r[2],r)
        click(g,'#hubMates');click(g,'[data-a=meet]');ok('they can be met late',mode(g)=='meet');click(g,'#meetB button');click(g,'#meetB button');ok('and then you are back on their page',mode(g)=='mates')
        r=g.evaluate("(()=>{const d=dryline;delete d.SAVE.career;d.Career.on=false;d.begin(0);for(let i=0;i<9000&&d.G.mode!=='end';i++){d.step(.04);d.P0.air=0}return[d.G.mode,document.getElementById('bMate').hidden,d.Crew.said.size]})()");ok('single chase has no crew',r==['end',True,0],r)
    else:
        D=sys.argv[sys.argv.index('shots')+1];os.makedirs(D,exist_ok=True);only=sys.argv[sys.argv.index('shots')+2:]
        full={'hype':9000,'best':{},'crew':1,'tips3':1,'tips4':1,'career':{'v':1,'cash':1350,'hype':22000,'earned':5200,'show':9,'gear':{'cam':1},'hires':2,'fav':0,'last':{'L':[['Ads on 5,000 hype',250],['Cole’s show',45]],'sum':295,'dp':71},'tier':2,'team':{'v':1,'a':{},'m':{'cole':dict(x=9,mood=86,n=7,tone='care',said='Got a burrito. It got me back.',met=1,gone=0,boss='',warn=0,trips=4,ate=-1,read=2,**{'raise':0}),'june':dict(x=3,mood=18,n=4,tone='fun',said='Hey. Um. I feel kind of extra lately. Not the fun kind.',met=1,gone=0,boss='',warn=2,trips=1,ate=-1,read=1,**{'raise':0}),'wendell':dict(x=20,mood=64,n=5,tone='fun',said='Dot, you still owe me for the chili bet. It did hail.',met=1,gone=0,boss='',warn=0,trips=1,ate=-1,read=2,**{'raise':0})}}}}
        DRIVE="(()=>{const d=dryline,C=d.Crew;d.G.crew=0;d.begin(1);d.inp.go=1;const s=d.storms[0],P=d.P0,an=P.yaw-.3;s.x=P.x+Math.sin(an)*620;s.z=P.z-Math.cos(an)*620;d.touch(s,1,200);s.t=20;s.g=1;s.tor.d=1;s.tor.down=true;s.tor.x=s.x;s.tor.z=s.z;for(let i=0;i<45;i++)d.step(.03);d.U.uFl.value.w=0})()"
        RAD="dryline.radio('sisters','Tess: Hi Dot! Love the glasses! | Bev: Radio, Tess. Say over. | Tess: Over!',{urgent:1});dryline.step(.03);"
        SC={'hub':"dryline.goHub()",'shop':"dryline.goShop();document.getElementById('shop').scrollTop=9999",'meet':"dryline.Crew.goMeet({...dryline.Crew.LINE&&dryline.Crew.folk('june')},'hub')",'meet2':"dryline.Crew.goMeet(dryline.Crew.folk('sisters'),'hub')",
          'mates':"dryline.Crew.goMates('cole')",'mates2':"dryline.Crew.goMates('nell')",'mates3':"dryline.Crew.goMates('june')",
          'radio':DRIVE+";"+RAD,'ask':DRIVE+";"+RAD+"{const q=dryline.Crew.tryAsk('burrito','cole');dryline.Crew.ask({who:q.w,text:q.t,options:q.o,seconds:12,fallback:2});dryline.step(.5)}",
          'pic':DRIVE+";dryline.Crew.live=true;dryline.Crew.demo('wendell',0);dryline.step(.03);dryline.step(.03);dryline.step(.03)",'send':DRIVE+";dryline.openRadar();dryline.step(.2);document.getElementById('bSend').click()",'radar':DRIVE+";dryline.Crew.send('cole',1);for(let i=0;i<150;i++)dryline.step(.03);dryline.openRadar();dryline.step(.2)"}
        g=page(640,400,1,save=full);g.evaluate("dryline.setTier(0)");keep=g.evaluate('JSON.stringify(dryline.SAVE)')
        for w,h in SIZES:
            for k,js in SC.items():
                if only and k not in only and f'{w}' not in only: continue
                if only and any(o.isdigit() for o in only) and str(w) not in only: continue
                if only and not all(o.isdigit() for o in only) and k not in only: continue
                g.set_viewport_size({'width':w,'height':h});g.evaluate("k=>{Object.assign(dryline.SAVE,JSON.parse(k));dryline.Career.on=true;dryline.Crew.live=false;dryline.G.on=false}",keep);g.evaluate(js+";0");k in('hub','shop','meet','meet2','mates','mates2','mates3') or g.evaluate("dryline.render()");g.wait_for_timeout(350);
                for q in range(6):
                    try: g.screenshot(path=f'{D}/{k}_{w}.png',timeout=90000);break
                    except Exception: print('  slow machine, trying again')
               
                over=g.evaluate("""()=>{const W=innerWidth,H=innerHeight,o=[];const q=[...document.querySelectorAll('button,#crewAsk,#crewPic,#dot')].filter(e=>e.offsetParent&&e.getClientRects().length&&!e.closest('#hud.away'));for(const e of q){const r=e.getBoundingClientRect(),sc=e.closest('.scr');if(r.width&&(r.left<-1||r.right>W+1||(!sc||getComputedStyle(sc).overflowY!=='auto')&&(r.top<-9||r.bottom>H+1)))o.push((e.id||e.textContent.slice(0,20))+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}
                 const hud=document.getElementById('hud');if(hud.classList.contains('on')&&!hud.classList.contains('away')){const A=[...document.querySelectorAll('#crewAsk.on,#crewPic.on,#bMate')],B=[...document.querySelectorAll('#bRadar,#nav,#side,#dot,#bPause,#bCam,#bVid,#bGo,#bDrift,#pad,#gate,#spd,#rig')];for(const a of A)for(const b of B){const p=a.getBoundingClientRect(),r=b.getBoundingClientRect();if(p.width&&r.width&&p.left<r.right-2&&p.right>r.left+2&&p.top<r.bottom-2&&p.bottom>r.top+2)o.push((a.id)+' over '+b.id)}}return o}""")
                ok(f'{k} {w}x{h} fits',not over,over)
    b.close()
print('all good' if not bad else 'PROBLEMS: '+', '.join(bad));sys.exit(bool(bad))
