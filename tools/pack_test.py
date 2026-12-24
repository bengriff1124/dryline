#!/usr/bin/env python3
"""tools/pack_test.py [REPS] [--days 0,1] [--none] : steps many chases without drawing and reports on the rival chasers:
who wins against a new, an average and a strong automatic player, cars off the road, overlaps, time stuck, and script time.
--none runs the same players with no rivals, to compare the hype. Run tools/build.sh first."""
import argparse,functools,http.server,json,os,threading
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser();a.add_argument('reps',nargs='?',type=int,default=2);a.add_argument('--days',default='0,1,2,3');a.add_argument('--none',action='store_true');a.add_argument('--levels',default='new,average,strong');a.add_argument('--seed',type=int,default=7);A=a.parse_args()
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''([day,lev,none])=>{const d=dryline,P=d.P0,G=d.G,L={new:{go:.62,every:26,far:950,err:.22,pre:14},average:{go:.85,every:13,far:760,err:.07,pre:6},strong:{go:1,every:4,far:600,err:0,pre:0}}[lev];
 if(!d._quiet){d._quiet=1;d.Post.render=()=>{};d.RigKit.lights=()=>{};const h=d.Mods.h;d._t=0;for(const k of ['step','hud'])h[k]=h[k].map(f=>x=>{const t=performance.now();f(x);d._t+=performance.now()-t})}
 // what the feature adds to or takes from the player's hype, against the old rule (first shot within 46 s of touchdown pays 40%)
 if(!d._econ){d._econ={d:0};d.Mods.add({storm(k,s){if(k==='down')s.tor.at=G.t},deliver(o){const E=d._econ;for(const q of o.tags)if(q.t==='Your side only'||/in the shot$/.test(q.t))E.d+=q.p;const m=o.e&&o.e.main,t=m&&m.s&&m.s.tor;if(m&&m.k==='tor'&&t&&t.down&&!t.shot){t.shot=1;const f=o.tags.find(q=>q.t==='First on the scene'),old=G.t-(t.at??G.t)<46?.4*o.tags.filter(q=>!/^(First on the|Streak|Dot|Long|Better|Your side)|shot$/.test(q.t)).reduce((a,q)=>a+q.p,0):0;E.d+=(f?f.p:0)-old}}})}d._econ.d=0;
 G.crew=Math.random()*4|0;d.SAVE.pack=lev==='new'?{}:{n:9,tip:1};d.SAVE.hype=lev==='strong'?60000:lev==='new'?0:15000;d.begin(day);if(none){d.Pack.clear();d.Rivals.list.length=0;d.Mods.h.storm.length=0}
 d._t=0;const o={day,lev,steps:0,off:0,ov:0,ovt:0,jump:0,park:0,stuck:0,n:0,ex:[],lines:0,firstYou:0,air:0},who=d.Rivals.list.map(r=>r.c.n);let cool=L.pre,cars=0;
 const S0=d.SAVE.pack.first|0,st=d.R.info;
 const ang=(a,b)=>{let x=(b-a)%6.28318;if(x>Math.PI)x-=6.28318;if(x<-Math.PI)x+=6.28318;return x};
 const rad=d.Mods.h.deliver;let tb=null;
 for(let i=0;i<40000&&G.mode!=='end';i++){const dt=1/30;
  if(G.mode==='drive'){cool-=dt;d.inp.l=d.inp.r=d.inp.drift=0;d.inp.go=(i%600)/600<L.go?1:0;let t=null;for(const p of d.route.pts)if(Math.hypot(p[0]-P.x,p[1]-P.z)>18+P.sp*.45){t=p;break}
    if(t){const e=ang(P.yaw,Math.atan2(t[0]-P.x,-(t[1]-P.z)));if(Math.abs(e)>.13){d.inp[e>0?'r':'l']=1;if(Math.abs(e)>.7&&P.sp>14)d.inp.drift=1}}
    let go=false;for(const s of d.storms){if(!s)continue;const q=s.tor,D=Math.hypot((q||s).x-P.x,(q||s).z-P.z);if(q&&q.d>=1&&D<L.far&&q.str>.3||s.st==='rot'&&D<500)go=true}
    if(go&&cool<0&&P.air<=0&&!d.Media.rec){if(d.Media.clip<=0&&d.Media.photo>0){d.rollClip();if(d.Media.rec)d.Media.rec.frames.push(document.createElement('canvas'))}else if(d.Media.photo<=0){d.openCam();cool=L.every}}}
  else if(G.mode==='air')d.endAir(true);else if(G.mode==='cam'){for(let k=0;k<20;k++)d.step(dt);d.K.ox+=(Math.random()-.5)*2*L.err;d.K.oy+=(Math.random()-.5)*L.err;d.step(dt);d.snap();for(let k=0;k<30;k++)d.step(dt);d.endAir(true)}
  const L0=d.Pack.list.slice(),pos=L0.map(v=>[v.x,v.z,v.state,!!v.m]);if(G.mode==='end')break;tb=d.Rivals.board();d.step(dt);o.steps++;if(!tb.length)break;if(G.mode!=='end')tb=d.Rivals.board();
  L0.forEach((v,q)=>{o.n++;const r=d.roadAt(v.x,v.z,v.yaw);if(v.air>0){o.air++;return}if(v.state==='driving'&&!r.onAny&&Math.abs(r.d)>r.hw+3.4){o.off++;if(o.ex.length<3)o.ex.push(['off',v.name,!!v.turn,+r.d.toFixed(1),+v.lat.toFixed(1),+v.sp.toFixed(1)])}
    if(v.state==='parked')o.park++;if(v.state==='stuck')o.stuck++;const j=Math.hypot(v.x-pos[q][0],v.z-pos[q][1]);if(v.m&&pos[q][3]&&v.state!=='stuck'&&pos[q][2]!=='stuck'&&j>v.sp/30*1.8+.4){o.jump++;if(o.ex.length<6)o.ex.push(['jump',v.name,+j.toFixed(1),+v.sp.toFixed(1),v.state])}
    if(!v.m)return;const box=(c,l,w)=>{const s=Math.sin(v.yaw),k=-Math.cos(v.yaw),dx=c.x-v.x,dz=c.z-v.z;return Math.abs(dx*s+dz*k)<(l+v.len)*.92&&Math.abs(-dx*k+dz*s)<(w+v.wid)*.85};let hit=null;
    for(const c of d.cars)if(c.x&&box(c,c.m.userData.len,c.m.userData.wid))hit=['car',v.name,v.state,'same road '+(c.ax===v.ax),!!v.turn,!!v.pass,+v.sp.toFixed(1),+c.v.toFixed(1),+v.lat.toFixed(1)];for(const c of L0)if(c!==v&&!(c.air>0)&&box(c,c.len,c.wid))hit=['pack',v.name,c.name,v.state,c.state,+v.lat.toFixed(1),+c.lat.toFixed(1)];
    if(hit){o.ov++;if(!v._ov){o.ovt++;if(o.ex.length<8)o.ex.push(hit)}v._ov=1}else v._ov=0})}
 o.ms=d._t/o.steps;o.first=(d.SAVE.pack.first|0)-S0;o.who=who;o.seen=0,o.board=tb&&tb.map(b=>[b.n,b.h]);o.hype=G.hype;o.econ=Math.round(d._econ.d);o.shots=G.shots.length;o.rf=0;return o}'''
def main():
    T={};bad=dict(steps=0,n=0,off=0,ov=0,ovt=0,jump=0,park=0,stuck=0,air=0);ms=[];ex=[]
    with sync_playwright() as p:
      def page():
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=b.new_context(viewport={'width':240,'height':400},device_scale_factor=.4);pg=c.new_page();pg.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:500],(e.stack or '')[:400]))
        pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));pg.route('**fonts.g*/**',lambda r:r.abort())
        pg.add_init_script("window.dryStop=true;{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"%A.seed)
        pg.route('**/data_*.js',lambda r:r.fallback() if 'rigs' in r.request.url or 'map' in r.request.url else r.abort()) # the pictures are not needed
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');pg.evaluate('dryline.setTier(1)');return b,pg
      if 1:
        b,pg=page();SD=0
        for lev in A.levels.split(','):
            P=[];H=[];EC=0;W={};R={};F=0;N=0;SH=0
            for day in map(int,A.days.split(',')):
                for _ in range(A.reps):
                    SD+=1
                    for _t in range(4): # a busy machine can kill the page: start again
                        try: o=pg.evaluate(JS,[day,lev,A.none]);break
                        except Exception as e:
                            print('  retry:',str(e)[:80])
                            try: b.close()
                            except Exception: pass
                            A.seed+=100;b,pg=page()
                    N+=1;H.append(o['hype']);SH+=o['shots'];F+=o['first'];EC+=o['econ'];ms.append(o['ms']);ex+=[[day]+e for e in o['ex']]
                    for k in bad: bad[k]+=o[k]
                    B=o['board'];print(f"  {lev} day {day}: "+', '.join(f'{n} {h}' for n,h in B),flush=True)
                    if len(B)>1:
                        P.append(1+[n for n,_ in B].index('You'));W[B[0][0]]=W.get(B[0][0],0)+1
                        for n,h in B:
                            if n!='You': r=R.setdefault(n,[0,0,0]);r[0]+=1;r[1]+=h;r[2]+=h<o['hype']
            print(f'{lev}: mean hype {sum(H)/N:.0f} from {SH/N:.1f} shots; first on the scene {F/N:.1f} times a chase; bonuses changed your hype by {EC/max(1,sum(H)-EC)*100:+.1f}%; place '+(f'{sum(P)/len(P):.2f}' if P else '-')+f'; wins {W}')
            for n,r in R.items(): print(f'    {n}: out {r[0]} times, mean {r[1]/r[0]:.0f}, beaten by the player {100*r[2]//r[0]}%')
        b.close()
    n=max(1,bad['n']);print(f"cars: {n} car-steps, driving off the road {bad['off']}, sudden jumps {bad['jump']}, overlaps {bad['ovt']} lasting {bad['ov']/30:.1f} s in all, parked {100*bad['park']/n:.0f}%, stuck {100*bad['stuck']/n:.1f}%, in the air {100*bad['air']/n:.1f}%")
    print(f'script time per step (all feature hooks): mean {sum(ms)/len(ms):.3f} ms, worst chase {max(ms):.3f} ms');[print('   ',json.dumps(e)) for e in ex[:24]]
main()
