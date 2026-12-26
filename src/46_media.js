
// ===== Photos and video: what is in the frame, and what it is worth =====
// Points come from three things: how good the picture is, how rare the things in it are, and how different it is from what you already sent.
const Media={log:[],count:{},photo:0,clip:0,rec:null,PHOTO_WAIT:7,CLIP_WAIT:15,CLIP_MAX:10,pan:0,
  reset(){fitGear();this.log=[];this.count={};this.photo=this.clip=0;this.rec=null;this.pan=0}};
ASKS.push({k:'combo',t:'Tornado and lightning in one shot',b:900},{k:'clip',t:'Roll five seconds of video on a tornado',b:650},{k:'twin',t:'Two tornadoes in one shot, if you dare',b:1500});
Object.assign(LINES,{
  twin:['Two at once! I have waited my whole life for this!','Double tornado, live on my show. Unbelievable.'],
  fresh:['Nobody has sent me that one before.','That’s new. That’s what I pay hype for.'],
  clip5:['Roll it again. And again. That is the clip of the year.','I just went quiet on my own show. Do you know how rare that is?'],
  clip3:['Good footage. Playing it now.','Nice and steady. The chat loves it.'],
  clip1:['A bit shaky, but it’s on the air.','Keep the storm in the picture, honey.'],
  short:['That was a blink, not a video.'],
  copy:['I have that exact picture already.','Same shot twice. Move around, get closer, find another storm.']});

// where a world point lands inside a frame, -1 to 1 each way
function spot(f,x,y,z){_v.set(x,y,z).project(cam);if(_v.z>1)return null;return[((_v.x+1)/2*W-f.cx)/(f.w/2),((1-_v.y)/2*H-f.cy)/(f.h/2)]}
const seen=(p,m=1)=>p&&Math.abs(p[0])<m&&Math.abs(p[1])<m;
// how well something standing from point A to point B fills and sits in the frame
function fit(A,B,lo){if(!A||!B)return null;const fill=Math.abs(A[1]-B[1])/2,x=(A[0]+B[0])/2,y=(A[1]+B[1])/2;if(Math.abs(x)>1||Math.abs(y)>1.25)return null;
  const a=fill<lo?fill/lo:fill<1.15?1:Math.max(.5,1-(fill-1.15)*.7),c=cl(1-Math.max(0,Math.abs(x)-.4)*1.1-Math.max(0,Math.abs(y)-.32)*.9);return{q:cl(a*c),fill,full:Math.abs(A[1])<1.03&&Math.abs(B[1])<1.06&&Math.abs(A[0])<1&&Math.abs(B[0])<1.1}}
const near4=D=>D<220?'close':D<520?'near':D<1100?'mid':'far';

// Is a rainbow in the picture? It sits 42 degrees around the point opposite the sun, wherever that crosses lit rain.
function rainbowIn(f){if(U.uNight.value>.5)return false;const S0=U.uSun.value,ax=V(-S0.x,-S0.y,-S0.z),a=V(0,1,0).cross(ax).normalize(),b=ax.clone().cross(a),e=cam.position;let hit=0;
  for(let i=0;i<=60;i++){const t=i/60*Math.PI,d=ax.clone().multiplyScalar(.743).addScaledVector(a,Math.cos(t)*.669).addScaledVector(b,Math.sin(t)*.669);if(d.y<.03)continue;const h=Math.hypot(d.x,d.z);
    if(!seen(spot(f,e.x+d.x*600,e.y+d.y*600,e.z+d.z*600),.96))continue;let lit=false;
    // walk along the line of sight and see whether it passes through rain (same shape as the rain core in the storm shader)
    for(const s of storms){if(!s||s.g<.75)continue;for(let q=250;q<2600&&!lit;q+=70){const y=d.y/h*q;if(y>350)break;const gx=e.x+d.x/h*q-s.x-430+.42*(340-y),gz=e.z+d.z/h*q-s.z+330-.2*(340-y);if(gx*gx+gz*gz<122500)lit=true}}
    if(lit)hit++}
  return hit>7}

