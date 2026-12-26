// ===== Game state =====
const G={mode:'title',on:false,day:0,crew:0,t:0,len:300,hype:0,streak:0,streakT:0,ask:null,askN:0,shots:[],target:null,userTarget:false,snd:true,mus:true,slow:1,vel:false};
let SAVE={hype:0,best:{},crew:0,snd:true,mus:true};
// who is playing on this device: {cur:id, list:{id:{n,best:[4],star,t}}}. Without a player the save is the guest's.
let PLAYERS={cur:'',list:{}};try{const p=JSON.parse(localStorage.getItem('dryline.players')||'null');if(p&&p.list)PLAYERS=p}catch(e){}
const saveKey=()=>PLAYERS.cur?'dryline.v1.'+PLAYERS.cur:'dryline.v1';
try{Object.assign(SAVE,JSON.parse(localStorage.getItem(saveKey())||'{}'))}catch(e){}
Object.assign(G,{crew:SAVE.crew|0,snd:SAVE.snd!==false,mus:SAVE.mus!==false});
const save=()=>{Object.assign(SAVE,{crew:G.crew,snd:G.snd,mus:G.mus});try{localStorage.setItem(saveKey(),JSON.stringify(SAVE))}catch(e){}if(typeof Family!=='undefined')Family.dirty()};
const P0={x:0,z:0,y:0,yaw:Math.PI/2,sp:0,vx:0,vz:0,steer:0,hp:1,roll:0,pitch:0,tw:0,air:0,drift:0,shopT:0,close:0,road:null};
const inp={l:0,r:0,ana:0,down:0,back:0,hand:0,drift:0,go:0};
let rig=null,cars=[];
const crew=()=>geared(CREW[G.crew]);

// ===== Sound, all synthesised =====
const Snd=(()=>{let tires,tread,spray,skid;let A,M,N,eng,o1,o2,lp,wind,windF,roar,rain,mg,sir,sirG,hum0=null,on=false,mt=0,beat=0;
  const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n};
  const loop=(type,f,q,to)=>{const s=A.createBufferSource();s.buffer=N;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);const n=g(0,to);b.connect(n);s.start();return[n,b]};
  const init=()=>{if(A)return;try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    const c=A.createDynamicsCompressor();c.connect(A.destination);M=g(.7,c);N=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=N.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.6+w*.4;d[i]=b*1.6}
    lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;eng=g(0,M);lp.connect(eng);o1=A.createOscillator();o2=A.createOscillator();o1.type='sawtooth';o2.type='square';o1.connect(lp);const h=g(.5,lp);o2.connect(h);o1.start();o2.start();
    [wind,windF]=loop('bandpass',700,.6,M);[roar]=loop('lowpass',130,.8,M);[rain]=loop('highpass',2600,.3,M);mg=g(.0,M);
    [tires,tread]=loop('bandpass',400,.7,M);
    [spray]=loop('highpass',1700,.6,M);
    [skid]=loop('bandpass',1150,2,M);
    sir=A.createOscillator();sir.type='triangle';sirG=g(0,M);const sl=A.createBiquadFilter();sl.type='lowpass';sl.frequency.value=900;sir.connect(sl);sl.connect(sirG);sir.start();on=true};
  const note=(f,t,d,v,type='triangle',to=M,f2)=>{if(!on)return;const o=A.createOscillator(),n=g(0,to);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(v,t+.008);n.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(n);o.start(t);o.stop(t+d+.02)};
  const hit=(t,d,v,type,f,to=M,f2)=>{if(!on)return;const s=A.createBufferSource();s.buffer=N;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);const n=g(0,to);n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(n);s.start(t,Math.random());s.stop(t+d+.02)};
  let late=[];const boom=D=>{const t=now(),f=cl(D/4800),v=cl(1-D/4000,.07,1);if(D<500)hit(t,.18,v*.6,'highpass',900);hit(t,2.4+f*2.6,v*.95,'lowpass',mix(260,120,f),M,mix(60,38,f))};
  const now=()=>A.currentTime;const set=(p,v,k=.08)=>p.setTargetAtTime(v,A.currentTime,k);
  // a small driving loop: minor pulse bass, hats and a plucked line
  const BAR=[45,45,41,43],ARP=[0,7,12,15,12,7,10,7];
  const music=()=>{if(!on||!G.mus||!G.snd||A.state!=='running')return;const st=60/126/4;if(mt<now()-.3)mt=now()+.05;while(mt<now()+.25){const s=beat%16,r=BAR[(beat>>4)%4],f=m=>440*Math.pow(2,(m-69)/12);
      if(s%4===0)note(130,mt,.16,.5,'sine',mg,42);if(s%8===4)hit(mt,.13,.24,'highpass',1500,mg);if(s%2)hit(mt,.035,.09,'highpass',7000,mg);
      if(s%4!==0)note(f(r-12),mt,.16,.2,'sawtooth',mg);if((beat>>6)%2&&s%2===0)note(f(r+12+ARP[(s/2+(beat>>4))%8]),mt,.22,.075,'square',mg);beat++;mt+=st}};
  return{init(){init();if(A&&A.state!=='running')A.resume()},pause(){A&&A.suspend()},
    tick(d){if(!on)return;if(!G.on||G.mode==='end')late=[];else if(!d.menu)for(let i=late.length-1;i>=0;i--)if(late[i].at<=U.uT.value)boom(late.splice(i,1)[0].D);set(M.gain,G.snd?.7:0);if(!G.snd)return;const drive=G.on&&!d.menu;const sp=Math.abs(d.sp);const gr=sp<14?sp/14:((sp-14)%15)/15;const rp=drive?48+gr*62+sp*.35+(d.boost?26:0):40;
      set(o1.frequency,rp,.05);set(o2.frequency,rp*.502,.05);set(lp.frequency,260+gr*500+(d.boost?900:0));set(eng.gain,drive?.085+.03*gr:0);
      set(wind.gain,drive?cl(sp/75)*.13:.03,.2);set(windF.frequency,380+sp*11);set(roar.gain,d.roar*1.5,.3);set(rain.gain,d.rain*.13,.3);set(mg.gain,G.mus?(drive?.34:.24):0,.3);
      // Reuse three filtered noise loops. Tire sound follows wheel contact,
      // while the existing weather layer continues when the rig stops.
      const roll=drive&&P0.air<=0?cl(sp/27):0;
      const loose=cl(P0.rough||0);
      set(tires.gain,roll*(.027+.115*loose),.12);
      set(tread.frequency,240+sp*7+loose*480,.11);
      set(spray.gain,roll*cl(d.rain||0)*.14*(1-.65*loose),.18);
      set(skid.gain,roll*cl((Math.abs(P0.slip||0)-1.5)/7)*.095*(1-.7*loose),.06);
      set(sirG.gain,d.siren*.05,.6);set(sir.frequency,420+150*(.5+.5*Math.sin(now()*.75)),.1);music()},
    // Five seconds for each mile on the radar, as in the lessons. It waits on the clock of the world, so that it stops with a pause and never rolls into a menu.
    // Near thunder cracks; far thunder is a low, long rumble; past six miles there is none.
    thunder(D){if(on&&D<4800&&late.length<12)late.push({at:U.uT.value+D/161,D})},
    get late(){return late},
    hum(f,v){if(!on||!(f||hum0))return;if(!hum0){const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=1500;hum0={g:g(0,M),o:[1,1.012,2.02].map(k=>{const o=A.createOscillator();o.type='sawtooth';o.connect(l);o.start();return[o,k]})};l.connect(hum0.g)}if(f)for(const[o,k]of hum0.o)set(o.frequency,f*k,.06);set(hum0.g.gain,v,.1)}, // drone propellers
    shut(){if(!on)return;const t=now();hit(t,.05,.6,'highpass',2500);hit(t+.09,.06,.5,'highpass',1800)},
    win(n){if(!on)return;const t=now()+.12;[0,4,7,12,16].slice(0,n).forEach((k,i)=>note(523*Math.pow(2,k/12),t+i*.085,.32,.2))},
    bad(){if(!on)return;note(200,now(),.3,.2,'square',M,110)},crash(v=1){if(!on)return;hit(now(),.35,.8*v,'lowpass',900,M,120);note(90,now(),.2,.5*v,'square',M,40)},
    ice(){if(on)hit(now(),.035,rnd(.1,.35),'bandpass',rnd(1800,4200))},tick2(){if(on)note(880,now(),.06,.12)},alert(){if(!on)return;const t=now();for(let i=0;i<3;i++){note(853,t+i*.22,.14,.13,'square');note(960,t+i*.22,.14,.13,'square')}},near(){if(on)hit(now(),.3,.4,'bandpass',500,M,1600)}}})();

