#!/usr/bin/env python3
"""tools/newgear_test.py [picture folder] : second garage, extra fuel tank, helping out, rockets, the glider, and drones left behind.
Build first (tools/build.sh). Prints one line per check and exits with 1 if any fails."""
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PICS=sys.argv[1] if len(sys.argv)>1 else None;bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(name,good,info=''):
    print(('ok    ' if good else 'FAIL  ')+name,info)
    if not good: bad.append(name)
SETUP='''()=>{const d=dryline,F=d.Field;window.T_={fresh(o={}){d.SAVE.hype=500;d.SAVE.field={own:{}};d.SAVE.career={v:1,cash:9000,hype:60000,earned:6000,show:9,gear:{},rigs:{},co:{n:'Test Co.'},hires:0,fav:0,last:null,tier:2,...o};d.Career.on=true;return d.Career.s},
  scene(type,dist,life=300,v=.001){d.begin(0);const P=d.P0,s=d.storms[0];for(let k=1;k<3;k++)d.storms[k]=null;s.cy=0;s.g=1;d.touch(s,type,life);s.t=20;s.x=P.x+Math.sin(P.yaw)*dist;s.z=P.z-Math.cos(P.yaw)*dist;s.v=v;s.tor.x=s.x;s.tor.z=s.z;s.tor.d=s.tor.str=1;s.tor.down=true;d.G.target=0;P.vx=P.vz=P.sp=0;P.park=1;d.cars.length=0;return s},
  run(sec,f){for(let i=0;i<sec/.04;i++){if(f&&f(i*.04)===false)return i*.04;d.step(.04)}return sec}}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w=300,h=500,dpr=.4):
        g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True).new_page();g.set_default_timeout(60000);g.on('pageerror',lambda e:(bad.append('page error'),print('PAGE ERROR',str(e)[:500],(e.stack or '')[:400])))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true');g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.Rocket&&dryline.Rescue&&dryline.Trip&&dryline.Drone');g.evaluate('dryline.setTier(0)');g.evaluate(SETUP);return g
    g=page();E=g.evaluate
    # ----- second garage
    r=E('''()=>{const d=dryline,s=T_.fresh(),T=d.Trip,O=d.Outlook,p=O.TOWNS.find(t=>t.id==='rantoul'),q=O.TOWNS.find(t=>t.id==='galesburg');const a=[T.gas(p),T.gas(q),T.tv(p)];const one=T.rent(p),c1=s.cash,two=T.rent(p),c2=s.cash;T.go({p,call:'good'});const L=[];T.income((t,v)=>L.push([t,v]),1);T.bill(L,9999);T.home();return{a,one,c1,two,c2,b:[T.gas(p),T.gas(q),T.tv(p)],home:T.gas(O.TOWNS[0]),L}}''')
    ok('a second garage: two taps, paid once',[r['one'],r['c1'],r['two'],r['c2']]==[False,9000,True,5500],r);ok('gas counts from the closest garage, TV pay from home',r['b'][0]==0 and r['b'][1]<r['a'][1]/2 and r['b'][2]==r['a'][2] and r['home']==0,r['b']);ok('rent is on the paycheck, TV pay too',any('Garage in' in x[0] and x[1]==-60 for x in r['L']) and any('TV station' in x[0] for x in r['L']),r['L'])
    r=E('''()=>{const d=dryline,s=T_.fresh({hype:1000,earned:0});const T=d.Trip,p=d.Outlook.TOWNS[5];return[T.canBase(p),T.baseHtml(p)]}''');ok('it opens later in a career',r==[False,''],r)
    # ----- extra fuel tank
    r=E('''async()=>{const d=dryline,out=[];let n=0,seen=0;for(let i=0;i<60&&seen<6;i++){const s=T_.fresh({cash:9000,show:i,rigs:{[d.CREW?d.CREW[d.G.crew].id:'mudcat']:{tank:2}}});d.goDays();const O=d.Outlook,bad=O.map.S.filter(q=>q.call!=='good').sort((a,b)=>b.score-a.score)[0];const on=d.Trip.onward(bad.p,O.map.good);if(!on)continue;seen++;O.mark(bad.p.id);if(!O.sel||O.sel.p.id!==bad.p.id)O.mark(bad.p.id);O.choose();for(let k=0;k<200&&!O.chosen&&d.G.mode==='days';k++)await new Promise(r=>setTimeout(r,20));const b=document.getElementById('fOn'),g0=d.Trip.gas(bad.p);if(!b){out.push('no button');continue}b.click();for(let k=0;k<200&&d.G.mode!=='drive';k++)await new Promise(r=>setTimeout(r,20));const t=d.Trip.now;out.push([d.G.mode,d.G.place.id===on.s.p.id,t.gas===g0+on.g,on.g>0,Math.round(d.G.t),t.from===bad.p])}return out}''')
    ok('drive on: the better town, more gas, less light',len(r)>2 and all(x==['drive',True,True,True,40,True] for x in r),r)
    r=E('''()=>{const d=dryline;T_.fresh();d.goDays();const O=d.Outlook;return O.map.S.filter(q=>q.call!=='good').some(q=>d.Trip.onward(q.p,O.map.good))}''');ok('without the tank there is no such choice',r is False,r)
    # ----- helping out
    HELP='''(kit)=>{const d=dryline,s=T_.fresh();if(kit)d.Field.data().own={aid:1};let n=0;for(let i=0;i<12;i++){const st=T_.scene(1,500,300,9);T_.run(8);if(!st.road)continue;d.P0.air=0;st.t=st.dur+1;T_.run(4,()=>d.Rescue.F.spots.length<1);const q=d.Rescue.F.spots[0];if(!q)continue;d.storms[0]=null;d.G.t=100;d.P0.x=q.x;d.P0.z=q.z;d.P0.vx=d.P0.vz=d.P0.sp=0;d.P0.air=0;d.P0.park=1;const h=d.G.hype,t=T_.run(20,()=>d.Rescue.F.spots.length>0);return{t:+t.toFixed(1),clock:Math.round(d.G.t),hype:d.G.hype-h,sale:d.Field.F.sales,mode:d.G.mode}}return null}'''
    a=E(HELP,False);k=E(HELP,True)
    ok('anybody can help: the clock stops and light comes back',a and 7<a['t']<10 and abs(a['clock']-85)<3 and a['hype']>=250,a);ok('the kit is faster and worth more',k and k['t']<6 and k['clock']<75 and k['hype']>=500,k)
    # ----- rockets
    r=E('''()=>{const d=dryline,o=[];for(const v of[.001,9])for(const ty of[0,1,4])for(const D of[300,550]){T_.fresh();d.Field.data().rocket=1;const s=T_.scene(ty,D,300,v);d.Rocket.aim();if(!d.Rocket.r){o.push('no aim '+d.G.mode);continue}let hot=null;for(let yw=-.35;yw<=.35&&hot===null;yw+=.02)for(let p=0;p<.6;p+=.02){d.Rocket.r.yaw=Math.atan2(s.tor.x-d.P0.x,-(s.tor.z-d.P0.z))+yw;d.Rocket.r.pit=p;if(d.Rocket.sim().best<-6){hot=[yw,p];break}}if(hot===null){o.push('no way '+[v,ty,D]);d.Rocket.quit();continue}d.Rocket.fire();T_.run(20,()=>d.Rocket.on);o.push([d.Field.F.n.rocket===1,d.G.mode,d.Field.data().rocket].join())}return o}''')
    ok('yellow dots mean a hit, near and far, still and moving',all(x=='true,drive,0' for x in r),r)
    r=E('''()=>{const d=dryline;T_.fresh();d.Field.data().rocket=2;T_.scene(1,400);d.Rocket.aim();d.Rocket.r.yaw+=1.5;d.Rocket.fire();T_.run(20,()=>d.Rocket.on);const m=[d.Field.F.n.rocket||0,d.G.mode];T_.scene(1,1500);d.Field.data().rocket=2;d.Rocket.aim();const far=d.Rocket.on;T_.scene(1,400);d.Rocket.aim();const a=d.G.mode;d.G.t=d.G.len;T_.run(1);return{m,far,a,end:d.G.mode,on:d.Rocket.on,left:d.Field.data().rocket}}''')
    ok('a miss, too far away, and the show ending while you aim',r['m']==[0,'drive'] and not r['far'] and r['a']=='aimr' and r['end']=='end' and not r['on'] and r['left']==2,r)
    # ----- glider
    r=E('''()=>{const d=dryline,o=[];for(const ty of[0,1,2,3,4])for(const book of[0,1]){T_.fresh();const f=d.Field.data();f.own={glider:1};f.asked=1;f.book=book;d.G.t=0;T_.scene(ty,700,600,7);d.Drone.launch('glider');let mn=1e9,slow=1e9,far=0,st;T_.run(70,t=>{const D=d.Drone.d;if(!D)return false;d.P0.hp=1;d.G.t=10;if(t>4){mn=Math.min(mn,D.gap);slow=Math.min(slow,Math.hypot(D.vx,D.vz));far=Math.max(far,D.away)}st=D.st});const D=d.Drone.d;o.push({ty,book,st:D&&D.st,mn:Math.round(mn),far:Math.round(far),slip:D&&Object.keys(D.slip).join()});if(D){d.Drone.home();const t=T_.run(90,()=>{d.G.t=10;return d.Drone.on});o[o.length-1].home=Math.round(t)+(d.Drone.on?'!':'')}}return o}''')
    ok('the glider circles every kind of tornado by itself, and comes home',all(x['st']=='fly' and x['mn']>20 and not str(x.get('home','!')).endswith('!') for x in r),r);ok('by the book it stays close enough to see',all(not x['slip'] for x in r if x['book']),[x['slip'] for x in r])
    # ----- drones left behind
    LEFT='''([id,how])=>{const d=dryline,s=T_.fresh();const f=d.Field.data();f.own={[id]:1,pods:1};f.asked=1;f.book=0;T_.scene(1,2000);d.Drone.launch(id);T_.run(5);if(how==='crash'){d.Drone.force({x:d.P0.x+500,bat:.0001});T_.run(.3)}if(how==='home'){d.Drone.home();T_.run(60,()=>d.Drone.on)}if(how==='follow'){d.Drone.home();d.Drone.home();T_.run(2)}if(how==='found'){d.Drone.force({x:d.P0.x+500,bat:.0001});T_.run(.3);const q=d.Drone.lost[id];d.P0.x=q.x;d.P0.z=q.z;T_.run(.3)}if(how==='quit'){d.goHub();T_.run(.2)}else{d.G.t=d.G.len-.1;T_.run(2)}return[!!d.Field.data().own[id],!!d.Field.data().own.pods,d.G.mode,(s.last&&s.last.left||[]).join()]}'''
    for how,keep in(('air',0),('crash',0),('follow',0),('quit',0),('home',1),('found',1)):
        r=[E(LEFT,[i,how]) for i in('sparrow','hen','glider')];ok(f'show ends, drone {how}: '+('kept' if keep else 'lost'),all(x[0]==bool(keep) and x[1] for x in r) and (how=='quit' or all(x[2]=='end' and bool(x[3])!=bool(keep) for x in r)),r)
    r=E('''()=>{const d=dryline;delete d.SAVE.field;d.Career.on=false;T_.scene(1,2000);d.Drone.launch('sparrow');T_.run(5);d.G.t=d.G.len-.1;T_.run(2);return[d.G.mode,d.Field.data().own]}''');ok('a single chase lends the drone, so nothing is lost',r==['end',{}],r)
    if PICS:
        os.makedirs(PICS,exist_ok=True)
        for w,h in((393,852),(852,393),(320,568),(1280,720)):
            g=page(w,h,1);sh=lambda n:(g.evaluate("dryline.step(.03);dryline.step(.03);dryline.render()"),g.screenshot(path=f'{PICS}/{w}_{n}.png'))
            g.evaluate("()=>{T_.fresh();dryline.goHub();dryline.goDays();dryline.Outlook.mark('rantoul')}");g.wait_for_timeout(200);g.evaluate("document.getElementById('baseGo').scrollIntoView({block:'center'})");g.screenshot(path=f'{PICS}/{w}_base.png')
            g.evaluate("()=>{const s=T_.fresh(),d=dryline;s.rigs[d.Parts?'mudcat':'mudcat']={tank:2};for(let i=0;i<40;i++){s.show=i;d.goDays();const O=d.Outlook,q=O.map.S.find(q=>q.call!=='good'&&d.Trip.onward(q.p,O.map.good));if(q){O.mark(q.p.id);O.choose();break}}}")
            try: g.wait_for_selector('#fOn',timeout=8000);g.evaluate("document.getElementById('fOn').scrollIntoView({block:'end'})")
            except Exception: print('no onward picture',w)
            g.screenshot(path=f'{PICS}/{w}_on.png')
            g.evaluate("()=>{T_.fresh();const f=dryline.Field.data();f.rocket=3;f.own={aid:1,glider:1,sparrow:1,hen:1,pods:1,balloon:1,hail:1,survey:1};f.dand=3;f.asked=1;T_.scene(1,420,300,6);T_.run(1);dryline.Field.toggle()}");sh('tray');g.evaluate("dryline.Field.toggle();dryline.Rocket.aim();dryline.Rocket.r.pit=.2;T_.run(.1)");sh('aim');g.evaluate("dryline.Rocket.r.yaw=Math.atan2(dryline.storms[0].tor.x-dryline.P0.x,-(dryline.storms[0].tor.z-dryline.P0.z));dryline.Rocket.r.pit=.12;dryline.Rocket.fire();T_.run(1.2)");sh('rocket');g.evaluate("T_.run(12,()=>dryline.Rocket.on)")
            g.evaluate("dryline.Drone.launch('glider');T_.run(9)");sh('glider');g.context.close()
    b.close()
print('ALL GOOD' if not bad else f'{len(bad)} FAILED: '+', '.join(bad));sys.exit(bool(bad))