// everything worth knowing about the current view
const eyeAt=()=>Media.eye||P0;
function readFrame(f=K.fr,P0=eyeAt()){ // P0 here is whoever holds the camera: the rig, or a drone (Media.eye)
  let main=null;const tors=[],pick1=o=>{if(!main||o.base>main.base)main=o};
  for(const s of storms){if(!s||s.g<.35)continue;const t=s.tor,o=t||s,D=Math.hypot(o.x-P0.x,o.z-P0.z),px=1+1.5*cl((1000-D)/760);
    if(t&&t.d>.35&&D<3600){const r=fit(spot(f,t.x,hgt(t.x,t.z)+CLOUD*(1-t.d),t.z),spot(f,s.x,CLOUD,s.z),.62);
      if(r){const down=t.d>=1;Object.assign(r,{k:'tor',s,D,n:down?t.o.n:'Funnel cloud',down,base:(down?320:230)*(.15+.85*r.q)*px*(r.full?1.15:1)});tors.push(r);pick1(r)}}
    else if(s.st==='rot'&&D<1700){const r=fit(spot(f,s.x,10,s.z),spot(f,s.x,620,s.z),.6);if(r)pick1(Object.assign(r,{k:'wall',s,D,n:'Wall cloud',base:190*(.15+.85*r.q)*Math.min(px,1.8)}))}
    if(D>650){const r=fit(spot(f,s.x,0,s.z),spot(f,s.x+300*s.g,1250*s.g+60,s.z-220*s.g),.58);if(r)pick1(Object.assign(r,{k:'wide',s,D,n:'Storm structure',base:170*(.15+.85*r.q)*(.6+.5*s.g)}))}}
  const hail=(P0.hail||0)>.15;if(!main&&hail)main={k:'hail',n:'Hail core',base:150,q:.7,D:0,s:null};
  if(!main)return{main:null,tors,items:[]};
  const items=[],add=(key,t,p)=>items.push({key,t,p}),t=main.s&&main.s.tor;
  tors.sort((a,b)=>b.base-a.base);
  if(tors.length>2)add('three','Three tornadoes',2600);else if(tors.length>1)add('two','Double tornado',1300);
  for(const o of tors)if(o!==main)add('also:'+o.n,'Plus '+o.n.toLowerCase(),Math.round(o.base));
  if(main.k==='tor'&&main.down)add('type:'+main.n,'First '+main.n.toLowerCase(),350);
  if(main.k==='tor'&&!main.down)add('drop','Tornado coming down',520);
  if(main.k==='tor'&&t.down&&t.d>=1&&main.s.t<12)add('touch','Moment of touchdown',600);
  if(main.k==='tor'&&main.s.dur-main.s.t<14&&t.down)add('rope','Roping out',380);
  if(main.k==='tor'&&main.D<220)add('close','Way too close',420);
  if(bolts.some(l=>l.t>0&&seen(spot(f,l.x,120,l.z),1.05))){if(main.k==='tor'){add('torbolt','Tornado and lightning',950);if(U.uNight.value>.6)add('nightbolt','Lit up at night',400)}else add('bolt','Lightning',320)}
  if(rainbowIn(f))add('bow',main.k==='tor'?'Tornado and rainbow':'Rainbow',main.k==='tor'?1100:450);
  // the nearest landmark in the picture, and anything grazing in front of it
  let mk=null;for(const m of marks){const D=Math.hypot(m.x-P0.x,m.z-P0.z);if(D>560||D<12)continue;if(seen(spot(f,m.x,hgt(m.x,m.z)+m.h*.5,m.z),.94)&&(!mk||D<mk.D))mk={D,m}}
  if(mk&&main.k!=='hail'){const n=mk.m.t;add('mark:'+n,n[0].toUpperCase()+n.slice(1),240)}
  if(hail&&main.k!=='hail')add('hail','From inside the hail',280);
  Mods.run('frame',{main,tors,items,add,f}); // may add(key, text, points)
  if(main.s){const b=Math.atan2((t||main.s).x-P0.x,-((t||main.s).z-P0.z)),sun=Math.atan2(U.uSun.value.x,-U.uSun.value.z),a=Math.abs(angd(b,sun));main.sector=Math.round(b/(Math.PI/4))&7;main.light=a<.9?'back':a>2.1?'front':'side';if(main.light==='back'&&U.uNight.value<.6)add('back','Against the sun',220)}
  return{main,tors,items,mark:mk&&mk.m.t,bolt:items.some(i=>i.key==='bolt'||i.key==='torbolt'),hail}}

// how close this is to something already sent: 0 brand new, 1 the same picture again
function likeness(e,kind){let m=0;const x=e.items.map(i=>i.key).filter(k=>!k.startsWith('type')).sort().join();
  for(const o of Media.log){let v=(o.k===e.main.k?.25:0)+(o.band===near4(e.main.D)?.22:0)+(o.sector===e.main.sector?.23:0)+(o.x===x?.1:0);v=o.sid===(e.main.s&&e.main.s.id)?v+.2:v*.45;if(o.kind!==kind)v*=.6;m=Math.max(m,v)}return m}