// ===== Host messages, asks and hype =====
let msg={t:0,q:[]};
const lineOf=(k,s)=>{const l=pick(LINES[k]);return typeof l==='function'?l(s):l};
function say(txt,cls='talk',d=3.6,o={}){msg.q.push({txt,cls,d,...o})}
// One line at a time. p: 3 danger, 2 storm news and tips, 1 crew, rivals and lessons. Lines that waited too long are dropped, and time stands still while the strip is hidden.
function stepMsg(dt){
  if(G.mode!=='drive'&&G.mode!=='fly')return;const now=K.t;
  for(const m of msg.q){m.at??=now;m.p??=m.cls==='warn'?3:m.who?1:2}
  msg.q=msg.q.filter((m,i)=>now-m.at<(m.ttl||(m.p>2?10:m.p>1?9:6))&&!(m.ev&&msg.q.some((n,j)=>j>i&&n.ev===m.ev)));
  msg.t-=dt;msg.age=(msg.age||0)+dt;const hot=msg.q.some(m=>m.p>2);if(msg.t>0&&!(hot&&msg.cur&&msg.cur.p<3&&msg.age>1.2))return;
  let n=null;for(const m of msg.q)if(!n||m.p>n.p)n=m;
  if(n&&n.p<2&&(msg.rest=(msg.rest||0)-dt)>0)n=null;
  if($('hud').classList.contains('asking')&&!(n&&n.p>2))return; // a crew question has the slot
  const e=$('dot');if(n){msg.q.splice(msg.q.indexOf(n),1);e.className='';void e.offsetWidth;e.className=n.cls;$('dotT').textContent=n.txt;$('dotB').textContent='';msg.t=n.d;msg.age=0;msg.rest=5;msg.cur=n}
  else if(msg.cur!=='ask'){msg.cur='ask';msg.t=0;e.className='';showAsk()}}
const showAsk=()=>{$('dotT').textContent=G.ask?G.ask.t:'';$('dotB').textContent=G.ask?'+'+G.ask.b:''};
function newAsk(){const have=k=>storms.some(s=>s&&s.st===k);let l=ASKS.filter(a=>a!==G.ask);if(!have('rot'))l=l.filter(a=>a.k!=='wall');G.ask=G.askN===0?ASKS[0]:pick(l);G.askN++;msg.cur=null}
function hype(n){G.hype+=Math.round(n)}
function pop(t){const e=$('pop');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}
function ev(k,s){
  if(k==='down'){const D=Math.hypot(s.x-P0.x,s.z-P0.z);if(D<3200){say(lineOf('down',s),'warn',4.2,{ev:s.id});Snd.alert();if(!G.userTarget)G.target=s.k}}
  else if(k==='spawn')say(lineOf('spawn',s),'talk',3.6,{ev:s.id});else if(k==='lift'){if(G.target===s.k)G.userTarget=false;say(lineOf('lift',s),'talk',3.6,{ev:s.id})}
  Mods.run('storm',k,s)
}

// ===== Driving =====
function place(day,way=0){ // way: 0 east, 1 west, 2 north, 3 south
  const d=DAYS[day];G.day=day;AMP=d.amp;U.uAmp.value=AMP;Roads.load(day);
  const o=Roads.start(way,(G.runs|0)+day*3),X=o.ax==='x',dir=X?(way%2?-1:1):way===3||way===1?1:-1;P0.x=X?o.t:rx(o.k,o.t)-4*dir;P0.z=X?rz(o.k,o.t)+4*dir:o.t;P0.yaw=Roads.yaw(o.ax,o.k,o.t,dir);Object.assign(P0,{park:0,neutral:0,reverse:0,assist:1,tn:null,cap:1e9,braking:0,hold:0,calm:0,rough:0,bump:0,inDitch:0,slip:0,hail:0,hs:0,sp:0,vx:0,vz:0,steer:0,hp:1,roll:0,pitch:0,air:0,drift:0,shopT:0,tw:0});P0.y=hgt(P0.x,P0.z);P0.endCap=1e9;P0.pref=null;
  applyLook(day);
  storms.length=0;for(let k=0;k<3;k++)storms[k]=null;gone.clear();populate(P0.x,P0.z);cars.forEach(c=>scene.remove(c.m));cars.length=0;
}
function setRig(){if(rig)scene.remove(rig);rig=makeRig(crew().id)}
// ----- tyres and steering -----
const gripOf=(c,r)=>(r.onAny?(r.gravel?13.5*(1+.12*(c.awd||0)):18):8.5*(1+.3*(c.awd||0)))*mix(.88,1.14,cl((c.turn-1.05)/.4))*(c.gx||1)*(1-.16*(P0.core||0)); // sideways grip in m/s2
// The next crossing road ahead, and the leg we would take by turning to side sd (-1 left, 1 right)
function turnAhead(k,sd,look){
  const r=k.road,X=r.ax==='x',h=Roads.heading(r),dir=h<2?1:-1,b=Math.round((X?k.x:k.z)/S);let t=null;
  for(let q=b-1;q<=b+1;q++){const i=X?r.k:q,j=X?q:r.k;if(!Roads.exit(i,j,(h+(sd>0?1:3))%4))continue;const c=cross(i,j),a=(X?c.x-k.x:c.z-k.z)*dir;if(a>-7&&a<look&&(!t||a<t.a))t={a,q,c}}
  return t&&{ax:X?'z':'x',k:t.q,s:X?dir*sd:-dir*sd,c:t.c,sd,go:false,t:0,ahead:t.a}}
