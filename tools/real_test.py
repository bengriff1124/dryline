#!/usr/bin/env python3
"""tools/real_test.py [picture folder] : is the world true to life? Sun by date, fields by season, damage by wind speed, lightning and thunder, wind.
With a folder it also takes pictures of the same places on different dates. Build first (tools/build.sh). Prints one line per check and exits with 1 if any fails."""
import sys,os,math,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PICS=sys.argv[1] if len(sys.argv)>1 else None;bad=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*k): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
def ok(name,good,info=''):
    print(('ok    ' if good else 'FAIL  ')+name,info)
    if not good: bad.append(name)
def az(v): return (math.degrees(math.atan2(v[0],-v[2]))+360)%360   # x east, z south: compass direction of the sun
def true_az(la,doy,alt):
    d=math.radians(23.45)*math.sin(2*math.pi*(doy-81)/365.25);f=math.radians(la);a=math.radians(alt);return 360-math.degrees(math.acos(max(-1,min(1,(math.sin(d)-math.sin(f)*math.sin(a))/(math.cos(f)*math.cos(a))))))
GO="""async([id,doy,lvl=1])=>{const d=dryline;d.setTier(0);d.Career.on=false;await d.Outlook.go(id,lvl,doy);for(let i=0;i<3;i++)d.storms[i]=null;d.step(.03);return{now:d.Fields.now.map(k=>[k[0],+k[2].toFixed(2)]),sun:d.U.uSun.value.toArray(),la:d.Outlook.TOWNS.find(t=>t.id===id).la,night:d.U.uNight.value}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,dpr):
        g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True).new_page();g.set_default_timeout(60000);g.on('pageerror',lambda e:(bad.append('page error'),print('PAGE ERROR',str(e)[:400])))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',lambda r:r.abort());g.add_init_script('window.dryStop=true');g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.dryline&&dryline.G');return g
    g=page(300,500,.4);E=g.evaluate
    # ----- the sun stands where it really would on that evening
    r=[]
    for id,doy in(('salina',100),('salina',170),('altus',110),('jamestown',172),('lincoln',120)):
        q=E(GO,[id,doy]);s=q['sun'];alt=math.degrees(math.asin(s[1]/math.hypot(*s)));r.append((id,doy,round(az(s)),round(true_az(q['la'],doy,alt)),q['night']))
    ok('the evening sun is in the west, and farther north in June',all(abs(a-t)<=3 and 255<a<310 for _,_,a,t,n in r),r)
    # ----- fields follow the calendar
    F=lambda id,doy:E(GO,[id,doy])['now']
    a=F('pratt',105);c=F('pratt',163);d=F('pratt',195);ok('Kansas wheat: short and green in April, tall in June, cut by mid July',a[0][0]==0 and a[0][1]<.7 and c[0]==[0,.95] and d[0][0]==1,[a[0],c[0],d[0]])
    a=F('grinnell',115);c=F('grinnell',150);d=F('grinnell',205);ok('Iowa corn: bare soil in April, low in May, over the rig in late July',a[0][0]==3 and 0<c[0][1]<1.2 and d[0]==[2,2.25],[a[0],c[0],d[0]])
    a=E("dryline.Fields.season(0,165,34)[0]+','+dryline.Fields.season(0,165,43)[0]");ok('the wheat harvest moves north with the summer',a=='1,0',a)
    ok('without a date everything is grown',E("(()=>{const d=dryline;d.begin(0);d.step(.03);return d.Fields.now.map(k=>k[2])})()")==[.95,.26,2.25,0,.36])
    # ----- damage: the EF scale for homes
    HIT="""([type,str])=>{const d=dryline;d.Career.on=false;d.begin(0);const s=d.storms[0];for(let k=1;k<3;k++)d.storms[k]=null;s.cy=0;s.g=1;const h=d.inst.house.items[0];if(!h)return'no house';d.touch(s,type,300);s.t=20;s.v=.001;const x=h.x,z=h.z;s.x=s.tor.x=x;s.z=s.tor.z=z;s.tor.d=1;s.tor.str=str;s.tor.down=true;for(let i=0;i<30;i++){s.tor.str=str;s.tor.x=x;s.tor.z=z;d.step(.04)}const q=d.Ruins.F.L[0];return[Math.round(d.Field.VMAX[type]*str*2.237),q?q.k:'']}"""
    r=E("()=>dryline.Field.VMAX.map(v=>Math.round(v*2.237))");print('      top winds, mph:',r)
    r=[E(HIT,[t,.98]) for t in range(5)];ok('a home loses its roof from about 104 mph and its walls from about 134',all((k=='')==(v<104) and (k=='flat')==(v>=134) for v,k in r) and {k for v,k in r}>={'torn','flat'},r)
    r=E("""()=>{const d=dryline,o={};for(const v of[45,50,55,62,72]){o[v]=[...new Set(Array.from({length:12},(_,i)=>{d.Rescue.F.n=i;return d.Rescue.list?d.Rescue.list(v)[i%d.Rescue.list(v).length]:'?'}))].sort().join()}return o}""");ok('only strong tornadoes ruin homes in the helping scenes',all(('home' in r[k])==(int(k)>60) for k in r),r)
    # ----- lightning: most of it stays in the cloud; thunder takes five seconds a mile
    r=E("""()=>{const d=dryline;d.Career.on=false;d.begin(0);for(let k=1;k<3;k++)d.storms[k]=null;const s=d.storms[0];let g=0,c=0;for(let i=0;i<9000;i++){s.g=1;s.st='build';s.t=5;s.x=d.P0.x+1500;s.z=d.P0.z;const f=d.U.uFl.value.toArray().slice(0,3).join();d.G.t=5;d.step(.04);if(f!==d.U.uFl.value.toArray().slice(0,3).join())d.U.uFl.value.y===520?g++:c++}return[g,c]}""");ok('more flashes inside the cloud than strikes to the ground',r[0]>25 and r[1]>r[0]*1.25,r)
    r=E("""async()=>{const d=dryline;d.G.snd=true;d.begin(0);for(let k=0;k<3;k++)d.storms[k]=null;d.Snd.init();for(let i=0;i<4;i++)d.step(.04);d.Snd.late.length=0;d.Snd.thunder(804.7);d.Snd.thunder(9000);const n=d.Snd.late.length;let t=0;while(d.Snd.late.length&&t<20){d.step(.04);t+=.04}d.Snd.thunder(3000);d.G.t=d.G.len;for(let i=0;i<30;i++)d.step(.04);return[n,+t.toFixed(1),d.G.mode,d.Snd.late.length]}""");ok('thunder: five seconds a mile, none from too far away, none after the show',r[0]==1 and 4.7<r[1]<5.4 and r[2]=='end' and r[3]==0,r)
    r=E("""()=>{const d=dryline,o={};for(const k of['home','cows']){d.Career.on=false;d.begin(0);for(let i=0;i<3;i++)d.storms[i]=null;d.P0.sp=0;d.P0.park=1;d.inp.go=0;d.P0.vx=d.P0.vz=0;d.step(.04);d.msg.q.length=0;d.Rescue.demo(k,20);let hit=0;for(let i=0;i<60&&!hit;i++){d.step(.04);if(d.msg.q.some(m=>/wire/.test(m.txt))||/wire/.test(document.getElementById('dotT').textContent))hit=1}o[k]=hit}return o}""");ok('Dot says to stay away from wires at a wreck, not among cows',r=={'home':1,'cows':0},r)
    if PICS:
        os.makedirs(PICS,exist_ok=True);g=page(960,540,1)
        for id,doy in(('pratt',105),('pratt',160),('pratt',195),('grinnell',110),('grinnell',152),('grinnell',205)):
            g.evaluate(GO,[id,doy]);g.evaluate("dryline.setTier(2);document.getElementById('hud').style.opacity=0");[g.evaluate("dryline.step(.03);dryline.render()") for _ in range(3)];g.screenshot(path=f'{PICS}/{id}_{doy}.png')
    b.close()
print('ALL GOOD' if not bad else f'{len(bad)} PROBLEMS: '+', '.join(bad));sys.exit(1 if bad else 0)