// turns a view (or a clip's collected facts) into points, chips and stars
function worth(e,kind,scale=1){
  const m=e.main,like=likeness(e,kind),keep=like>.93?.08:1-.9*Math.pow(like,1.5),tags=[];let sum=m.base*scale*keep;
  tags.push({t:m.n,p:sum,c:keep<.45?'dull':''});if(!Media.log.length||like<.24&&Media.log.length>1){sum+=150;tags.push({t:Media.log.length?'Something new':'First on air',p:150,c:'new'})}
  for(const i of e.items){const n=Media.count[i.key]||0;if(i.key.startsWith('type')&&n)continue;const p=i.p*[1,.5,.22,.08][Math.min(n,3)]*(i.key.startsWith('also')?keep:1);sum+=p;tags.push({t:i.t,p,c:n===0?'new':n>1?'dull':''})}
  const n=sum<140?1:sum<340?2:sum<680?3:sum<1200?4:5;
  Media.log.push({kind,k:m.k,sid:m.s&&m.s.id,band:near4(m.D),sector:m.sector,x:e.items.map(i=>i.key).filter(k=>!k.startsWith('type')).sort().join()});for(const i of e.items)Media.count[i.key]=(Media.count[i.key]||0)+1;
  return{sum,tags,n,like}}
// extras that sit on top: first crew there, long lens, a run of different shots, and Dot's request
function finishScore(e,r,kind,secs=0){
  let pts=r.sum;const T=r.tags,t=e.main.s&&e.main.s.tor,x=(t,p,c='')=>T.push({t,p,c});
  if(e.main.k==='tor'&&t&&t.down&&t.first>0){t.first=0;const p=pts*.4;pts+=p;x('First on scene',p,'new')}
  if(lv('cam')){const p=pts*CAMX[lv('cam')]/100;pts+=p;x('Better camera',p)}
  if(kind==='clip'&&lv('gim')){const p=pts*GIMX[lv('gim')]/100;pts+=p;x('Gimbal',p)}
  if(kind==='clip'&&lv('mic')&&e.main.k==='tor'&&e.main.D<520){const p=pts*[0,.1,.2,.3][lv('mic')];pts+=p;x('Storm sound',p)}
  if(Career.on)for(const i of e.items)if(SALES[i.key]&&!Career.sold[i.key]){Career.sold[i.key]=i.t.toLowerCase();T.push({t:'TV sale '+money(SALES[i.key]),p:0,c:'cash'})}
  if(crew().lens>1){const p=pts*.25;pts+=p;x('Long lens',p)}
  if(r.n>=3&&r.like<.62){G.streak=G.streakT>0?G.streak+1:1;G.streakT=[80,100,120,150][lv('sat')];if(G.streak>1){const p=pts*.2*Math.min(G.streak-1,4);pts+=p;x('Streak of '+G.streak,p)}}else if(r.like>.8)G.streak=0;
  const a=G.ask&&G.ask.k,m=e.main,ok=a==='tor'?m.k==='tor'&&m.full&&m.down:a==='wide'?m.k==='wide'&&m.q>.5:a==='bolt'?e.bolt:a==='mark'?m.k==='tor'&&e.mark:a==='close'?m.k==='tor'&&m.D<402:a==='hail'?e.hail:a==='wall'?m.k==='wall'||m.k==='tor'&&!m.down:a==='twin'?e.tors.length>1:a==='combo'?e.items.some(i=>i.key==='torbolt'):a==='clip'?kind==='clip'&&m.k==='tor'&&secs>=5:false;
  if(ok){const b=G.ask.b*(1+[0,.2,.4,.6][lv('prd')]);pts+=b;x('Dot’s request',b,'new');newAsk()}
  return Math.round(pts/5)*5}
const chipRow=T=>T.filter(t=>t.p>=5||t.c==='dull'||t.c==='cash').map(t=>t.c==='cash'?`<li class="sign cash">${t.t}</li>`:`<li class="sign ${t.c}">${t.t} +${(Math.round(t.p/5)*5).toLocaleString('en-US')}</li>`).join('');