const advancedDrive=()=>!!(Career.on?(SAVE.careerDriving??SAVE.advancedDrive):SAVE.advancedDrive);
// ----- how much the rig helps: Driving settings. Each mode has its own normal, and every part can be changed -----
// lane and pull: 0 off, 1 light, 2 normal, 3 strong. turn and brake: 0 off, 1 on.
const HELP0=[{lane:2,pull:2,turn:1,brake:1},{lane:0,pull:0,turn:0,brake:0}];
const helpOf=()=>{const m=+advancedDrive();return{...HELP0[m],...(SAVE.help||{})[m]}};
const driveHelp=()=>{const h=helpOf(),i=v=>Math.min(3,Math.max(0,v|0));return{L:[0,.5,1,1.4][i(h.lane)],man:[0,.2,.35,1][i(h.lane)],leave:[0,.4,.8,1.8][i(h.lane)],P:[0,.5,1,1.5][i(h.pull)],turn:!!h.turn,brake:!!h.brake}};
const slide=()=>(inp.drift||inp.hand)&&G.mode==='drive';
function steer(dt,c,k,r,st,f){ // returns the new forward speed
  const on=r.onAny,af=Math.abs(f),G0=gripOf(c,r),ym=Math.min(af/6.2,c.turn*1.15,G0*(1+.75*k.drift)/Math.max(af,3)),s2=Math.sign(k.steer)*Math.pow(Math.abs(k.steer),1.35);
  // Yield to deliberate steering, then ramp help back in after a field crossing.
  const H=driveHelp(),{L,P}=H,B=c.brk||1;
  if(!L&&!P&&!H.turn&&!H.brake||k.reverse||k.park||k.neutral||f<0){
    k.tn=null;k.cap=k.endCap=1e9;k.settle=k.hold=k.idle=k.assist=0;k.pref=null;
    if(!k.park)k.yaw+=s2*ym*Math.sign(f)*dt;
    return f
  }
  const manual=Math.abs(st)>.7&&(k.hold||0)>H.man&&!k.calm;
  const target=manual||k.drift>.45||Math.abs(r.d)>r.hw+4?0:1;
  k.assist=((k.assist??1)-target)*Math.exp(-dt*(target?3:6))+target;
  const toward=(want,q,m=1)=>{k.yaw+=cl(angd(k.yaw,want)*q,-ym*m,ym*m)*dt};
  const inLane=Math.abs(r.d)<r.hw+(P?3.5:.5)&&Math.abs(r.e)<.62&&f>5;k.settle=0;
  // keep to the road: the wheel shifts you across it, bends are read a moment ahead, and the edges push back
  const lane=(st,s2)=>{const m=mix(.3,.1,cl(af/60)),th=angd(r.a,k.yaw),lim=r.hw-1.6,nxt=r.lat+(th*af+(k.slip||0)*.6)*(Math.abs(th)/(2*ym)+.16);
    let o=Math.abs(st)<.12?cl((r.hw*.48-r.lat)*.018,-.14,.14):s2*m;const over=Math.max(Math.abs(r.lat),nxt*Math.sign(r.lat))-lim;if(over>0){const b=-Math.sign(r.lat)*cl(.02+over*.06,0,.24)*L;o=mix(o,r.lat>0?Math.min(o,b):Math.max(o,b),cl(over/2))}
    const q=af*.22,an=Roads.yaw(r.ax,r.k,r.ax==='x'?k.x+Math.sin(r.a)*q:k.z-Math.cos(r.a)*q,1);const help=k.tn?1:k.assist*Math.min(1,L);k.yaw+=s2*ym*dt*(1-help);toward(r.a+angd(2*r.a,2*an)/2+o,4*help,1.15*help);k.settle=help>.5};
  k.hold=Math.abs(st)>.7&&st*(k.hs0||st)>0?(k.hold||0)+dt:0;k.hs0=st;k.calm=Math.max(0,(k.calm||0)-dt);
  // the road itself bends or ends at the crossing ahead: take the only way on, or the side the player or the guide wants, without being asked
  if(Math.abs(st)>.4)k.pref={sd:Math.sign(st),t:1.6};else if(k.pref&&(k.pref.t-=dt)<0)k.pref=null;
  k.endCap=1e9;if((H.turn||H.brake)&&inLane&&!(k.calm>0)&&(!k.tn||!k.tn.auto&&!k.tn.go&&!k.tn.u)){const n=Roads.ahead(r,k.x,k.z,0);
    if(n&&!n.on&&n.a<45+af*2.1){const g=route.turn&&route.turn.d<n.a+60?route.turn.k:'';
      if(!n.l&&!n.r){k.endCap=Math.sqrt(60+30*Math.max(0,n.a-22));if(H.turn&&n.a<24&&af<12)k.tn={u:1,auto:1,sd:k.pref?k.pref.sd:r.lat>0?-1:1,a0:r.a,t:0}} // a dead end: turn around
      else if(H.turn){const s0=storms[G.target],sd=!n.l?1:!n.r?-1:k.pref?k.pref.sd:g==='r'?1:g==='l'?-1:s0&&Math.sin(angd(r.a,Math.atan2(s0.x-k.x,-(s0.z-k.z))))<0?-1:1,t=turnAhead(k,sd,60+af*2.1);if(t){t.auto=n.l&&n.r?2:1;k.tn=t}}}}
  // 1. a corner: hold the wheel over near a crossing and the rig brakes, turns in and lines up with the new road
  if(H.turn&&!k.tn&&Math.abs(st)>.5&&inLane&&!(k.calm>0)){const rt=route.turn&&route.turn.k===(st>0?'r':'l')&&route.turn.d<90+af*2.4;k.tn=turnAhead(k,Math.sign(st),rt?70+af*2.2:22+af*1.15)}
  // coming in off a field: pick up the road instead of shooting across it, unless the player steers the other way
  if(P>=1&&!k.tn&&!inLane&&f>5&&k.drift<.5&&Math.abs(r.e)<1.05&&Math.abs(r.d)<r.hw+4*P+af*Math.sin(Math.abs(r.e))*.7){const e=angd(k.yaw,r.a),closing=r.lat*Math.sin(angd(r.a,k.yaw))<0||Math.abs(r.d)<r.hw+1;if(closing&&(Math.abs(st)<.15||e*st>0)){const X=r.ax==='x';k.tn={ax:r.ax,k:r.k,s:X?(Math.sin(r.a)>0?1:-1):(Math.cos(r.a)>0?-1:1),c:{x:k.x,z:k.z},sd:0,go:true,t:0,join:Math.abs(e),by:Math.sign(e),no:0}}}
  if(k.tn&&k.tn.join!==undefined){const T=k.tn;T.no=st*T.by<-.5?T.no+dt:0;if(T.no>.2){k.tn=null;k.cap=1e9}} // steering away breaks out of it
  // Approach the road gently without committing to an automatic turn.
  if(P&&!k.tn&&!inLane&&f>5&&k.drift<.45&&Math.abs(st)<.12&&Math.abs(r.e)<1.05){
    const reach=r.hw+4+af*Math.abs(Math.sin(r.e))*.7;
    if(Math.abs(r.d)<reach&&r.lat*Math.sin(angd(r.a,k.yaw))<0){
      const weight=cl((reach-Math.abs(r.d))/Math.max(4,reach-r.hw));
      toward(r.a,2.4*weight*Math.min(1,P),.85*weight*Math.min(1,P));return f
    }
  }
  if(H.turn&&!k.tn&&route.turn&&route.turn.k==='u'&&Math.abs(st)>.6&&inLane&&!(k.calm>0))k.tn={u:1,sd:Math.abs(r.lat)>1?-Math.sign(r.lat):Math.sign(st),by:Math.sign(st),a0:r.a,t:0}; // swing toward the wide side of the road
  const T=k.tn;if(T&&T.u){ // the guide wants you to turn around: slow right down and swing it within the road
    T.t+=dt;k.cap=7.5;if(af<9.5||T.t>4)k.yaw+=T.sd*ym*1.6*dt;else lane(0,0);const left=Math.abs(angd(k.yaw,T.a0+Math.PI));if(left<.4||T.t>7||!T.auto&&(st*T.by<-.5||Math.abs(st)<.2&&left>2.2)){k.tn=null;k.cap=1e9;k.calm=.7;k.hold=0}return f}
  if(T){T.t+=dt;const X=T.ax==='x',vc=Math.sqrt(T.join?G0*r.hw*1.5/(1-Math.cos(Math.max(.2,T.join))):G0*(r.gravel?25:27))*(slide()?1.3:1),dv=[Math.sin(r.a),-Math.cos(r.a)];
    if(!T.go){const a=(T.c.x-k.x)*dv[0]+(T.c.z-k.z)*dv[1],Rc=vc*vc/G0,room=Math.max(4,a-Rc);T.ahead=a;k.cap=Math.sqrt(vc*vc+2*20*B*Math.max(0,room-4));if(a<Rc*.92+2+Math.max(0,af-vc)*.35)T.go=true;
      // far too fast and already there: carry on straight rather than fly into the field
      if(T.go&&a<Rc*.55&&af>vc*1.75){k.tn=null;k.cap=1e9;k.calm=.9;k.hold=0;if(inLane)lane(0,0);return f}
      
      if(T.auto?st*T.sd<-.4:Math.abs(st)<.2||st*T.sd<0)T.off=(T.off||0)+dt;else T.off=0;
      if(!T.go&&T.off>(T.auto===1?.8:.12)){k.tn=null;if(T.auto===1)k.calm=1.2}} // at a T the wheel picks the other side; at a bend it takes a firm hold to drive off
    if(k.tn&&T.go){k.cap=vc;const hw1=hw(T.k,T.ax,(X?T.c.x:T.c.z)+T.s*20)||r.hw,al=Math.max(0,(X?k.x-T.c.x:k.z-T.c.z)*T.s)+11+af*.34,u=(X?T.c.x:T.c.z)+T.s*al,ln=hw1*.46*T.s,tx=X?u:rx(T.k,u)-ln,tz=X?rz(T.k,u)+ln:u;
      toward(Math.atan2(tx-k.x,-(tz-k.z)),6,1.55);const ta=Roads.yaw(T.ax,T.k,u,T.s);
      if(Math.abs(angd(k.yaw,ta))<.14||T.t>9||!T.auto&&(T.t>5||st*T.sd<-.5)){k.tn=null;k.calm=.7;k.hold=0}}
    if(k.tn){if(!T.go&&inLane)lane(0,0);return f}}
  k.cap=1e9;
  // 2. on the road: the wheel picks your place on it, and the edges push back unless you really mean to leave
  const free=!L||k.hold>H.leave&&!(k.calm>0)||k.drift>.45||!H.turn&&Math.abs(st)>.5&&!!turnAhead(k,Math.sign(st),12+af*.9); // without automatic turns the lane lets go at a crossing
  if(inLane&&!free){lane(st,s2);return f}
  // 3. free driving, in the fields or sliding: real grip, so a wide fast turn or a slow tight one
  k.yaw+=s2*ym*(1+.35*k.drift)*(f<0?-1:1)*dt;if(Math.abs(s2)>.5&&af>24)f-=(af-22)*.34*Math.abs(s2)*dt;
  // coming back to a road: straighten up on it
  const e=angd(k.yaw,r.a);if(Math.abs(r.d)<r.hw+2&&Math.abs(r.e)<.36&&(Math.abs(st)<.12||e*st>0)&&k.drift<.45){k.hold=0;k.calm=.5}
  else if((Math.abs(r.d)<r.hw?L:P)&&Math.abs(st)<.12&&Math.abs(r.d)<r.hw+16&&Math.abs(r.e)<.7&&f>4)toward(r.a+cl((r.hw*.48-r.lat)*.024,-.3,.3),2.2,.7);
  // out in a field with nobody steering: curve back to the nearest road, unless the rig is pointed at a storm close by
  else if((k.idle=Math.abs(st)<.12&&f>4?(k.idle||0)+dt:0)>1.1/(P||1)&&P&&Math.abs(r.d)<240&&!storms.some(o=>{if(!o)return false;const q=o.tor||o,x=q.x-k.x,z=q.z-k.z;return Math.hypot(x,z)<900&&Math.abs(angd(k.yaw,Math.atan2(x,-z)))<.4}))toward(r.a+cl((r.hw*.48-r.lat)*.014,-.8,.8),1.6*P,.6*P);
  return f}
