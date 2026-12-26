#!/usr/bin/env python3
"""tools/parts_test.py [picture folder] [play] [393x852 ...] : every part in the shop does what it says, and every driving setting too."""
import http.server,threading,functools,os,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=sys.argv[1:];WANT=[a for a in A if a=='play' or a[0].isdigit()];OUT=next((a for a in A if a not in WANT),None);bad=0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,x,flush=True)
LIB='''window.T_={
 run(t,f){const d=dryline;for(let i=0;i<t*40;i++){f&&f(i/40);d.step(.025)}},
 career(gear={},hype=90000){const d=dryline;d.SAVE.career={v:1,cash:9e5,hype,earned:0,show:9,gear,hires:0,fav:0,last:null,tier:4};d.Career.on=true;d.fitGear();const R=Math.random;Math.random=()=>.3;d.begin(0);Math.random=R;T_.calm();T_.heard=[];{let v;const wrap=a=>{v=a;a.push=function(...m){for(const q of m)T_.heard.push(q.txt);return Array.prototype.push.apply(this,m)}};wrap(d.msg.q);Object.defineProperty(d.msg,'q',{get:()=>v,set:wrap})}d.msg.q=[]},
 calm(){for(const s of dryline.storms)if(s){s.st='build';s.tor=null;s.t=0;s.dur=1e9;s.x=dryline.P0.x+2500;s.z=dryline.P0.z+2500;s.v=0}dryline.cars.length=0},
 // a straight run on a road: x is where the lane keeps the rig
 go(v){const P=dryline.P0;P.air=0;P.park=P.reverse=0;P.hp=1;P.vx=Math.sin(P.yaw)*v;P.vz=-Math.cos(P.yaw)*v;P.tn=null;P.hold=P.steer=P.drift=0},
 stop(v,g){T_.career(g);T_.go(v);const P=dryline.P0,x=P.x,z=P.z;dryline.inp.drift=1;T_.run(6);dryline.inp.drift=0;return Math.hypot(P.x-x,P.z-z)},
 field(g,t=3){T_.career(g);T_.go(0);const P=dryline.P0,f=P.yaw+Math.PI/2;P.x+=Math.sin(f)*75;P.z-=Math.cos(f)*75;P.yaw+=.0;dryline.SAVE.careerDriving=1;dryline.inp.go=1;T_.run(t,()=>{dryline.solids.length=0});dryline.inp.go=0;dryline.SAVE.careerDriving=0;return P.sp},
 tor(D,ahead=0){const d=dryline,s=d.storms[0],P=d.P0;s.x=P.x+Math.sin(P.yaw+ahead)*D;s.z=P.z-Math.cos(P.yaw+ahead)*D;s.v=0;s.g=1;d.touch(s,1,200);s.t=30;Object.assign(s.tor,{d:1,str:1,down:true,x:s.x,z:s.z});return s}};'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr=1):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=w<1200,device_scale_factor=dpr);g=c.new_page();g.set_default_timeout(20000);g.on('pageerror',lambda e:ok('no page error',False,str(e)[:300]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true')
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_timeout(700);g.evaluate(LIB);g.evaluate('dryline.setTier(0)');return g
    def play():
        g=page(400,700,.5);E=g.evaluate
        # ----- the shop
        r=E('''()=>{T_.career({cam:3,card:3,gim:3,rad:3,eng:3,tyr:3,arm:3,mgr:3},9000);const d=dryline;d.Career.s.cash=1e6;d.goShop();const o=[...document.querySelectorAll('#gear .item')],n=o.filter(b=>!b.disabled).length;d.Career.s.hype=90000;const buys=[];for(let i=0;i<d.GEAR.length;i++)for(let k=0;k<9;k++){const c=d.Career.s.cash;d.buy('g',i);if(d.Career.s.cash===c){buys.push(k);break}}return{all:o.length,early:n,buys,spent:1e6-d.Career.s.cash,left:[...document.querySelectorAll('#gear .item:not([disabled])')].length,facts:d.GEAR.every(q=>q.w&&q.t)}}''')
        ok('an old maxed career finds new parts, the best ones wait for star power, and everything can be bought',r['all']==23 and 0<r['early']<14 and r['buys']==[2]*8+[3]*14+[2] and r['left']==0 and r['facts'],r)
        r=E('''()=>{T_.career({cam:3,eng:3,brk:2});const d=dryline,o={},$=i=>document.getElementById(i),top=()=>d.Parts.bars()[0][2];d.G.crew=0;d.fitGear();o.old=[d.levelOf('eng'),d.levelOf('brk'),d.levelOf('cam'),'eng'in d.Career.s.gear];const v0=top();d.goShop();$('shTabs').querySelector('[data-t=rig]').click();o.rigs=[...document.querySelectorAll('#rigNow [data-rig]')].map(b=>b.textContent);
          document.querySelector('#rigNow [data-rig="1"]').click();o.next=[d.G.crew,d.levelOf('eng'),d.levelOf('cam'),document.querySelector('#gear .item:nth-child(5)').disabled];const v1=top(),c=d.Career.s.cash;d.buy('g',4);o.paid=c-d.Career.s.cash;o.faster=top()>v1;d.goCrew();o.card=[document.querySelector('#crewCard .rnow').hidden,document.querySelector('#crewCard .rnow h3').textContent];d.turn(-1);o.back=[d.levelOf('eng'),top()===v0,document.querySelector('#crewCard .rnow h3').textContent];d.Career.on=false;d.goCrew();o.single=[top()<v0,document.querySelector('#crewCard .rnow').hidden,document.querySelector('#crewCard .stats').hidden];d.Career.on=true;d.save&&d.save();return o}''')
        ok('old parts stay on the rig that is driven, cameras are shared',r['old']==[3,2,3,False] and '5 of' in r['rigs'][0] and '0 of' in r['rigs'][1],r);ok('another rig starts from the factory, can be upgraded for itself, and the first one keeps its parts',r['next']==[1,0,3,False] and r['paid']>0 and r['faster'] and r['back'][:2]==[3,True],r);ok('the chaser screen shows the upgrades of the rig, in a career only',r['card'][0] is False and r['card'][1].startswith('1 of') and r['back'][2].startswith('5 of') and r['single']==[True,True,False],[r['card'],r['back'],r['single']])
        # ----- driving
        a,c=E('[T_.stop(35,{}),T_.stop(35,{brk:3})]');ok('brakes: stops shorter',c<a*.72,(round(a,1),round(c,1)))
        a,c,q=E('[T_.field({}),T_.field({awd:3}),T_.field({sus:3})]');ok('four-wheel drive and suspension: faster in a field',c>a*1.1 and q>=a,[round(v,1) for v in(a,c,q)])
        r=E('''()=>[{},{str:3}].map(g=>{T_.career(g);T_.go(25);dryline.SAVE.careerDriving=1;const P=dryline.P0,y=P.yaw;dryline.inp.r=1;T_.run(1);dryline.inp.r=0;dryline.SAVE.careerDriving=0;return P.yaw-y})''');ok('steering: turns quicker',r[1]>r[0]*1.04,r)
        r=E('''()=>[{},{sus:3}].map(g=>{T_.career(g);T_.go(40);const P=dryline.P0,f=P.yaw+Math.PI/2;P.x+=Math.sin(f)*20;P.z-=Math.cos(f)*20;P.inDitch=0;P.rough=0;dryline.step(.025);dryline.step(.025);return[P.sp,P.hp]})''');ok('suspension: a ditch costs less speed and damage',r[1][0]>r[0][0]+.5 and r[1][1]>r[0][1],r)
        r=E('''()=>[{},{anc:3}].map(g=>{T_.career(g);T_.go(0);const P=dryline.P0;P.park=1;let lo=0;for(let D=90;D>4;D-=2){const s=T_.tor(D);P.air=0;P.hp=1;P.vx=P.vz=0;dryline.step(.025);if(P.air>0){lo=D;break}}P.air=0;return lo})''');ok('spikes: a parked rig can be closer before it is lifted',r[1]<r[0]*.75,r)
        r=E('''()=>[{},{kit:1},{kit:3}].map(g=>{T_.career(g);T_.go(0);const P=dryline.P0;P.hp=.3;P.park=1;T_.run(30);const a=P.hp;P.park=0;P.hp=.3;T_.run(5);return[+a.toFixed(2),+P.hp.toFixed(2)]})''');ok('repair kit: fixes in Park only, up to its limit',r==[[.3,.3],[.6,.3],[1,.3]],r)
        # ----- the sky
        r=E('''()=>[0,1,2].map(l=>{T_.career({now:l});const d=dryline,s=d.storms[0],log=0;s.x=d.P0.x+900;s.z=d.P0.z;s.st='build';s.t=0;s.dur=12;T_.run(1,log);const u=T_.tor(900);u.dur=38;T_.run(10,log);return T_.heard.filter(t=>/should start|getting weak/.test(t))})''');ok('nowcaster: speaks only when hired, more with each level',not r[0] and len(r[1])==1 and len(r[2])==2,r)
        r=E('''()=>{const go=(l,sgn)=>{T_.career({esc:l});const d=dryline,P=d.P0,s=T_.tor(400);s.vx=1;s.vz=0;s.v=12;s.x=P.x-260*sgn;s.z=P.z+10;s.tor.x=s.x;s.tor.z=s.z;const t=d.Parts.threat(s,s.tor);T_.run(1);return[t&&t.way,T_.heard.filter(t=>/coming at you/.test(t))]};return[go(0,1),go(3,1),go(3,-1)]}''');ok('escape planner: warns when it comes this way, says to go away from its path, and is quiet when it leaves',r[0][1]==[] and r[1][0]=='north' and r[1][1]==['The tornado is coming at you. Go north.'] and r[2]==[None,[]],r)
        r=E('''()=>[0,3].map(l=>{T_.career({wxs:l,dash:l});const d=dryline;d.G.hype=0;T_.tor(700);T_.run(20,()=>{d.P0.vx=d.P0.vz=0});const h=d.G.hype,L=[];d.Mods.run('pay',(t,v)=>L.push([t,v]));return[h,L.filter(q=>/readings/.test(q[0]))]})''');ok('dash camera earns hype and the weather station earns money',r[0]==[0,[]] and 80<=r[1][0]<=120 and r[1][1]==[['Storm readings sold',60]],r)
        # ----- the show
        r=E('''()=>[{},{mic:3},{prd:3},{sat:3},{cam:5}].map((g,i)=>{T_.career(g);const d=dryline,s=T_.tor(300),e={main:{k:'tor',D:300,full:true,down:true,s},items:[],tors:[1]};s.tor.first=0;d.G.streak=0;d.G.ask=i===2||!i?{k:'tor',b:500}:{k:'none',b:0};const n=d.finishScore(e,{sum:1000,tags:[],n:4,like:.1},i===1?'clip':'photo',6);return[n,d.G.streakT]})''');ok('microphone, producer, satellite and camera body pay as they say',r==[[1500,80],[1300,80],[1800,80],[1000,150],[1550,80]],r)
        # ----- driving settings
        HELP="(h,m=0)=>{const d=dryline;d.SAVE.help={[m]:h};d.SAVE.careerDriving=m}"
        r=E('''()=>[0,1,2,3].map(l=>{T_.career();const d=dryline,P=d.P0;d.SAVE.help={0:{lane:l,pull:0,turn:0,brake:0}};T_.go(30);P.yaw+=.05;let t=0;T_.run(5,q=>{if(P.road&&P.road.onAny&&!t&&q>4.9)t=1});return +(Math.abs(P.road.d)-P.road.hw).toFixed(1)})''');ok('lane keeping: off drifts off the road, the rest stay on it',r[0]>.4 and all(v<0 for v in r[1:]),r)
        r=E('''()=>[1,2,3].map(l=>{T_.career();const d=dryline,P=d.P0;d.SAVE.help={0:{lane:l,pull:0,turn:0,brake:0}};T_.go(25);d.inp.r=1;let t=0;T_.run(5,q=>{if(!t&&Math.abs(P.road?.d||0)>9)t=q});d.inp.r=0;return +t.toFixed(2)})''');ok('stronger lane keeping takes longer to leave',0<r[0]<r[1]<r[2],r)
        r=E('''()=>[0,1,2,3].map(l=>{T_.career();const d=dryline,P=d.P0;d.SAVE.help={0:{pull:l}};T_.go(20);const f=P.yaw+Math.PI/2;P.x+=Math.sin(f)*60;P.z-=Math.cos(f)*60;P.yaw+=.15;d.inp.go=1;const o=d.roadAt(P.x,P.z,P.yaw);let t=0;T_.run(9,q=>{d.solids.length=0;const w=P.road;if(w&&w.ax===o.ax&&w.k===o.k&&Math.abs(w.d)<9&&!t)t=q});d.inp.go=0;return +t.toFixed(1)})''');ok('pull to the road: off never, stronger is sooner',r[0]==0 and r[2]>0 and 0<r[3]<=r[2] and (r[1]==0 or r[1]>=r[2]),r)
        r=E('''()=>{const go=(turn,brake)=>{T_.career();const d=dryline,P=d.P0,R=d.Roads;d.SAVE.help={0:{turn,brake}};T_.go(30);const y=P.yaw;let tn=0;d.inp.go=1;T_.run(22,()=>{d.solids.length=0;const n=P.road&&R.ahead(P.road,P.x,P.z,0);d.inp.r=n&&n.a<75&&n.r?1:0;if(P.tn&&P.tn.join===undefined)tn=1});d.inp.go=d.inp.r=0;return tn};return[go(1,1),go(0,1)]}''');ok('automatic turns: on makes them, off never does',r==[1,0],r)
        r=E('''()=>[1,0].map(brake=>{T_.career();const d=dryline,P=d.P0;d.SAVE.help={0:{brake,turn:1}};T_.go(45);const at={x:P.x,z:P.z};d.inp.go=1;T_.run(.5,()=>{d.route.turn={k:'r',d:60};d.route.at=at});d.inp.go=0;return P.sp})''');ok('braking for corners: on slows for the next turn, off does not',r[0]<r[1]-3,r)
        r=E('''()=>{T_.career();const d=dryline,P=d.P0;d.SAVE.help={1:{lane:2,pull:2,turn:1,brake:1}};d.SAVE.careerDriving=1;T_.go(30);P.yaw+=.05;T_.run(6);const a=Math.abs(P.road.d)-P.road.hw;delete d.SAVE.help;T_.go(30);P.yaw+=.05;T_.run(6);return[a,Math.abs(P.road.d)-P.road.hw]}''');ok('Advanced can borrow the help, and has none by default',r[0]<0 and r[1]>1,r)
        r=E('''()=>{T_.career();const d=dryline;d.SAVE.careerDriving=0;T_.go(26.82);d.step(.001);const q=()=>document.getElementById('spd').textContent;const a=q();d.SAVE.units='km';d.step(.001);const c=q();d.openRadar();const m=document.getElementById('cells').textContent;d.SAVE.units='mi';return[a,c,/km/.test(m)&&!/ mi/.test(m)]}''');ok('miles or kilometers',r[0].startswith('mph') and r[1].startswith('km/h') and r[2],r)
        g.context.close()
    if not WANT or 'play' in WANT:play()
    # ----- the panels, by touch
    for w,h in((393,852),(852,393),(320,568),(1280,720),(820,1180)):
        if WANT and f'{w}x{h}' not in WANT:continue
        g=page(w,h,2 if OUT and w<900 else 1);E=g.evaluate
        E("T_.career({cam:3,card:3,gim:3,rad:3,eng:3,tyr:3,arm:3,mgr:2},52000);dryline.Career.s.cash=2400;dryline.SAVE.field={seen:1};dryline.goHub()");ok(f'{w}x{h} the hub says there are new parts',E("dryline.Career.s.parts=0,dryline.goHub(),document.getElementById('hubShop').textContent")=='New parts in the shop')
        E("dryline.goShop()")
        for t in('rig','sky','show','field','crew'):
            g.locator(f'#shTabs [data-t={t}]').click();o=E('''()=>{const o=[],s=document.getElementById('shop');if(s.scrollWidth>s.clientWidth+1)o.push('scrolls sideways');for(const e of s.querySelectorAll('.item,#rigNow,#shTabs button')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<0||r.right>innerWidth+.5)o.push(e.textContent.slice(0,20)+' off screen');for(const q of e.querySelectorAll('b,small,strong')){const a=q.getBoundingClientRect();if(a.right>r.right+1||q.scrollWidth>q.clientWidth+2&&getComputedStyle(q).display!=='inline')o.push(q.textContent.slice(0,24)+' sticks out')}}const n=[...s.querySelectorAll('.item')].filter(e=>e.offsetWidth).length;return[o,n]}''')
            ok(f'{w}x{h} shop {t}',not o[0] and o[1]>=(3 if t!='field' else 9),o)
            if OUT:g.screenshot(path=f'{OUT}/shop_{w}_{t}.png')
        g.locator('#shTabs [data-t=rig]').click();n=E("dryline.levelOf('brk')");g.locator('#gear .item:has-text("Brakes")').click();ok(f'{w}x{h} buys brakes with a tap',E("dryline.levelOf('brk')")==n+1)
        g.locator('#shopX').click();g.locator('#hubDriving').click();g.locator('#fine [data-h=lane][data-v="3"]').click();g.locator('#fine [data-h=units][data-v="1"]').click()
        o=E("[dryline.SAVE.help[0],dryline.SAVE.units,driveChoice.scrollWidth<=driveChoice.clientWidth+1]");ok(f'{w}x{h} settings by touch',o[0]['lane']==3 and o[1]=='km' and o[2],o)
        if OUT:g.screenshot(path=f'{OUT}/set_{w}.png');E("driveChoice.scrollTop=9999");g.screenshot(path=f'{OUT}/set2_{w}.png')
        g.locator('#fineX').click();g.locator('[data-drive="1"]').click();o=E("[dryline.SAVE.help,dryline.SAVE.careerDriving,driveChoice.open,document.querySelector('#fine h3').textContent]");ok(f'{w}x{h} back to normal, then Advanced',o==[{},1,True,'Advanced: how much help?'],o)
        g.locator('#driveCancel').click();ok(f'{w}x{h} Done closes it',not E('driveChoice.open'));g.context.close()
    b.close()
print('ALL GOOD' if not bad else f'{bad} PROBLEMS');sys.exit(bool(bad))