// ----- clips: roll while you drive, score what happens -----
const clipFrame=()=>{const p=portrait(),w=W*.98,h=p?Math.min(H*.5,W*.98/1.1):H*.82;return{x:(W-w)/2,y:p?H*.2:H*.06,w,h,cx:W/2,cy:(p?H*.2:H*.06)+h/2}};
function rollClip(){
  if(Media.rec)return cutClip();if(G.mode!=='drive'||P0.air>0||Media.clip>0)return;
  Media.rec={t:0,look:0,shoot:0,q:0,n:0,good:0,items:{},best:null,frames:[],max:0};$('rec').classList.add('on');Snd.tick2()}
function stepClip(dt){
  Media.photo=Math.max(0,Media.photo-dt);Media.clip=Math.max(0,Media.clip-dt);
  const c=Media.rec,s=c&&subject();let want=0;if(s){const o=s.tor||s,D=Math.hypot(o.x-P0.x,o.z-P0.z);if(D<3200)want=cl(angd(P0.yaw,Math.atan2(o.x-P0.x,-(o.z-P0.z)))*.8,-.62,.62)}
  Media.pan+=(want-Media.pan)*(1-Math.exp(-dt*(c?2.6:3.6)));if(!c)return;
  c.t+=dt;c.look-=dt;if(c.look<0){c.look=.1;c.n++;const e=readFrame(clipFrame()),q=e.main?cl(e.main.base/520):0;c.q+=(q-c.q)*.3;if(e.main&&e.main.k!=='hail'&&e.main.q>.18)c.good++;
    if(e.main){if(!c.best||e.main.base>c.best.main.base)c.best=e;for(const i of e.items)if(!c.items[i.key]||i.p>c.items[i.key].p)c.items[i.key]=i;c.max=Math.max(c.max,e.tors.length);c.sum=(c.sum||0)+e.main.base}
    $('recT').textContent='0:'+String(Math.floor(c.t)).padStart(2,'0');$('recS').textContent=e.main?(e.tors.length>1?'Two tornadoes':e.main.n)+(e.main.D?', '+mi(e.main.D):''):'Storm out of frame';$('recQ').style.width=Math.max(4,c.q*100)+'%'}
  if(!(c.look>1e8)&&(c.t>=Media.CLIP_MAX||P0.air>0&&c.t>1.5))cutClip()}
// called right after each frame is drawn, while the picture is still on the canvas
function grabClip(){const c=Media.rec;if(!c||c.t<c.shoot)return;c.shoot=c.t+.2;const v=R.domElement,k=document.createElement('canvas');k.width=288;k.height=180;const w=Math.min(W,H*.78*1.6),h=w/1.6,x=(W-w)/2,y=cl((portrait()?H*.43:H*.47)-h/2,0,H-h),a=v.width/W,b=v.height/H;k.getContext('2d').drawImage(v,x*a,y*b,w*a,h*b,0,0,288,180);c.frames.push(k)}
function cutClip(){
  const c=Media.rec;if(!c)return;Media.rec=null;$('rec').classList.remove('on');
  if(c.t<2||!c.frames.length){Media.clip=2;pop(lineOf('short'));return}
  Media.clip=Media.CLIP_WAIT;if(!c.best){say(lineOf('none'));Snd.bad();G.streak=0;return}
  const steady=c.good/Math.max(1,c.n),e=Object.assign({},c.best,{items:Object.values(c.items),bolt:!!(c.items.bolt||c.items.torbolt),hail:!!c.items.hail});if(c.max>1)e.tors=e.tors.length>1?e.tors:[1,2];
  const avg=(c.sum||0)/Math.max(1,c.n);e.main=Object.assign({},e.main,{base:avg*.6+e.main.base*.4});
  const r=worth(e,'clip',(.45+.9*c.t/Media.CLIP_MAX)*(.3+.7*steady));if(steady>.92&&c.t>5){r.sum+=180;r.tags.push({t:'Rock steady',p:180,c:''})}if(c.t>=Media.CLIP_MAX-.1){r.sum+=120;r.tags.push({t:'Full length',p:120,c:''})}
  r.n=r.sum<200?1:r.sum<460?2:r.sum<850?3:r.sum<1450?4:5;const pts=finishScore(e,r,'clip',c.t);
  deliver({title:(e.tors.length>1?'Double tornado':e.main.n),n:r.n,pts,tags:r.tags,line:lineOf(c.max>1?'twin':r.like>.85?'copy':r.n>3?'clip5':r.n>1?'clip3':'clip1'),clip:c.frames,e})}