function stepCar(dt){
  const c=crew(),k=P0,B=c.brk||1,sus=c.sus||0;
  if(k.air>0)return toss(dt);
  let st=G.mode==='cam'?0:cl(inp.r-inp.l+inp.ana,-1,1);k.steer+=(st-k.steer)*(1-Math.exp(-dt*(Math.abs(st)>Math.abs(k.steer)?mix(9,5.5,cl(Math.abs(k.sp)/60)):12)));if(Math.abs(k.steer)<.01)k.steer=0;
  const r=k.road=roadAt(k.x,k.z,k.yaw),on=r.onAny,fx=Math.sin(k.yaw),fz=-Math.cos(k.yaw);
  
  let f=k.vx*fx+k.vz*fz,l=k.vx*-fz+k.vz*fx; // forward and rightward speed
  if(Math.abs(f)<1e-6)f=0;
  // Keyboard only. Keep braking until stationary, even while steering.
  const down=inp.down&&G.mode==='drive'&&!k.park;
  if(down&&!k.reverse&&!inp.go&&!slide()&&stopped()){
    setPark(false);k.reverse=1;k.vx=k.vz=f=l=0
  }
  // A forward press brakes out of reverse before applying power.
  if(k.reverse&&!down&&inp.go&&!inp.back&&!slide()&&G.mode==='drive'&&Math.hypot(k.vx,k.vz)<.22){
    k.reverse=0;k.vx=k.vz=f=l=0
  }
  const gas=!(advancedDrive()&&slide())&&(k.reverse?(inp.back||down)&&!inp.go&&!slide():!down&&(inp.go||G.cruise)&&(!inp.drift||Math.abs(st)>.25&&f>12))&&G.mode==='drive'&&!k.park&&!k.neutral;k.gas=gas;
  const drifting=slide()&&(!advancedDrive()||inp.hand&&!inp.drift)&&Math.abs(st)>.25&&f>12;k.drift+=((drifting?1:0)-k.drift)*(1-Math.exp(-dt*(drifting?8:3.5)));
  // what is under the tyres: 0 road, 1 loose shoulder, 2 ditch and field
  const edge=Math.abs(r.d)-r.hw,bed=on?0:edge<2.4?1:2;k.rough=(k.rough||0)+((bed===2?1:bed?.45:r.gravel?.22:0)-(k.rough||0))*(1-Math.exp(-dt*7));
  let vm=c.v*(bed===2?c.off:bed===1?mix(c.off,1,.55):r.gravel?mix(.86,.98,c.off):1);if(G.mode==='cam')vm*=.7;
  // corner speed: set by the turn we are making, or by the guide's next turn
  let cap=k.tn?k.cap||1e9:1e9;if(on&&!k.tn&&G.mode==='drive'&&route.turn&&route.turn.k!=='u'&&route.at){const d=route.turn.d-Math.hypot(k.x-route.at.x,k.z-route.at.z);if(d>-4&&d<190)cap=Math.sqrt((r.gravel?420:640)+2*13*B*Math.max(0,d-28))}
  cap=Math.min(cap,k.endCap||1e9);
  if(on&&!k.tn&&f>18){const X=r.ax==='x',t=X?k.x:k.z,q=(X?Math.sin(r.a):-Math.cos(r.a))>0?1:-1,b=Math.abs(Roads.slope(X?0:1,r.k,t+q*75)-Roads.slope(X?0:1,r.k,t+q*25))/50;if(b>.002)cap=Math.min(cap,Math.sqrt(gripOf(c,r)*.75/b))} // ease off for a tight bend
  if(bed===2&&!k.inDitch){k.inDitch=1;if(f>16){const h=cl(f/60);f*=1-.13*h*(1.25-c.off)*(1-sus);k.shake=Math.max(k.shake||0,(.35+h*.5)*(1-sus*.7));k.bump=1;Snd.crash(.22+.3*h);if(G.on)hurt(.03*h*(1-c.arm)*(1-sus))}}else if(bed===0)k.inDitch=0;
  if(!helpOf().brake)cap=Infinity;
  // k.park: the parking brake. The rig stops and stays stopped until the player drives on.
  if(k.park){const b=(on?24:13)*B*dt;f=Math.abs(f)<=b?0:f-Math.sign(f)*b;if(Math.abs(f)<3)l=Math.abs(l)<.01?0:l*Math.exp(-dt*7);k.braking=1}
  // Stop before changing direction. Reverse requires the pedal and has no cruise.
  else if(k.neutral){
    k.braking=!!slide();
    const drag=k.braking?(on?30:15)*B:(on?1.2:5);
    f=Math.sign(f)*Math.max(0,Math.abs(f)-drag*dt);
  }
  else if(k.reverse||f<0){
    const stop=slide()||f>0||!k.reverse||!gas;
    k.braking=!!(slide()||f>0||inp.go);
    if(stop)f=Math.sign(f)*Math.max(0,Math.abs(f)-(k.braking?(on?24:13)*B:8)*dt);
    else f=Math.max(-9,f-(on?7:4)*dt);
  }
  else if(down){k.braking=1;f=Math.max(0,f-(on?30:15)*B*dt)}
  else if(slide()&&!drifting&&(advancedDrive()||!(f<=12&&Math.abs(st)>.25&&(k.drift>.2||k.tn)))){k.braking=1;f=Math.max(0,f-(on?30:15)*B*dt)}
  else if(f>cap){f=Math.max(cap,f-Math.min((on?(k.tn?42:26):16)*B,6+(f-cap)*5)*dt);k.braking=1}
  else if(!gas){k.braking=0;const q=(on?(G.mode==='drive'?3.2:1.2):8)*dt;f=Math.abs(f)<=q?0:f-Math.sign(f)*q} // foot off the gas: roll to a stop
  else{k.braking=0;const a=f<vm?c.ac*(on?1:mix(.6,1,c.awd||0))*(1-Math.pow(cl(f/vm),2.2))+1:-(f-vm)*(on?.8:1.25);f+=a*dt;if(drifting)f-=f*.16*dt}
  if(advancedDrive()&&drifting){f=Math.max(0,f-8*dt);k.braking=1}
  f=steer(dt,c,k,r,st,f);
  const nfx=Math.sin(k.yaw),nfz=-Math.cos(k.yaw),wx=fx*f-fz*l,wz=fz*f+fx*l;f=wx*nfx+wz*nfz;l=wx*-nfz+wz*nfx;
  const gr=c.grip*mix(1,.3,k.drift)*(on?(r.gravel?.68:1):.42)*(k.settle?1.8:1);const l2=l*Math.exp(-gr*dt);f+=Math.abs(l-l2)*.35*Math.sign(f);l=l2;
  k.vx=nfx*f-nfz*l;k.vz=nfz*f+nfx*l;
  // tornado inflow
  k.near=1e9;for(const s of storms){const t=s&&s.tor;if(!t||t.str<.05)continue;const dx=t.x-k.x,dz=t.z-k.z,D=Math.hypot(dx,dz),w=(t.o.f[0]+9)*mix(.45,1,t.str);k.near=Math.min(k.near,D-w);const rr=w*2.2+70;
    if(D<rr){const p=Math.pow(1-D/rr,1.5)*t.str*(1-c.arm*.6)*(1-(c.hold||0));k.vx+=(dx/D*20-dz/D*16)*p*dt;k.vz+=(dz/D*20+dx/D*16)*p*dt;if(D<w*1.6+16)hurt(dt*.05*(1-c.arm)*(k.park?1-(c.hold||0):1))}
    if(D<w*(c.arm>.6?.62:.95)*(1-(c.hold||0)*(k.park?.6:.15))+3&&t.str>.5){k.air=2.6;k.tor=t;k.ta=Math.atan2(k.z-t.z,k.x-t.x);k.tr=D;say(lineOf('toss'),'warn');Snd.crash(1);hurt(.35*(1-c.arm*.5));k.park=0;return}}
  k.x+=k.vx*dt;k.z+=k.vz*dt;k.sp=f;k.slip=l;
  // water slows the rig down; deep water turns it back to the shore
  if(!on&&Roads.gap(k.x,k.z)<-1){const g=Roads.gap(k.x,k.z),q=Math.exp(-dt*(g<-9?2.6:1.1));k.vx*=q;k.vz*=q;k.rough=1;if(g<-9||k.wade){if(!k.wade){const a=Roads.gap(k.x+22,k.z)-Roads.gap(k.x-22,k.z),b=Roads.gap(k.x,k.z+22)-Roads.gap(k.x,k.z-22),L=Math.hypot(a,b);k.wade=L>.5?[a/L,b/L]:[-Math.sin(k.yaw),Math.cos(k.yaw)];pop('Too deep')}k.vx+=k.wade[0]*32*dt;k.vz+=k.wade[1]*32*dt}}else k.wade=0;
  // things you can hit
  for(const o of solids){const dx=k.x-o.x,dz=k.z-o.z,q=o.r+1.3;if(dx*dx+dz*dz<q*q){
    if(o.t==='bale'){gone.add(o.id);o.r=-9;for(let i=0;i<14;i++)puff(o.x,hgt(o.x,o.z)+1.2,o.z,k.vx*.6+rnd(-7,7),rnd(3,9),k.vz*.6+rnd(-7,7),.5,2,rnd(.5,1.1),'#d2ad5c',.9);k.vx*=.86;k.vz*=.86;Snd.crash(.4);hurt(.015);populate(k.x,k.z);break}
    const D=Math.hypot(dx,dz)||1,nx=dx/D,nz=dz/D,vn=k.vx*nx+k.vz*nz;k.x=o.x+nx*q;k.z=o.z+nz*q;if(vn<0){k.vx-=nx*vn*1.35;k.vz-=nz*vn*1.35;const im=-vn;if(im>7){k.vx*=.6;k.vz*=.6;hurt(cl(im/60)*.28*(1-c.arm*.6));Snd.crash(cl(im/30));k.shake=1;for(let i=0;i<8;i++)puff(k.x,k.y+1,k.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.4,2.4,.7,'#9a9488',.7)}}}}
  for(const o of cars){const dx=k.x-o.x,dz=k.z-o.z,cs=Math.sin(o.yaw),sn=-Math.cos(o.yaw),al=dx*cs+dz*sn,ac=Math.abs(-dx*sn+dz*cs),L=o.m.userData.len+2.2,wd=o.m.userData.wid+1.05;
    if(Math.abs(al)<L&&ac<wd){const rel=Math.hypot(k.vx-cs*o.v,k.vz-sn*o.v);if(o.hit<=0){o.hit=1.4;if(rel>6){hurt(cl(rel/90)*.3*(1-c.arm*.6));Snd.crash(cl(rel/40));k.shake=1;for(let i=0;i<9;i++)puff(k.x,k.y+1,k.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.3,2,.6,'#cfc9ba',.8)}k.vx=mix(k.vx,cs*o.v,.62);k.vz=mix(k.vz,sn*o.v,.62)}const sg=Math.sign(-dx*sn+dz*cs)||1;k.x-=sn*sg*(wd-ac)*.6;k.z+=cs*sg*(wd-ac)*.6;o.bad=1}
    else if(!o.bad&&!o.nm&&Math.abs(al)<3&&ac<wd+2.1){const rel=Math.hypot(k.vx-cs*o.v,k.vz-sn*o.v);if(rel>24&&Math.abs(k.sp)>12){o.nm=1;hype(25);pop('Close call +25');Snd.near()}}
    if(o.hit>0)o.hit-=dt}
  // repair stops
  k.shopT-=dt;for(const s of shops){if(Math.hypot(k.x-s.x,k.z-s.z)<15&&k.shopT<0){k.shopT=18;if(k.hp<.97){k.hp=1;pop('Rig fixed');say(lineOf('fix'));Snd.win(3)}}}
  // hail
  k.core=inCore(k.x,k.z);k.hail=sm(.55,.95,k.core)*cl(DAYS[G.day].hail*WX.hail);if(k.hail>.1&&G.on){hurt(dt*.03*k.hail*(1-c.arm));if(Math.random()<dt*14*k.hail)Snd.ice();if(!k.hs){k.hs=1;say(lineOf('hail'),'warn')}}else if(k.core<.1)k.hs=0;
  // dust and tyre smoke
  const sp=Math.abs(f);if(sp>9&&(!on||r.gravel||k.drift>.4)){k.pt=(k.pt||0)+dt*(calm?14:34);while(k.pt>1){k.pt--;const s=Math.random()<.5?-1:1,dirt=!on||r.gravel;puff(k.x-nfx*2-nfz*s*.8,k.y+.3,k.z-nfz*2+nfx*s*.8,k.vx*.25+rnd(-2,2),rnd(.6,2.4),k.vz*.25+rnd(-2,2),.5,dirt?4.2:2.6,rnd(.5,1.1),dirt?DAYS[G.day].dust:'#c9ccc9',(dirt?.42:.34)*cl(sp/30))}}
  // body attitude
  const e=1.7,gy=(hgt(k.x+nfx*e,k.z+nfz*e)-hgt(k.x-nfx*e,k.z-nfz*e))/(2*e),gx=(hgt(k.x-nfz,k.z+nfx)-hgt(k.x+nfz,k.z-nfx))/2;
  k.y=hgt(k.x,k.z);const rg=(k.rough||0)*(1-sus*.7),tt=U.uT.value*(14+sp*.5);k.bump=Math.max(0,(k.bump||0)-dt*2.6);const br=(Math.sin(tt)*.6+Math.sin(tt*1.73+1)*.4)*.026*rg*cl(sp/16)+k.bump*Math.sin(k.bump*9)*.1,brr=Math.sin(tt*1.31+2)*.03*rg*cl(sp/16);k.gp=Math.atan(gy);k.gr=Math.atan(gx);
  k.roll+=(cl(-l*.012+k.steer*cl(sp/40)*.06+brr,-.15,.15)-k.roll)*(1-Math.exp(-dt*7));k.pitch+=((gas&&f<c.v*.6?.02:(k.park||inp.drift&&!drifting)&&f>3?-.05:.006)+br-k.pitch)*(1-Math.exp(-dt*7));k.tw+=f*dt/RIGS[c.id].r;
}
function brakeDown(){Touch.cruise(0);inp.drift=1}
function driveRange(){return P0.park?'P':P0.reverse?'R':P0.neutral?'N':'D'}
function setPark(v){
  // The equipment screen also parks the rig.
  if(G.mode!=='drive'||P0.air>0)return;
  P0.reverse=P0.neutral=0;P0.park=+!!v;
  P0.tn=null;P0.cap=P0.endCap=1e9;P0.pref=null;
  Touch.resetCruise();inp.go=0;Snd.tick2()
}
function stopped(){return Math.hypot(P0.vx,P0.vz)<.22}
function togglePark(){
  if(G.mode!=='drive'||P0.air>0)return;
  if(!stopped()||inp.go||inp.back||inp.down)return pop('Stop and release the pedals first');
  setPark(!P0.park);Touch.buzz(12);pop(P0.park?'Parked':'Drive')
}
// The shifter on the steering pad: D, P or R. Park and Reverse wait until the rig is nearly stopped. Returns false when it cannot shift.
function pickGear(v){
  if(v===driveRange())return true;
  if(G.mode!=='drive'||P0.air>0)return false;
  if(v!=='D'&&Math.hypot(P0.vx,P0.vz)>2.5){pop('Stop first, then shift');return false}
  setPark(v==='P');inp.back=0;if(v==='R')P0.reverse=1;
  Touch.buzz(14);pop({D:'Drive',P:'Parked',R:'Reverse'}[v]);
  if(v!=='P'&&$('bGo').classList.contains('dn'))pedalDown('go',true); // a thumb was already on Go
  return true
}
// Decide once on press. Holding a brake through a stop never triggers reverse.
// onScreen: the Go and Brake buttons. They follow the shifter: Go moves the way it points and Brake only brakes.
function pedalDown(key,onScreen){
  if(G.mode!=='drive')return;
  if(P0.park){if(onScreen)Shifter.cue();pop(onScreen?'Parked. Flick the shifter up to D':'Parked. Press X to drive');return}
  if(key==='go'){if(onScreen&&P0.reverse)inp.back=1;else inp.go=1;return}
  if(key==='down'){Touch.resetCruise();inp.down=1;return}
  Touch.resetCruise();
  if(onScreen){brakeDown();return}
  if(!inp.go&&!inp.drift&&!inp.hand&&P0.air<=0&&(stopped()||P0.reverse)){
    if(!P0.reverse){setPark(false);P0.reverse=1;Touch.buzz(12)}
    inp.back=1
  }else brakeDown()
}
function pedalUp(){inp.back=inp.drift=0}
function hurt(v){if(!G.on||G.mode==='air')return;if(v>.03)Touch.buzz(40);P0.hp-=v;if(v>.03&&!calm)P0.shake=Math.max(P0.shake||0,.7);if(P0.hp<=0){P0.hp=.6;G.t+=20;G.tows=(G.tows||0)+1;say(lineOf('tow'),'warn',4.5);Snd.bad();pop('Towed: 20 seconds lost');P0.tow=1}}
function toRoad(){const o=Roads.nearest(P0.x,P0.z);if(!o)return;const X=o.ax==='x',a=Roads.yaw(o.ax,o.k,o.t,1),dir=Math.abs(angd(P0.yaw,a))<Math.PI/2?1:-1;if(X)P0.z=rz(o.k,P0.x)+4*dir;else P0.x=rx(o.k,P0.z)-4*dir;P0.yaw=Roads.yaw(o.ax,o.k,o.t,dir);P0.vx=Math.sin(P0.yaw)*14;P0.vz=-Math.cos(P0.yaw)*14}
function toss(dt){const k=P0,t=k.tor;k.air-=dt;const p=1-k.air/2.6;k.ta-=dt*(4.2-p*2.2);const R0=mix(k.tr,(t.o.f[0]+9)*2.4+80,p*p);k.x=t.x+Math.cos(k.ta)*R0;k.z=t.z+Math.sin(k.ta)*R0;k.y=hgt(k.x,k.z)+Math.sin(Math.min(1,p*1.02)*Math.PI)*34;k.yaw-=dt*5;k.roll=Math.sin(p*9)*1.2;k.pitch=Math.sin(p*7)*.8;k.gp=k.gr=0;k.sp=20;if(k.air<=0){k.air=0;k.roll=k.pitch=0;toRoad();k.shake=1;Snd.crash(1);hype(100);pop('You flew! +100');for(let i=0;i<20;i++)puff(k.x,hgt(k.x,k.z)+.5,k.z,rnd(-9,9),rnd(1,6),rnd(-9,9),1,5,1.2,DAYS[G.day].dust,.6)}}
function poseRig(){const k=P0,g=rig,u=g.userData;g.position.set(k.x,k.y,k.z);g.rotation.set(0,0,0);g.rotation.order='YXZ';g.rotation.y=-k.yaw;g.rotation.x=(k.gp||0)+(k.air>0?k.pitch*3:0);g.rotation.z=(k.gr||0)+(k.air>0?k.roll*3:0);u.b.rotation.z=k.air>0?0:k.roll;u.b.rotation.x=k.air>0?0:k.pitch;
  for(const w of u.wh){w.p.rotation.y=w.front?-k.steer*.42-(k.drift*k.steer*-.5):0;w.m.rotation.x=-k.tw}
  if(u.by!==undefined)u.b.position.y=u.by+(k.lift||0);
  RigKit.lights(u,(k.braking||k.park||inp.drift&&G.mode==='drive')?1:0,0)}

