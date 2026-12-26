#!/usr/bin/env python3
"""Is every screen full screen and usable on phones, upright and sideways? Notch and home bar insets are emulated, and the
real fonts are used when the network allows.   python3 tools/phone_test.py [picture folder] [only these sizes, like 393x852 852x393]"""
import http.server,threading,functools,os,sys,re,urllib.request
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICS=next((a for a in sys.argv[1:] if not re.fullmatch(r'\d+x\d+',a)),None);ONLY=[a for a in sys.argv[1:] if re.fullmatch(r'\d+x\d+',a)]
if PICS:os.makedirs(PICS,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT+'/dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
# name, width, height, insets top right bottom left
SIZES=[('S25 Ultra full screen',412,915,(36,0,0,0)),('S25 Ultra full screen',915,412,(0,0,0,36)),('S25 Ultra browser tab',412,785,(0,0,0,0)),('S25 Ultra browser tab',915,320,(0,0,0,0)),
 ('iPhone home screen app',393,852,(59,0,34,0)),('iPhone home screen app',852,393,(0,59,21,59)),('iPhone Safari tab',393,660,(0,0,0,0)),('iPhone Safari tab',852,343,(0,59,21,59)),
 ('iPhone SE',375,667,(20,0,0,0)),('iPhone SE Safari tab',667,331,(0,0,0,0)),('small Android',360,640,(0,0,0,0)),('small Android',640,360,(0,0,0,0)),
 ('folding phone, closed',344,882,(30,0,0,0)),('folding phone, closed',882,344,(0,0,0,30)),('smallest',320,568,(0,0,0,0)),('smallest',568,320,(0,0,0,0)),
 ('iPad',1180,820,(24,0,20,0)),('iPad',820,1180,(24,0,20,0)),('iPad mini',1133,744,(24,0,20,0)),('iPad mini',744,1133,(24,0,20,0)),('iPad Pro',1366,1024,(24,0,20,0)),('unfolded phone',829,690,(0,0,0,0))]
NEAR="const near=()=>{d.begin(0);const s=d.storms[0],P=d.P0,a=P.yaw-.3;s.x=P.x+Math.sin(a)*475;s.z=P.z-Math.cos(a)*475;d.touch(s,1,200);s.t=20;s.g=1;s.tor.d=1;s.tor.down=true;s.tor.x=s.x-15;s.tor.z=s.z+10;for(let i=0;i<30;i++)d.step(.03);d.P0.air=0};"
OPEN={'title':'d.title()','crew':'d.goCrew()','garage':"d.goGarage('crew')",'days':'d.goDays()','fore':"d.goDays();d.Outlook.mark('dodge')",'fore2':"window.DRY_MAPS={norfolk:1};d.SAVE.hype=9;d.goDays();d.Outlook.mark('norfolk');d.Outlook.choose();for(let i=0;i<40;i++)d.step(.03)",
 'hub':'d.Career.on=true;d.goHub()','shop':'d.Career.on=true;d.goShop()','guide':"d.Career.on=true;d.goHub();document.getElementById('hubGuide').click()",
 'how':"d.title();document.getElementById('bHow').click()",'mates':"d.Career.on=true;d.goHub();[...document.querySelectorAll('#hub button')].find(b=>/crew/i.test(b.textContent)&&!/rig|chaser/i.test(b.textContent)).click()",
 'drive':'near()','tray':"near();document.getElementById('bGear').click();d.step(.1)",'cam':'near();d.openCam();for(let i=0;i<20;i++)d.step(.03)','air':'near();d.openCam();for(let i=0;i<20;i++)d.step(.03);d.snap();d.step(.03)',
 'fly':"near();d.Drone.launch('sparrow');for(let i=0;i<60;i++)d.step(.05)",'rec':'near();d.Media.clip=0;d.rollClip();d.step(.1)','radar':'near();d.openRadar();d.step(.2)','pause':"near();document.getElementById('bPause').click();d.step(.01)",'end':"near();d.openCam();for(let i=0;i<8;i++)d.step(.03);d.snap();d.endAir(true);d.finish();d.step(.03)",'quiz':"document.getElementById('bQuiz').click()"}
CHECK='''([st,sr,sb,sl])=>{const W=innerWidth,H=innerHeight,o=[],nm=e=>e.id?'#'+e.id:(e.closest('[id]')?'#'+e.closest('[id]').id+' ':'')+(e.textContent.trim().slice(0,18)||e.className);
 const v=document.getElementById('view'),r=v.getBoundingClientRect();if(r.left||r.top||Math.abs(r.width-W)>.6||Math.abs(r.height-H)>.6)o.push('picture is '+[r.left,r.top,r.width,r.height]+' on '+W+'x'+H);
 if(Math.abs(v.width/v.height-W/H)>.02)o.push('picture is stretched: '+v.width+'x'+v.height);
 if(document.documentElement.scrollHeight>H+1||document.documentElement.scrollWidth>W+1)o.push('the page itself scrolls');
 for(const s of document.querySelectorAll('.scr.on')){const q=s.getBoundingClientRect();if(q.top>0||q.left>0||q.right<W||q.bottom<H)o.push('screen #'+s.id+' does not fill: '+[q.left,q.top,q.right,q.bottom].map(Math.round))}
 const vis=e=>{if(!e.getClientRects().length||e.disabled)return false;for(let q=e;q&&q.nodeType===1;q=q.parentElement){const c=getComputedStyle(q);if(c.visibility==='hidden'||+c.opacity<.05||c.pointerEvents==='none'&&q===e)return false}return true};
 const roll=(e,ax)=>{for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q)['overflow'+ax];if(/auto|scroll/.test(c)&&(ax==='Y'?q.scrollHeight>q.clientHeight+1:q.scrollWidth>q.clientWidth+1))return q}return null};
 const air=document.getElementById('air'),live=air.getClientRects().length?[air]:[...document.querySelectorAll('.scr.on')],top=live.length?live:null;
 for(const e of document.querySelectorAll('button,a[href],input:not([type=range]),#pad,.lens,#fr,#dot,#side,#nav,.fst')){if(!vis(e)||top&&!top.some(s=>s.contains(e)))continue;const y=roll(e,'Y'),x=roll(e,'X');if(y||x)e.scrollIntoView({block:'center',inline:'center'});
  const q=e.getBoundingClientRect(),n=nm(e);if(q.width<2)continue;
  if(q.left<sl-1||q.right>W-sr+1||q.top<st-1||q.bottom>H-sb+1)o.push(n+' '+(q.left<-1||q.right>W+1||q.top<-1||q.bottom>H+1?'OFF SCREEN':'under notch or home bar')+' '+[q.left,q.top,q.right,q.bottom].map(Math.round));
  if(e.matches('button,a,input,#pad,.lens')){const h=document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2);if(h&&h!==e&&!e.contains(h)&&!h.contains(e)&&!(h.closest('label')&&h.closest('label').contains(e)))o.push(n+' is covered by '+nm(h));
   if(e.matches('button:not(#pk,#lbl button)')&&Math.min(q.width,q.height)<36)o.push(n+' is small: '+Math.round(q.width)+'x'+Math.round(q.height))}
  if(e.matches('button')&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflow!=='visible')o.push(n+' text is cut off')}
 // words must stay inside their sign, a screen must be able to show its own top edge, and driving controls must not cover each other or Dot
 for(const e of document.querySelectorAll('.scr.on :is(.day,.go,.alt,.sign)')){if(!vis(e)||e.matches('.gantry'))continue;const q=e.getBoundingClientRect(),R=document.createRange();R.selectNodeContents(e);const t=R.getBoundingClientRect();if(t.height&&(t.bottom>q.bottom+2||t.top<q.top-2||t.right>q.right+2))o.push(nm(e)+' words leave their sign')}
 for(const s of document.querySelectorAll('.scr.on')){s.scrollTop=0;for(const e of s.children){const q=e.getBoundingClientRect();if(vis(e)&&q.height&&q.top<st-2&&getComputedStyle(e).position!=='absolute')o.push(nm(e)+' cannot be scrolled into view: '+Math.round(q.top))}}
 if(!top){const q=['#bRadar','#nav','#side','#bPause','#dot','#spd','#rig','#gate','#bGear','#fTray','#pad','#bVid','#bCam','#bDrift','#bGo','#recX','#bCamX','#shut','.fTop','#fPause','#fSay'].map(k=>document.querySelector(k)).filter(e=>e&&vis(e)).map(e=>{const r=e.getBoundingClientRect(),d=e.id==='bCam'||e.id==='recX'?r.width*.16:0;return[e.id||e.className,r.left+d,r.top+(d?r.height*.07:0),r.right-d,r.bottom-(d?r.height*.07:0)]}).filter(r=>r[3]-r[1]>2);
  // the gear button sits in the empty corner of the shifter: a finger on each letter must hit the shifter, and one anywhere on the button must hit the button
  const corner=(G,B)=>{const hit=(R,x,y,id)=>{const e=document.elementFromPoint(R[1]+(R[3]-R[1])*x,R[2]+(R[4]-R[2])*y);return!!(e&&e.closest('#'+id))};return hit(G,.5,.24,'gate')&&hit(G,.15,.76,'gate')&&hit(G,.85,.76,'gate')&&[[.5,.5],[.1,.1],[.5,.9],[.9,.5]].every(p=>hit(B,...p,'bGear'))};
  for(let a=0;a<q.length;a++)for(let b=a+1;b<q.length;b++){const A=q[a],B=q[b],x=Math.min(A[3],B[3])-Math.max(A[1],B[1]),y=Math.min(A[4],B[4])-Math.max(A[2],B[2]);if(x>4&&y>4&&!(A[0]==='fTray'&&['bVid','bCam'].includes(B[0]))&&!(A[0]==='gate'&&B[0]==='bGear'&&corner(A,B)))o.push(A[0]+' and '+B[0]+' overlap by '+Math.round(x)+'x'+Math.round(y))}}
 return o}'''
fonts={}
def font(r):
    u=r.request.url
    try:
        if u not in fonts:q=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':r.request.headers.get('user-agent','')}),timeout=15);fonts[u]=(q.read(),q.headers['Content-Type'])
        r.fulfill(body=fonts[u][0],content_type=fonts[u][1],headers={'Access-Control-Allow-Origin':'*'})
    except Exception:r.abort()
bad=0
def tell(size,scene,L):
    global bad;bad+=len(L)
    for l in L:print(f'BAD  {size} {scene}: {l}',flush=True)
ran=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for name,w,h,ins in SIZES:
        if ONLY and f'{w}x{h}' not in ONLY:continue
        ran+=1
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(120000);size=f'{w}x{h}';g.on('pageerror',lambda e:tell(size,'',['page error '+str(e)[:300]]))
        g.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/tools/three.min.js',content_type='application/javascript'));g.route('**fonts.g*/**',font)
        cd=c.new_cdp_session(g)
        inset=lambda i:cd.send('Emulation.setSafeAreaInsetsOverride',{'insets':dict(top=i[0],right=i[1],bottom=i[2],left=i[3])})
        inset(ins);g.add_init_script("window.dryStop=true;try{localStorage['dryline.v1']=JSON.stringify({career:{v:1,cash:3000,hype:60000,earned:9000,show:9,gear:{cam:1},hires:3,fav:0,last:null,tier:2}})}catch(e){}")
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.evaluate('dryline.setTier(0)');g.evaluate('document.fonts.ready.then(()=>0)');n0=bad
        for scene,js in OPEN.items():
            try:g.evaluate("()=>{const d=dryline;d.Career.on=false;d.G.on=false;%s%s;d.render()}"%(NEAR,js))
            except Exception as e:tell(size,scene,['could not open: '+str(e)[:200]]);continue
            g.wait_for_timeout(700);tell(size,scene,g.evaluate(CHECK,list(ins)))
            if PICS:g.evaluate('dryline.render()');g.screenshot(path=f'{PICS}/{size}_{scene}.png')
        if min(w,h)>=600: # a tablet is held by the middle of its sides: the thumbs must reach, at every setting
            for lift,lo,hi in((0,0,.2),(2,.36,.6),(1,.3,.5)):
                for scene,ids in(('drive',['pad','bGo']),('cam',['shut']),('fly',['st_l','st_r']),('rec',['recX'])):
                    g.evaluate("()=>{const d=dryline;if(d.Drone.on)d.Drone.stop?.();d.G.on=false;d.SAVE.lift=%d;d.resize();%s%s}"%(lift,NEAR,OPEN[scene]));g.wait_for_timeout(200);L=g.evaluate(CHECK,list(ins))
                    if scene!='rec':L+=[f'{i} is {q:.0%} up the screen' for i,q in g.evaluate("a=>a.map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[i,1-(r.top+r.bottom)/2/innerHeight]})",ids) if not lo<=q<=hi]
                    tell(size+' controls '+['low','middle','high'][lift],scene,L)
                    if PICS:g.evaluate('dryline.render()');g.screenshot(path=f'{PICS}/{size}_{scene}_{lift}.png')
        # turn the phone over on the busiest screens: everything has to follow
        for scene in('drive','cam','pause','garage'):
            g.evaluate("()=>{const d=dryline;d.G.on=false;%s%s}"%(NEAR,OPEN[scene]));t,r,bo,l=ins
            back=(l or r,0,bo and 34,0) if w>h else (0,t if bo else 0,bo and 21,t if t>20 else 0)
            g.set_viewport_size({'width':h,'height':w});inset(back);g.wait_for_timeout(450);g.evaluate('dryline.step(.03);dryline.render()')
            tell(size+' turned',scene,g.evaluate(CHECK,list(back)));g.set_viewport_size({'width':w,'height':h});inset(ins);g.wait_for_timeout(300)
        if w>h and ins[3] and not ins[1]:
            g.evaluate("()=>{const d=dryline;d.G.on=false;%s%s}"%(NEAR,OPEN['cam']));o=(ins[0],ins[3],ins[2],0);inset(o);g.evaluate("dispatchEvent(new Event('orientationchange'))");g.wait_for_timeout(700);tell(size+' other way round','cam',g.evaluate(CHECK,list(o)))
        print(f'{size} {name}:','ok' if bad==n0 else f'{bad-n0} problems',flush=True);c.close()
    b.close()
if not ran:sys.exit('NO SUCH SIZE, nothing was tested')
print(f'{ran} sizes,','all good' if not bad else f'{bad} PROBLEMS');sys.exit(bool(bad))
