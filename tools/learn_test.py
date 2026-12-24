#!/usr/bin/env python3
"""tools/learn_test.py [logic|screens] : checks the weather lessons.
  logic    entries, sources, labels against the camera, guide unlocks, forecast maps, forecast effect on 200 stepped chases, old and broken saves
  screens  every new screen at four sizes by real taps: nothing outside the page, nothing under 44 px that you must press
Logic never draws, so it is quick. Run tools/build.sh first."""
import sys,os,threading,http.server,functools,json,re,shutil,tempfile
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));what=sys.argv[1:] or['logic','screens'];bad=[]
DIST=tempfile.mkdtemp()+'/dist';shutil.copytree(ROOT+'/dist',DIST) # a copy, so that a rebuild during the run does no harm
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=DIST));threading.Thread(target=srv.serve_forever,daemon=True).start()
def check(name,ok,info=''):
    sys.stdout.flush()
    print(('ok    ' if ok else 'FAIL  ')+name+(' : '+str(info) if info!='' else ''))
    if not ok: bad.append(name)
SEED="window.dryStop=true;{let a=11;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"
SET='''window.POS=(day,ang,dist,typ,o={})=>{const d=dryline,P=d.P0;d.begin(day);const s=d.storms[0];for(const q of d.storms)if(q&&q!==s){q.x=P.x+9000;q.z=P.z;q.g=.05;q.st='build';q.dur=1e9}
 s.x=P.x-Math.sin(ang)*dist;s.z=P.z+Math.cos(ang)*dist;s.g=1;s.v=0;if(typ!=null){d.touch(s,typ,200);s.t=o.t??30;s.tor.d=o.d??1;s.tor.down=s.tor.d>=1;s.tor.x=s.x-20;s.tor.z=s.z+10;s.tor.str=o.str??1}else{s.st='rot';s.t=0;s.dur=1e9}
 P.yaw=Math.atan2(s.x-P.x,-(s.z-P.z));P.vx=P.vz=0;d.inp.go=0;P.park=1;for(let i=0;i<3;i++)d.step(.03);d.U.uFl.value.w=0;return s};
window.AIM=(z)=>{const d=dryline;d.Media.photo=0;d.openCam();for(let i=0;i<25;i++)d.step(.03);if(z!=null)d.K.zoom=z;d.step(.01);d.U.uFl.value.w=0}'''
def logic(b):
    c=b.new_context(viewport={'width':300,'height':500},device_scale_factor=.4,has_touch=True);c.set_default_timeout(240000)
    def page(store=None):
        g=c.new_page();g.on('pageerror',lambda e:check('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.add_init_script(SEED+(('try{if(!sessionStorage.q){sessionStorage.q=1;%s}}catch(e){}'%store) if store else ''));g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.Learn&&dryline.Forecast');g.evaluate('dryline.setTier(0)');g.evaluate(SET);return g
    g=page('localStorage.clear()')
    # --- words and sources ---
    E=g.evaluate('''()=>dryline.LEARN_DATA.E.map(e=>({k:e.k,n:e.n,g:e.g,open:!!e.open,hint:e.hint||'',t:e.t||[],how:e.how,spot:e.spot,real:e.real,deep:e.deep,svg:e.a()}))''')
    check('at least 24 entries, in 6 groups',len(E)>=24 and len({e['g'] for e in E})==6,len(E));check('every entry is complete',all(e['how'] and e['spot'] and e['real'] and e['deep'] and (e['open'] or e['hint'] and e['t']) for e in E))
    src=open(ROOT+'/data/WEATHER_SOURCES.md').read();miss=[e['k'] for e in E if f"`{e['k']}`" not in src];check('every entry has a source line',not miss,miss)
    check('every drawing is its own SVG',all(e['svg'].startswith('<svg') and 'NaN' not in e['svg'] and 'undefined' not in e['svg'] for e in E) and len({re.sub(r'lg\d+','',e['svg']) for e in E})==len(E))
    emo=re.compile('[\U0001F300-\U0001FAFF]');check('no emoji',not any(emo.search(json.dumps(e,ensure_ascii=False)) for e in E))
    Q=g.evaluate('dryline.LEARN_DATA.Q');check('questions belong to entries',all(q['k'] in {e['k'] for e in E} and len(q['a'])==3 and q['w'] for q in Q),len(Q))
    # --- labels against the camera: each must sit on its own part, by direct projection of the storm's true position ---
    r=g.evaluate('''()=>{const d=dryline,o={n:0,wrong:[],keys:{}};for(let i=0;i<160;i++){const typ=i%3?i%5:null,s=POS(i%4,Math.random()*6.28,320+Math.random()*1900,typ,{t:[30,9,192][i%3],d:i%7===0?.6:1});AIM(Math.random()*.35);const L=d.Learn.inFrame(),f=d.K.fr,pr=(x,y,z)=>{const v=new d.T.Vector3(x,y,z).project(d.cam);return v.z>1?null:[((v.x+1)/2*innerWidth-f.cx)/(f.w/2),((1-v.y)/2*innerHeight-f.cy)/(f.h/2)]};
      for(const l of L){o.n++;o.keys[l.k]=(o.keys[l.k]||0)+1;if(Math.abs(l.x)>1||Math.abs(l.y)>1)o.wrong.push(l.k+' outside');const t=s.tor,near=(p,m,h)=>p&&Math.abs(p[0]-l.x)<m&&Math.abs(p[1]-l.y)<h,D=Math.hypot(s.x-d.P0.x,s.z-d.P0.z),w=520/D*(f.h/f.w)*2.2/Math.tan(d.cam.fov/114.6);
        if(['cone','stove','trunk','wedge','thin','ropeout','funnel'].includes(l.k)){if(!t)o.wrong.push(l.k+' without a tornado');else if(l.k==='funnel'!==(t.d<1))o.wrong.push('funnel or tornado mixed up');else if(l.k!=='funnel'&&l.k!=='ropeout'&&l.k!==['thin','cone','stove','trunk','wedge'][t.type])o.wrong.push('type');const a=pr(t.x,d.hgt(t.x,t.z),t.z),b=pr(s.x,340,s.z);if(a&&b&&(l.y>a[1]+.05||l.y<b[1]-.05))o.wrong.push(l.k+' not between ground and cloud')}
        if(l.k==='wall'&&!near(pr(s.x,300,s.z),w,.4+w))o.wrong.push('wall off');if(l.k==='debris'&&!near(pr(t.x,d.hgt(t.x,t.z)+15,t.z),.1,.25))o.wrong.push('debris off')}
      d.endAir(true);document.getElementById('bCamX').click();d.G.mode='drive'}return o}''')
    check('labels sit on the right parts (%d labels in 160 views)'%r['n'],not r['wrong'] and r['n']>200,r['wrong'][:6] or r['keys'])
    r=g.evaluate('''()=>{const d=dryline,o=[];for(const[a,D]of[[.94,1500],[.5,1500],[1.4,1500]]){const s=POS(0,a,D,1);AIM(.05);const wall=d.Learn.anchors(s,d.cam.position).filter(q=>q.k==='wall')[0];o.push(!wall||d.Learn.hidden(wall.p,d.cam.position,wall))}return o}''');check('nothing is labelled through the rain',r[0],r)
    # --- a photo unlocks pages, keeps the picture and explains it ---
    g.evaluate("delete dryline.SAVE.guide");r=g.evaluate('''()=>{const d=dryline;POS(0,2.4,620,1);AIM();d.snap();d.step(.03);d.step(.03);const f=Object.keys(d.SAVE.guide.f),x=document.getElementById('phX').textContent,lb=[...document.querySelectorAll('#lbl button')],sign=lb.length;const a=d.K.airFor;lb[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const held=d.K.airFor>1e8&&d.G.mode==='air';d.K.air=performance.now()-1000;document.getElementById('air').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return{f,x,sign,held,mode:d.G.mode,pics:Object.keys(d.Learn.pics)}}''')
    check('a photo of a cone opens its page',r['f'].count('cone')==1 and 'cone' in r['x'].lower(),r['f']);check('signs on the print, tapping one holds it, a tap elsewhere drives on',r['sign']>0 and r['held'] and r['mode']=='drive',r['sign']);check('the best photo is kept','cone' in r['pics'],r['pics'])
    # every kind of page can be found by playing
    r=g.evaluate('''()=>{const d=dryline,by={};for(const[t,k]of[[0,'thin'],[1,'cone'],[2,'stove'],[3,'trunk'],[4,'wedge']]){POS(0,2.4,700,t);AIM();d.snap();d.endAir(true);d.G.mode='drive';by[k]=d.Learn.has(k)}
      POS(0,2.4,600,1,{t:195});AIM();d.snap();by.ropeout=d.Learn.has('ropeout');d.G.mode='drive';POS(0,2.4,600,1,{t:4,d:.6,str:0});AIM();d.snap();by.funnel=d.Learn.has('funnel');d.G.mode='drive';
      for(const a of[2.3,3,3.7,1.8,4.2,2.7])for(const D of[420,800,1300,2000])for(const z of[.02,.15]){POS(0,a,D,null);AIM(z);if(D<900)d.K.oy+=.35;d.step(.01);d.snap();d.G.mode='drive'}
      for(const k of['tower','base','wall','tail','rain','anvil','mammatus','striations','flank','slot','bow'])by[k]=d.Learn.has(k);
      POS(0,2.4,700,1);d.G.vel=false;d.openRadar();d.Learn.toggleLesson();d.step(.2);for(let i=0;i<6;i++){document.querySelector('#rTeach button').click();d.step(.2)}d.G.vel=true;document.getElementById('mVel').click();d.step(.2);for(const k of['refl','hook','notch','ball','seat','couplet'])by[k]=d.Learn.has(k);d.Learn.toggleLesson();d.closeRadar();document.getElementById('mRef').click();return by}''')
    check('pages open by playing',all(r.values()),[k for k in r if not r[k]] or len(r))
    r=g.evaluate('''()=>{const d=dryline,s=POS(0,2.4,700,1),l=()=>d.Learn.lessons().map(q=>q[0]).join();s.tor.str=1;d.G.vel=false;const a=l();s.tor.str=0;const b=l();const[x,z]=d.Learn.lessons().pop()[1],t=s.tor,al=((x-t.x)*s.vx+(z-t.z)*s.vz),right=((x-t.x)*-s.vz+(z-t.z)*s.vx);return{a,b,right:right>250,road:Math.abs(d.roadAt(x,z,0).d)<9||Math.abs(d.roadAt(x,z,1.57).d)<9}}''')
    check('debris is taught only when it is there; the seat is right of the path, on a road','ball' in r['a'] and 'ball' not in r['b'] and r['right'] and r['road'],r)
    # --- forecast maps ---
    r=g.evaluate('''()=>{const F=dryline.Forecast,o={fail:0,odd:[],ids:{}};for(let day=0;day<4;day++)for(let n=0;n<250;n++){const m=F.make(day);if(!m){o.fail++;continue}const b=m.best;o.ids[day+b.id]=(o.ids[day+b.id]||0)+1;if(m.S.filter(s=>s.call==='good').length!==1)o.odd.push('one best');if(m.S.length!==(day===3?4:3))o.odd.push('count');if(b.dew<55||b.lid||b.cool||b.lift<.5)o.odd.push('best is '+JSON.stringify(b));if(day>1&&b.shear<35)o.odd.push('shear');for(const s of m.S)if(s!==b&&s.wet>.8&&s.lift>.8&&!s.lid&&!s.cool&&(m.jet==null||s.shear>b.shear*.8))o.odd.push('two good spots')}return o}''')
    check('1000 maps: one clear best spot, always in wet air by the lift, never under the lid',r['fail']<3 and not r['odd'],r['odd'][:3] or r['ids'])
    # --- 200 chases of 90 seconds, standing still: what the forecast changes ---
    r=g.evaluate('''()=>{const d=dryline,F=d.Forecast,o={};let bad=0;for(const call of['good','poor','none'])for(let n=0;n<(call==='none'?40:80);n++){const day=n%4;let s=null;if(call!=='none'){const m=F.make(day);s=call==='good'?m.best:m.S.find(q=>q.call==='poor')||m.S.find(q=>q!==m.best)}F.pending=s;d.G.runs=n;d.begin(day);d.inp.go=0;const P=d.P0,q=o[call]??={n:0,D:0,first:0,time:0,none:0,bonus:0,hail:0};P.vx=P.vz=0;P.park=1;d.G.mode='hold';q.n++;q.hail+=d.WX.hail;q.bonus+=d.G.hype;q.D+=Math.min(...d.storms.filter(s=>s&&s.st==='rot').map(s=>Math.hypot(s.x-P.x,s.z-P.z)));let first=0,up=0;
      for(let i=0;i<900;i++){d.step(.1);P.air=0;d.G.mode='hold';const t=d.storms.some(s=>s&&s.tor&&s.tor.down&&Math.hypot(s.x-P.x,s.z-P.z)<2600);if(t){up+=.1;first=first||d.G.t}}if(!isFinite(P.x+P.z))bad++;if(!first)q.none++;q.first+=first||90;q.time+=up}
      for(const k in o){const q=o[k];for(const f of['D','first','time','bonus','hail'])q[f]=+(q[f]/q.n).toFixed(2)}o.bad=bad;return o}''')
    G_,P_,N_=r['good'],r['poor'],r['none'];print('      ',json.dumps(r))
    check('a good call: closer and sooner than a poor one',G_['D']<P_['D']-200 and G_['first']<P_['first']-3 and G_['time']>P_['time'],[G_['D'],P_['D'],G_['first'],P_['first']]);check('a good call pays 300 hype',G_['bonus']>=300 and P_['bonus']<60);check('a poor call still brings a tornado within 90 s',P_['none']<=P_['n']*.05,P_['none']);check('200 chases without a bad number',r['bad']==0)
    # --- first chase starts at once, then the forecast shows; three skips switch it off ---
    g.evaluate('localStorage.clear()');g.close();g=page('localStorage.clear()');r=g.evaluate('''()=>{const d=dryline,m=()=>d.G.mode,o=[];d.goCrew();d.goDays();document.querySelector('#dayList button').click();o.push(m());for(let i=0;i<3;i++){d.goCrew();d.goDays();document.querySelector('#dayList button').click();o.push(m());document.getElementById('fSkip').click();o.push(m())}d.goCrew();d.goDays();document.querySelector('#dayList button').click();o.push(m());return o}''')
    check('first chase drives at once, three skips are remembered',r==['drive','fore','drive','fore','drive','fore','drive','drive'],r)
    # --- old, odd and broken saves ---
    for name,s in (('old save','{"hype":4200,"best":{"0":{"h":3000,"s":1}},"crew":1,"career":{"v":1,"cash":300,"hype":900,"earned":400,"show":3,"gear":{},"hires":0,"fav":0,"last":null,"tier":1}}'),('guide of the wrong kind','{"hype":10,"best":{},"guide":7}'),('half a guide','{"hype":10,"best":{},"guide":{"f":{"wall":1,"gone":1}}}')):
        g.close();g=page("localStorage.clear();localStorage.setItem('dryline.v1',%s);localStorage.setItem('dryline.guide','{\"wall\":{\"d\":\"javascript:1\",\"q\":5},\"x\":3}')"%json.dumps(s))
        r=g.evaluate('''()=>{const d=dryline;d.Learn.open('title');const n=document.querySelectorAll('.gcard').length;d.Learn.close();d.begin(0);for(let i=0;i<30;i++)d.step(.05);d.finish();return[n,d.SAVE.hype,!!d.SAVE.guide.f,Object.keys(d.Learn.pics).length,d.SAVE.career?d.SAVE.career.cash:null]}''');check(name+' loads',r[0]>5 and r[2] and r[3]==0 and r[1]>=10,r)
    # a full disk must not hurt the main save
    r=g.evaluate('''()=>{const d=dryline,o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='dryline.guide')throw new Error('full');return o.call(this,k,v)};POS(0,2.4,620,1);AIM();d.snap();return new Promise(r=>setTimeout(()=>{Storage.prototype.setItem=o;r(!!JSON.parse(localStorage.getItem('dryline.v1')).guide.f.cone)},200))}''');check('a full disk does not hurt the main save',r)
    r=g.evaluate('''()=>{const d=dryline,c=document.createElement('canvas');c.width=480;c.height=300;const x=c.getContext('2d');for(let i=0;i<4000;i++){x.fillStyle=`hsl(${i*7%360} 60% ${i%90}%)`;x.fillRect(i*37%480,i*91%300,19,13)}for(const e of d.LEARN_DATA.E)if(!e.open){const s=document.createElement('canvas');s.width=208;s.height=130;s.getContext('2d').drawImage(c,0,0,208,130);d.Learn.pics[e.k]={d:s.toDataURL('image/jpeg',.62),q:1}}POS(0,2.4,620,2);AIM();d.snap();return new Promise(r=>setTimeout(()=>r((localStorage.getItem('dryline.guide')||'').length),250))}''');check('photos stay under the storage limit',0<r<440000,r)
    # --- questions ---
    r=g.evaluate('''()=>{const d=dryline,L=d.Learn,h=d.SAVE.hype;d.Career.on=false;d.finish();const h1=d.SAVE.hype,o=[!document.getElementById('bQuiz').hidden];L.quiz('end');L.answer(L.quizNow.o.findIndex(a=>a.ok));o.push(d.SAVE.hype-h1);L.quizDone();o.push(document.getElementById('bQuiz').hidden);const s=L.mem();s.qd='';L.quiz('end');const h2=d.SAVE.hype;L.answer(L.quizNow.o.findIndex(a=>!a.ok));o.push(d.SAVE.hype-h2,document.getElementById('qQ').textContent.length>30);return o}''');check('a right answer pays once, a wrong one explains',r==[True,250,True,0,True],r);c.close()
SIZES=((320,568),(390,844),(844,390),(1280,720))
FIT='''(ids)=>{const W=innerWidth,H=innerHeight,o=[];for(const q of ids)for(const e of document.querySelectorAll(q)){if(e.hidden||!e.offsetWidth)continue;const r=e.getBoundingClientRect();if(r.left<-1||r.right>W+1||r.top<-1||r.bottom>H+1)o.push(q+' out '+[r.left,r.top,r.right,r.bottom].map(Math.round));if(e.tagName==='BUTTON'&&Math.min(r.width,r.height)<43.5)o.push(q+' small '+Math.round(r.width)+'x'+Math.round(r.height))}if(document.documentElement.scrollWidth>W)o.push('page wider than the screen');return o}'''
def screens(b):
    for w,h in SIZES:
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=.5,has_touch=True);c.set_default_timeout(240000);g=c.new_page();g.on('pageerror',lambda e:check('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script(SEED);g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.Learn&&dryline.Forecast');g.evaluate('dryline.setTier(0)');g.evaluate(SET)
        T=lambda s:g.locator(s).first.tap(timeout=120000);fit=lambda n,l:(lambda r:check(f'{w}x{h} {n}',not r,r or ''))(g.evaluate(FIT,l));mode=lambda:g.evaluate('dryline.G.mode')
        fit('title',['#bGuide','#bStart','#bCareer','#title small']);T('#bGuide');fit('guide',['#gBack','.gtabs button[aria-selected=true]','#gBody']);T('.gcard');fit('guide page',['#gBack','.gpage h3']);T('#gBack');T('.gtabs button[data-g="5"]');T('.gcard');fit('safety page',['#gBack','.gpage h3']);T('#gBack');T('#gBack');check(f'{w}x{h} back to the title',g.evaluate("document.querySelector('#title').classList.contains('on')"))
        g.evaluate('dryline.SAVE.hype=99;dryline.Learn.mem().chases=2;dryline.SAVE.best={0:{h:1,s:1},1:{h:1,s:1},2:{h:1,s:1}}')
        for day in range(4):
            g.evaluate('dryline.goCrew();dryline.goDays()');T(f'#dayList button[data-d="{day}"]');check(f'{w}x{h} forecast {day+1}',mode()=='fore');fit('forecast',['#fSkip','#fPins button','.fchips button','#fTxt'])
            for i in range(g.locator('.fchips button').count()): T(f'.fchips button:nth-child({i+1})');fit(f'clue {i+1}',['.fchips button','#fTxt'])
            on=lambda:g.evaluate("[...document.querySelectorAll('#fPins .on')].map(e=>e.dataset.s).join()+(document.getElementById('foreGo')?' '+document.getElementById('foreGo').textContent:'')")
            P=[];
            for q in 'ABB':T(f'#fPins button[data-s="{q}"]');P.append(on())
            check(f'{w}x{h} forecast: another letter switches, the same one clears',P==['A Go with A','B Go with B',''],P)
            T('#fPins button[data-s="B"]');fit('picked',['#foreGo','#fSkip','#fPins button','.fchips button']);T('#foreGo');check(f'{w}x{h} forecast keeps the last pick',on()=='B',on());fit('verdict',['#fGo','.fm','#fPan h3']);T('#fGo');check(f'{w}x{h} drives',mode()=='drive')
        g.evaluate('POS(0,2.4,700,1);dryline.openRadar();dryline.step(.2)');T('#rLearn');fit('radar lesson',['#rLearn','#rTeach button','#bRX','#mVel','#mRef']);T('#mVel');T('#rTeach button');fit('rotation lesson',['#rTeach button','#bRX']);T('#rTeach button[data-r=x]');fit('radar list',['#cells button','#bRX']);T('#bRX')
        g.evaluate('POS(0,2.4,700,1);AIM();dryline.snap();dryline.step(.02);dryline.step(.02)');g.wait_for_timeout(500);fit('print',['.lesson','.pol .ln b']);r=g.evaluate("(()=>{const p=document.querySelector('#air .gloss').getBoundingClientRect();return[...document.querySelectorAll('#lbl button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<p.left-6||r.right>p.right+6||r.top<p.top-8||r.bottom>p.bottom+8}).map(b=>b.textContent)})()");check(f'{w}x{h} signs stay on the print',not r,r);T('#lbl button');check(f'{w}x{h} a sign explains itself',mode()=='air' and 'drive on' in g.inner_text('#phX'));g.evaluate('dryline.endAir(true)')
        g.evaluate("document.getElementById('bPause').click()");fit('pause',['#pause button']);T('#bGuideP');T('#gBack');check(f'{w}x{h} guide returns to pause',mode()=='pause' and g.evaluate("document.querySelector('#pause').classList.contains('on')"));T('#bRes')
        g.evaluate('dryline.finish()');T('#bQuiz');fit('question',['#qAns button','#qSkip','#qSay']);T('#qAns button');fit('answer',['#qGo','#qSay']);T('#qGo');g.locator('#endSafe').scroll_into_view_if_needed();check(f'{w}x{h} safety line on the last card',g.locator('#endSafe').is_visible())
        g.evaluate('dryline.Career.on=true;dryline.Career.s.show=1;dryline.goHub()');T('#hubGuide');T('#gBack');T('#hubQuiz');T('#qAns button');T('#qGo');check(f'{w}x{h} hub',mode()=='hub');c.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    if 'logic' in what: logic(b)
    if 'screens' in what: screens(b)
    b.close()
print('\nALL GOOD' if not bad else '\n%d FAILED: %s'%(len(bad),', '.join(bad)));sys.exit(bool(bad))