// ===== Traffic =====
// Moves a car d metres along its road. At a crossing it goes straight on, now and then turns, and always turns where the road does. Returns its heading.
function driveOn(c,d){
  if(c.arc){const o=c.arc,p=o.p;o.u+=d*.6/o.L;const u=Math.min(1,o.u),v=1-u,f=i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i],g=i=>v*v*(p[1][i]-p[0][i])+2*v*u*(p[2][i]-p[1][i])+u*u*(p[3][i]-p[2][i]);c.x=f(0);c.z=f(1);
    if(u>=1){Object.assign(c,o.to);c.arc=null}return Math.atan2(g(0),-g(1))}
  c.s+=c.dir*d;const X=c.ax==='x',at=(ax,k,s,dir,l)=>ax==='x'?[s,rz(k,s)+dir*l]:[rx(k,s)-dir*l,s],a=Roads.yaw(c.ax,c.k,c.s,c.dir);[c.x,c.z]=at(c.ax,c.k,c.s,c.dir,c.lane);
  const h=X?(c.dir>0?0:2):(c.dir>0?1:3),q=Math.round(c.s/S),i=X?c.k:q,j=X?q:c.k,o=cross(i,j),far=((X?o.x:o.z)-c.s)*c.dir;
  if(far>0&&far<14&&c.nd!==i*4096+j){c.nd=i*4096+j;const E=e=>Roads.exit(i,j,(h+e)%4),t=[1,3].filter(E);if(!E(0)||t.length&&Math.random()<.12){const e=t.length?pick(t):2,n=(h+e)%4,ax=n%2?'z':'x',dir=n<2?1:-1,k=ax==='x'?i:j,s=e===2?c.s:(ax==='x'?o.x:o.z)+dir*15,lane=hw(k,ax,s)*.48,B=at(ax,k,s,dir,lane),b=Roads.yaw(ax,k,s,dir),L=Math.max(9,Math.hypot(B[0]-c.x,B[1]-c.z)),m=L*.45;
    c.arc={u:0,L:L*1.1,p:[[c.x,c.z],[c.x+Math.sin(a)*m,c.z-Math.cos(a)*m],[B[0]-Math.sin(b)*m,B[1]+Math.cos(b)*m],B],to:{ax,k,s,dir,lane}}}}
  return a}
function stepTraffic(dt){
  if(G.on&&cars.length<9)for(let n=0;n<2;n++){const f=P0.sp>5?1:pick([-1,1]),a=P0.yaw+rnd(-.9,.9),r=rnd(380,760),x=P0.x+Math.sin(a)*r*f,z=P0.z-Math.cos(a)*r*f,ax=Math.random()<.5?'x':'z',k=Math.round((ax==='x'?z:x)/S),s=ax==='x'?x:z,q=Roads.cls(ax,k,s);if(Math.random()>[0,.04,.22,.7,1][q])continue;const m=makeTraffic();cars.push({m,ax,k,s,dir:pick([-1,1]),v:rnd(20,30)*[0,.55,.7,.9,1][q],hit:0,x:0,z:0,yaw:0,lane:hw(k,ax,s)*.48})}
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];let w=c.hit>0?.25:1;
    {const ux=Math.sin(c.yaw),uz=-Math.cos(c.yaw),dx=P0.x-c.x,dz=P0.z-c.z,al=dx*ux+dz*uz,sp=P0.vx*ux+P0.vz*uz;if(c.x&&al>0&&al<70&&Math.abs(dx*-uz+dz*ux)<3&&sp<c.v)w=Math.min(w,Math.max(cl((al-c.m.userData.len-9)/38),0))} // drivers behind you slow down and wait
    const a=driveOn(c,c.v*w*dt);
    c.yaw=a;const D=Math.hypot(c.x-P0.x,c.z-P0.z);if(D>950){scene.remove(c.m);cars.splice(i,1);continue}
    c.m.position.set(c.x,hgt(c.x,c.z),c.z);c.m.rotation.order='YXZ';c.m.rotation.y=-a+(c.hit>0?Math.sin(c.hit*14)*.12*c.hit:0);c.m.rotation.x=Math.atan((hgt(c.x+Math.sin(a)*2,c.z-Math.cos(a)*2)-hgt(c.x-Math.sin(a)*2,c.z+Math.cos(a)*2))/4)}
}

// ===== Guide: the way along the roads to the storm you picked =====
let route={pts:[],turn:null,d:0};
function chooseTarget(){const s=storms[G.target];if(G.userTarget&&s&&s.st!=='die'&&s.cy===G.tcy)return;G.userTarget=false;let b=null;for(const o of storms){if(!o)continue;const D=Math.hypot(o.x-P0.x,o.z-P0.z);const v=D+(o.st==='tor'?(o.dur-o.t<14?1500:0):o.st==='rot'?700:o.st==='die'?6000:1500)-(o.k===G.target?300:0);if(!b||v<b.v)b={v,o}}if(b)G.target=b.o.k}
function plan(){
  if(P0.tn&&!P0.tn.join&&route.pts.length)return; // keep the arrows steady while turning
  chooseTarget();const s=storms[G.target];route.pts=[];route.turn=null;route.at={x:P0.x,z:P0.z};if(!s)return;
  const c=s.tor||s,D=Math.hypot(c.x-P0.x,c.z-P0.z);route.d=D;const eta=cl(D/48,0,40)*s.v,tx=c.x+s.vx*eta,tz=c.z+s.vz*eta;
  if(D<330)return;
  const way=Roads.find(P0.road||roadAt(P0.x,P0.z,P0.yaw),P0.x,P0.z,tx,tz,Math.abs(P0.sp));if(!way)return;
  const legs=way.legs;route.nodes=way.nodes;route.turn=way.turn&&(way.turn.k==='u'||legs[1]&&Math.abs(legs[1][3]-legs[1][2])>20)?way.turn:null;
  let left=CN;for(const l of legs){const q=Math.sign(l[3]-l[2])||1;let t=q>0?Math.ceil((l[2]+(l===legs[0]?14:4))/17)*17:Math.floor((l[2]-(l===legs[0]?14:4))/17)*17;for(;(l[3]-t)*q>5&&left>0;t+=17*q,left--){if(l[0]==='x')route.pts.push([t,rz(l[1],t),Roads.yaw('x',l[1],t,q)]);else route.pts.push([rx(l[1],t),t,Roads.yaw('z',l[1],t,q)])}if(left<=0)break}
}
function drawRoute(){const n=G.mode==='drive'?route.pts.length:0;for(let i=0;i<n;i++){const p=route.pts[i],D=Math.hypot(p[0]-P0.x,p[1]-P0.z);_e.set(0,-p[2],0);const s=.8+.22*Math.sin(U.uT.value*7-i*.8);_m.compose(_v.set(p[0],hgt(p[0],p[1])+.16+D*.0022,p[1]),_q.setFromEuler(_e),_s.set(s,1,s));chev.setMatrixAt(i,_m)}chev.count=n;chev.instanceMatrix.needsUpdate=true}

