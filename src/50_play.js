
// ===== Interface art: the photographed parts become CSS variables; .art switches them on =====
{const e=document.documentElement,A=window.UI_ART;if(A){for(const k in A)e.style.setProperty('--'+k,`url(${A[k]})`);if(A.gantry)e.classList.add('art')}}

// ===== Cameras =====
const K={yaw:Math.PI/2,x:0,y:3,z:0,fov:74,ox:0,oy:0,zoom:.3,fr:{x:0,y:0,w:1,h:1,cx:0,cy:0},t:0,sub:null};
const portrait=()=>H>W;
function resize(){const f0=G.mode==='cam'?zoomFov(K.zoom):0;W=innerWidth;H=innerHeight;if(f0){K.zoom=fovZoom(f0);$('zoom').value=K.zoom*100}if(!R)return;DPR=Math.min(devicePixelRatio||1,K.dpr||1.75);R.setPixelRatio(DPR);R.setSize(W,H,false);cam.aspect=W/H;Post.size();
  finder();if(G.mode==='pause'&&rig)render()}
// how far the notch, rounded corners and home bar reach in from an edge: 'l', 'r', 't' or 'b'
const inset=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'+e))||0;
// A tablet is held by the middle of its sides, so the driving, drone and camera controls come up from the corners to the thumbs.
// SAVE.lift: 0 low (the corners), 1 middle, 2 high. --lift is how far everything moves up.
const tablet=()=>Touch.coarse&&Math.min(W,H)>=600;
function reach(){const e=document.documentElement,t=tablet(),v=SAVE.lift??1,top=portrait()?250:190;e.classList.toggle('tab',t);e.style.setProperty('--lift',(t&&v?Math.max(0,Math.min(H*(v>1?.5:.4)-62,H-top-266)):0)+'px');return t?v:0}
// viewfinder and camera body: the body sits below the picture on a tall screen and to its right on a wide one
function finder(){const up=reach(),f=K.fr,b=$('cbar').style,L=$('lcd').style,sl=inset('l'),sr=inset('r'),st=inset('t'),sb=inset('b');
  if(portrait()){const ph=up?Math.round(H*(up>1?.58:.5)):H<=620?250:H<740?306:330,top=H-ph;f.w=Math.min(W-20,(top-64-st)*1.6);f.h=f.w/1.6;f.x=(W-f.w)/2;f.y=Math.max(14+st,(top-34-f.h)*.56);b.left='0';b.right='0';b.top=top+'px';b.bottom='0';b.width='auto'}
  else{const pw=(H>520?Math.min(340,W*.28):Math.max(212,Math.min(262,W*.34)))+sr,w=W-pw-sl;f.h=Math.min(H-54-st-sb,(w-34)/1.6);f.w=f.h*1.6;f.x=sl+Math.max(14,(w-f.w)/2);f.y=st+Math.max(10,(H-st-sb-30-f.h)/2);b.left='auto';b.right='0';b.top='0';b.bottom='0';b.width=pw+'px'}
  L.left=f.x+'px';L.width=f.w+'px';L.top=f.y+f.h+3+'px';K.ring=-1;
  f.cx=f.x+f.w/2;f.cy=f.y+f.h/2;Object.assign($('fr').style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'})}
const zoomFov=z=>{const a=portrait()?108:84,b=portrait()?13:6;return a*Math.pow(b/a,z)}, fovZoom=f=>{const a=portrait()?108:84,b=portrait()?13:6;return cl(Math.log(f/a)/Math.log(b/a))};
function subject(){ // what the lens should swing to
  let b=null;for(const s of storms){if(!s||s.g<.3)continue;const t=s.tor,D=Math.hypot((t||s).x-P0.x,(t||s).z-P0.z),v=D-(t&&t.d>.35?2600:s.st==='rot'?900:0)-(s.k===G.target?250:0);if(!b||v<b.v)b={v,s,D}}return b&&b.s}
function subjPoint(s,o){const t=s.tor;if(t&&t.d>.35)return o.set(mix(t.x,s.x,.5),hgt(t.x,t.z)+CLOUD*.5,mix(t.z,s.z,.5));const D=Math.hypot(s.x-P0.x,s.z-P0.z);return s.st==='rot'&&D<1300?o.set(s.x,300,s.z):o.set(s.x+120*s.g,620,s.z-90*s.g)}
function subjFill(s){const t=s.tor,D=Math.hypot(s.x-P0.x,s.z-P0.z);return t&&t.d>.35?[CLOUD,D]:s.st==='rot'&&D<1300?[640,D]:[1300,D]}
function openCam(){if(G.mode!=='drive'||P0.air>0||Media.rec)return;if(Media.photo>0){pop('Still sending the last one');return}G.mode='cam';finder();K.camAt=performance.now();K.ox=K.oy=0;K.sub=subject();inp.ana=0;padDot(0);
  if(K.sub){const[h,D]=subjFill(K.sub),a=2*Math.atan(h/2/D),want=a/.6;K.zoom=fovZoom(cl(2*Math.atan(Math.tan(Math.min(want,2.4)/2)/(K.fr.h/H))*57.3,8,108))}else K.zoom=.2;$('zoom').value=K.zoom*100;K.zoom=cl(K.zoom);
  $('cam').classList.add('on');$('hud').classList.remove('on');rig.visible=false;Snd.tick2()}
function closeCam(){G.mode='drive';$('cam').classList.remove('on');$('hud').classList.add('on');rig.visible=true}
const _cp=V(),_cq=new T.Quaternion();
// smooth hand-held wobble instead of random jumps; s picks an independent track
const wob=(t,s)=>Math.sin(t*2.1+s)*.45+Math.sin(t*5.3+s*2.3)*.3+Math.sin(t*13.1+s*4.1)*.17+Math.sin(t*29+s*7.7)*.08;
const SEEOVER={mudcat:1,hopper:.35,skillet:2.1,kingfisher:2.1}; // metres the chase view is raised, so that the road shows over the roof
function setCam(dt){
  _cp.copy(cam.position);_cq.copy(cam.quaternion);
  const k=P0,fx=Math.sin(k.yaw),fz=-Math.cos(k.yaw),pt=portrait();
  if(Mods.any('cam',dt,pt)){}
  else if(G.mode==='cam'||G.mode==='air'){
    const ex=k.x,ez=k.z,ey=k.y+2.7;cam.position.set(ex,ey,ez);cam.fov=zoomFov(K.zoom);let a=k.yaw,p=.05;
    if(K.sub&&storms[K.sub.k]===K.sub){subjPoint(K.sub,_v);a=Math.atan2(_v.x-ex,-(_v.z-ez));p=Math.atan2(_v.y-ey,Math.hypot(_v.x-ex,_v.z-ez))}
    const th=Math.tan(cam.fov/114.6);a+=K.ox;p=cl(p+K.oy,-.5,1.25)-Math.atan((H/2-K.fr.cy)/(H/2)*th);const sh=calm?0:.0012+cl(1-(k.near||999)/260)*.005;cam.rotation.set(p+wob(K.t,1)*sh,-a+wob(K.t*.9,5)*sh,wob(K.t*.7,3)*sh*.8,'YXZ')}
  else if(G.mode==='title'||G.mode==='days'){const t=calm?0:Math.sin(K.t*.18)*.05;const a=k.yaw+t,sx=Math.sin(a),sz=-Math.cos(a);cam.fov=pt?72:46;cam.position.set(k.x-sx*9-sz*3.2,k.y+1.7,k.z-sz*9+sx*3.2);cam.position.y=Math.max(cam.position.y,hgt(cam.position.x,cam.position.z)+.9);cam.rotation.set(pt?.03:.1,-(k.yaw-(pt?.30:.17)+t*.5),0,'YXZ')}
  else if(G.mode==='garage')garageCam(dt,pt);
  else if(G.mode==='crew'){const a=-.62+(calm?0:Math.sin(K.t*.3)*.3),rr=pt?10.5:8.6;cam.fov=pt?70:42;cam.position.set(k.x+Math.sin(a)*rr,k.y+2.3,k.z+Math.cos(a)*rr);const L=Math.atan2(k.x-cam.position.x+(pt?0:3.1),-(k.z-cam.position.z));cam.rotation.set(pt?-.3:-.2,-L,0,'YXZ')}
  else{ // chase view: low and close behind the rig, wider as it speeds up
    const sp=Math.abs(k.sp),v=cl(sp/85),air=k.air>0,big=crew().id==='skillet'||crew().id==='kingfisher',up=SEEOVER[crew().id]*(pt?.7:1);
    const ta=air?K.yaw+dt*.8:k.yaw+cl(Math.atan2(k.slip||0,Math.max(sp,8)),-.5,.5)*.45;K.yaw+=angd(K.yaw,ta+Media.pan)*(1-Math.exp(-dt*(air?3:5.2)));
    const bx=Math.sin(K.yaw),bz=-Math.cos(K.yaw),d=(pt?10.6:8.5)+(big?(pt?1.8:2.8):.3)-v*.7+(air?16:0),h=(pt?3.6:2.5)+(big?.65:0)+up-v*.25;
    K.d=mix(K.d||d,d,1-Math.exp(-dt*3.2));const X=k.x-bx*K.d,Z=k.z-bz*K.d,Y=Math.max((air?k.y*.6+hgt(X,Z)*.4:k.y)+h,hgt(X,Z)+1.3);
    K.y=mix(K.y,Y,1-Math.exp(-dt*9));if(Math.abs(K.y-Y)>6)K.y=Y;
    k.shake=Math.max(0,(k.shake||0)-dt*2.2);const q=K.t,s=calm?0:(k.shake||0)*.4+cl(1-(k.near||999)/320)*.17+v*v*.022+(k.hail||0)*.05+(k.road&&!k.road.onAny?.05*cl(sp/25):0)+.006;
    cam.position.set(X+wob(q*2.2,1)*s,K.y+wob(q*2.7,4)*s*.8,Z+wob(q*2.2,7)*s);
    const f=(pt?70:52)+v*v*9;K.fov=mix(K.fov,f,1-Math.exp(-dt*3));cam.fov=K.fov;
    // look a little ahead of the rig, and with the land when it rises or falls
    const ax=k.x+bx*13,az=k.z+bz*13,ly=(air?k.y:mix(k.y,hgt(ax,az),.55))+(pt?1.35:2.7)+up*(pt?.3:.12);
    cam.rotation.set(Math.atan2(ly-K.y,Math.hypot(ax-X,az-Z))+(air?.1:0)+wob(q*1.7,2)*s*.05,-Math.atan2(ax-X,-(az-Z))+wob(q*1.5,9)*s*.05,(calm?0:-k.steer*cl(sp/50)*.035)+wob(q*1.3,6)*s*.06,'YXZ')}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // how the camera moved in this step, seen from where it was: drives the motion blur
  {const w=Post.view;w.dt=Math.max(dt,.001);_cq.invert();w.p.copy(cam.position).sub(_cp);if(w.p.lengthSq()>400)w.p.set(0,0,0);w.p.applyQuaternion(_cq);w.q.copy(_cq).multiply(cam.quaternion)}
}

// ===== Photos =====
function project(x,y,z){_v.set(x,y,z).project(cam);if(_v.z>1)return null;const f=K.fr;return[((_v.x+1)/2*W-f.cx)/(f.w/2),((1-_v.y)/2*H-f.cy)/(f.h/2)]}
function snap(){
  if(G.mode!=='cam')return;const e=readFrame(K.fr);render();const f=K.fr,c=$('ph'),x=c.getContext('2d'),v=R.domElement,sx=v.width/W,sy=v.height/H;x.drawImage(v,f.x*sx,f.y*sy,f.w*sx,f.h*sy,0,0,c.width,c.height);
  Snd.shut();$('fl').className='';void $('fl').offsetWidth;if(!calm)$('fl').className='on';
  if(!e.main){G.streak=0;Media.photo=2;Snd.bad();return deliver({title:'',n:0,pts:0,tags:[{t:'No storm',p:0,c:'dull'}],line:lineOf('none')})}
  Media.photo=Media.PHOTO_WAIT;const r=worth(e,'photo'),pts=finishScore(e,r,'photo');
  const cp=document.createElement('canvas');cp.width=480;cp.height=300;cp.getContext('2d').drawImage(c,0,0,480,300);
  deliver({title:e.tors.length>1?'Double tornado':e.main.n,n:r.n,pts,tags:r.tags,still:cp,e,line:lineOf(e.tors.length>1&&Media.count.two<3?'twin':r.like>.85?'copy':r.like<.24&&r.n>2&&Media.log.length>2?'fresh':'s'+r.n)})}
// put a photo or clip on the air: the print, its stars and chips, and Dot's reaction
// the three best chips; a small one says how many more there were
const few=l=>{const q=[...l].sort((a,b)=>(b.p||0)-(a.p||0));return q.length<5?l:[...q.slice(0,3),{t:`${q.length-3} more`,p:q.slice(3).reduce((s,t)=>s+(t.p||0),0),c:'dull'}]};
function deliver(o){
  Mods.run('deliver',o); // may change o.pts, o.tags, o.line, o.n, or add o.extra (HTML shown under the chips)
  hype(o.pts);Snd.win(o.n);
  if(o.n){const s={stamp:G.t,c:o.still,n:o.n,pts:o.pts,t:o.title};if(o.clip){s.c=document.createElement('canvas');s.c.width=288;s.c.height=180;s.f=o.clip;const old=G.shots.filter(q=>q.f);if(old.length>3){old[0].c.getContext('2d').drawImage(old[0].f[old[0].f.length>>1],0,0);old[0].f=null;old[0].wasClip=1}}G.shots.push(s)}
  K.clip=o.clip||null;$('air').classList.toggle('clip',!!o.clip);if(o.clip)playClip($('ph'),o.clip);
  $('phS').innerHTML=stars(o.n);$('phH').textContent='+'+o.pts.toLocaleString('en-US')+' hype';$('phT').innerHTML=chipRow(few(o.tags))||'<li class="sign dull">Nothing in the frame</li>';$('phF').innerHTML=DOT;$('phL').textContent=o.line;$('phX').innerHTML=o.extra||'';
  $('air').classList.add('on');G.mode='air';K.air=performance.now();K.airFor=(o.clip?6200:o.tags.length>4?4800:3800)+(o.extraMs||0)}
const playClip=(c,f)=>c.getContext('2d').drawImage(f[Math.floor(performance.now()/150)%f.length],0,0,c.width,c.height);
function endAir(now){if(G.mode!=='air'||now!==true&&performance.now()-K.air<450)return;$('air').classList.remove('on');G.mode='cam';closeCam()}

// ===== Frame =====
function render(){
  const e=cam.position,k=P0,sn=Math.sin(k.yaw),cs=-Math.cos(k.yaw),wet=K.rain||0,L=RIGS[crew().id].ax[0]+1;
  U.uEye.value.copy(e);sky.position.copy(e);U.uCar.value.set(k.x,k.z,sn,cs);U.uWet.value=wet;
  // lamps of the rig, for the road, props, rain and dust
  const gp=k.gp||0,brake=k.braking||k.park||inp.drift&&G.mode==='drive'?1:.4;U.uLmp.value.set(k.x+sn*(L-.1),k.y+.95+gp*L,k.z+cs*(L-.1));U.uLmD.value.set(sn*Math.cos(gp),Math.sin(gp)-.012,cs*Math.cos(gp)).normalize();
  U.uTail.value.set(k.x-sn*(L+.35),rig&&rig.visible?k.y+.95:-99,k.z-cs*(L+.35),rig&&rig.visible?brake*(.12+.75*U.uNight.value):0);
  // dust drawn in around each tornado, and what sunlit dust looks like from here
  for(let i=0;i<3;i++){const t=storms[i]&&storms[i].tor,w=U.uTw.value[i];if(t&&t.str>.01)w.set(t.x,t.z,t.str*.6,(t.o.f[0]+9)*2.2+55);else w.z=0}
  const F=U.uSun.value,look=cl(-(F.x*Math.sin(-cam.rotation.y)*-1+F.z*-Math.cos(cam.rotation.y))*.5+.5),u=U.uSkyUp.value,c=U.uSunC.value,d=U.uDust.value;
  {const g=.16+.3*look*look,m=(d.r+d.g+d.b)*.13+.03,f=(d,u,c)=>(d*.6+m)*(u*1.1+c*g);U.uDustL.value.setRGB(f(d.r,u.r,c.r),f(d.g,u.g,c.g),f(d.b,u.b,c.b))}
  weather();drawStorms();if(G.on)drawRoute();else chev.count=0;poseRig();Post.render();grabClip()}
let hudT=0,rT=0,qT=0,pT=0;
const NAV={s:'M24 44V10M11 22 24 8l13 14',l:'M36 44V25q0-9-9-9H11M21 4 9 16l12 12',r:'M12 44V25q0-9 9-9h16M27 4l12 12-12 12',u:'M37 44V19q0-11-12-11T13 19v17M2 26l11 12 11-12'};
const H0={}; // what the HUD shows now, so that the page is touched only when something changes
const hset=(k,v,f)=>{if(H0[k]!==v){H0[k]=v;f(v)}};
function hud(dt){
  hset('driveGear',P0.park?'Park':P0.reverse?'Reverse':P0.neutral?'Neutral':'Drive',gear=>{
    $('driveGear').textContent=gear[0]+' ▾';
    $('spd').setAttribute('aria-label',gear+'. Shift gears (X)');
    $('bGo').querySelector('svg').style.transform=P0.reverse?'rotate(180deg)':'';
    $('bGo').querySelector('span').textContent=P0.reverse?'Back':G.cruise?'Cruise':'Go';
  });
  hset('mph',Math.round(Math.abs(P0.sp)*2.237),v=>{const n=$('spdN');n.textContent=v;n.classList.toggle('three',v>99)});
  hset('b',Math.round(cl(Math.abs(P0.sp)/crew().v)*48)/48,v=>$('bGo').style.setProperty('--b',v)); // the pedal's ring shows speed
  hset('park',P0.park?1:advancedDrive()?2:0,v=>{const g=$('bDrift');g.classList.toggle('stop',v===1);g.querySelector('.lb').textContent=v?'Brake':'Drift'});
  hudT-=dt;if(hudT<0){hudT=.12;
    hset('hyp',G.hype.toLocaleString('en-US'),v=>$('hyp').textContent=v);hset('hypL',G.streak>1&&G.streakT>0?'hype, streak '+G.streak:'hype',v=>$('hypL').textContent=v);
    const g=DAYS[G.day].goal,bar=$('goal');hset('day',G.day,()=>[1,2].forEach(i=>bar.children[i].style.left=g[i-1]/g[2]*100+'%'));hset('goal',Math.round(cl(G.hype/g[2])*200)/2,v=>bar.children[0].style.width=`calc(${v}% - 2px)`);
    const l=Math.max(0,G.len-G.t);hset('clk',(l/60|0)+':'+String(l%60|0).padStart(2,'0'),v=>$('clk').textContent=v);hset('late',l<60,v=>$('clkW').classList.toggle('late',v));
    const hp=cl(P0.hp);hset('hp',Math.round(hp*24)/24,v=>$('rig').querySelector('u').style.height=v*100+'%');hset('hpc',hp<.35?'low':hp<.65?'mid':'',v=>$('rig').className='panel '+v);
    const s=storms[G.target],tn=route.turn;if(s){const o=s.tor||s,D=Math.hypot(o.x-P0.x,o.z-P0.z),A=$('navA');if(tn){hset('na',tn.k,v=>A.setAttribute('d',NAV[v]));hset('nr',0,()=>A.parentNode.style.transform='');hset('nd',tn.k==='u'?'Turn back':mi(tn.d),v=>$('navD').textContent=v);hset('nt',s.id+', '+mi(D),v=>$('navT').textContent=v)}
      else{hset('na','s',v=>A.setAttribute('d',NAV[v]));hset('nr',Math.round(angd(P0.yaw,Math.atan2(o.x-P0.x,-(o.z-P0.z)))*57.3),v=>A.parentNode.style.transform=`rotate(${v}deg)`);hset('nd',mi(D),v=>$('navD').textContent=v);hset('nt',s.id+(s.st==='tor'?' tornado':s.st==='rot'?' rotating':' storm'),v=>$('navT').textContent=v)}}
    let hot=false;for(const q of storms){if(!q)continue;const t=q.tor,D=Math.hypot((t||q).x-P0.x,(t||q).z-P0.z);if(t&&t.d>.5&&D<1000||q.st==='rot'&&D<620)hot=true}hset('hot',hot&&Media.photo<=0,v=>$('bCam').classList.toggle('hot',v));
    for(const[id,t,T,n]of[['bCam',Media.photo,Media.PHOTO_WAIT,'Camera'],['bVid',Media.clip,Media.CLIP_WAIT,'Video']])hset(id,Math.ceil(cl(t/T)*40)/40,v=>{const b=$(id);b.style.setProperty('--cd',v);if(b.classList.contains('cool')!==v>0){b.classList.toggle('cool',v>0);b.querySelector('.lb').textContent=v>0?'Sending':n}})}
  rT-=dt;if(rT<0){rT=.15;drawRadar($('mini'),2000*radarX(),false)}
}

// ===== Camera readouts, focus bracket and the zoom ring =====
const lensMM=fov=>12/(Math.tan(fov/114.6)*K.fr.h/H), mmZoom=f=>{const a=portrait()?108:84,b=portrait()?13:6;return Math.log(2*Math.atan(12/f*H/K.fr.h)*57.3/a)/Math.log(b/a)};
function camReadout(e){
  const mm=lensMM(cam.fov),nt=DAYS[G.day].night,want=Math.max(mm*1.2,nt>.6?40:250);$('lF').textContent=Math.round(mm)+' mm';$('lS').textContent='1/'+[30,60,125,250,500,1000,2000].find(v=>v>=want||v===2000);
  const ev=cl(-.55*nt-(K.rain||0)*.7+U.uFl.value.w*1.4+Math.sin(K.t*.9)*.12,-2,2);$('ev').firstElementChild.style.transform=`translateX(${ev*15.1}px)`;
  const c=$('foc');let q=null;if(K.sub&&storms[K.sub.k]===K.sub&&e.k!=='none'){subjPoint(K.sub,_v);q=project(_v.x,_v.y,_v.z)}
  c.className=!q||Math.abs(q[0])>.86||Math.abs(q[1])>.8?'no':e.q>=.8&&e.fill>=.5&&e.fill<=1.3?'ok':'';if(q){c.style.left=(cl(q[0],-1,1)*.5+.5)*100+'%';c.style.top=(cl(q[1],-1,1)*.5+.5)*100+'%'}}
// The zoom ring, seen from above: numbers are engraved on the barrel, and the ribbed grip turns under your finger.
function drawRing(){if(K.ring===K.zoom)return;K.ring=K.zoom;const c=$('ring'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const at=z=>12+z*(w-24),R=w/2*1.05,X=at(K.zoom),t0=Math.asin(cl((X-w/2)/R,-1,1)),y0=29,y1=h-7;
  const band=(a,b,c0,c1)=>{const g=x.createLinearGradient(0,0,w,0);[[0,.10],[.10,.42],[.27,1],[.42,.74],[.70,.36],[.90,.16],[1,.05]].forEach(([p,k])=>g.addColorStop(p,`rgb(${c0.map((v,i)=>Math.round(v+(c1[i]-v)*k)).join()})`));x.fillStyle=g;x.fillRect(0,a,w,b-a)};
  band(0,y0,[9,11,12],[62,68,71]);band(y0,y1,[4,5,6],[40,44,46]);band(y1,h,[10,12,13],[78,85,88]);
  for(let i=-44;i<=44;i++){const t=t0+i*.072;if(Math.abs(t)>1.5)continue;const cs=Math.cos(t),px=w/2+R*Math.sin(t),q=R*.072*cs*.60,l=Math.pow(cl(Math.cos(t+.62)),1.5);x.fillStyle=`rgb(${[52,57,60].map(v=>Math.round(12+v*l)).join()})`;x.fillRect(px-q/2,y0+3,q,y1-y0-6);x.fillStyle=`rgba(255,255,255,${(.38*l).toFixed(2)})`;x.fillRect(px-q/2,y0+3,Math.max(.6,q*.2),y1-y0-6)}
  const v=x.createLinearGradient(0,y0,0,y1);v.addColorStop(0,'#000b');v.addColorStop(.16,'#fff1');v.addColorStop(.5,'#fff0');v.addColorStop(.86,'#0003');v.addColorStop(1,'#000c');x.fillStyle=v;x.fillRect(0,y0,w,y1-y0);
  x.textAlign='center';x.textBaseline='middle';const mm=lensMM(zoomFov(K.zoom));let last=-99;for(const f of[15,20,28,35,50,70,100,135,200,300]){const z=mmZoom(f);if(z<-.005||z>1.005)continue;const a=at(z);if(a-last<33||a<14||a>w-14)continue;last=a;const near=Math.abs(Math.log(mm/f))<.12;x.font='700 14px B612,Overpass,Arial,sans-serif';x.fillStyle=near?'#ffc94a':'#eef2f0';x.globalAlpha=near?1:.55+.45*cl(Math.cos(Math.asin(cl((a-w/2)/R,-1,1)))*1.2);x.fillText(f,a,11.5);x.fillRect(a-.75,20,1.5,6);x.globalAlpha=1}
  x.fillStyle='#000a';x.fillRect(X-3.5,y0,7,y1-y0);x.fillStyle='#ff9d1e';x.fillRect(X-2,y0-3,4,y1-y0+1);x.fillStyle='#ffd79a';x.fillRect(X-2,y0-3,1.2,y1-y0+1)}
function step(dt){ // dt is real time
  K.t+=dt;const slow={cam:.13,air:.03,radar:.05,pause:0,end:.15,...Mods.slow}[G.mode]??1;const d=dt*slow;U.uT.value+=G.on?d:dt;
  for(const b of bolts)if(b.t>0){b.t-=d+(G.on?0:0);if(!G.on)b.t-=dt;b.m.material.opacity=cl(b.t/b.life*1.6)*(calm?1:.65+.35*Math.sin(b.t*70));if(b.t<=0)b.m.visible=false}
  U.uFl.value.w*=Math.exp(-(G.on?d:dt)*5);
  if(G.on&&d>0){
    if(G.went!==0)G.t+=d;G.streakT-=d;for(let n=Math.max(1,Math.ceil(d/.022)),i=0;i<n;i++)stepCar(d/n);if(P0.tow){P0.tow=0;toRoad()}
    for(const s of[...storms])if(s)stepStorm(s,d,P0.x,P0.z);stepSky(d);Mods.run('step',d);stepTraffic(d);stepParts(d);stepClip(d);
    if(Math.hypot(P0.x-built.x,P0.z-built.z)>150)populate(P0.x,P0.z);spinners(d);
    pT-=d;if(pT<0){pT=.25;plan();touchdownCall()}stepMsg(G.mode==='drive'?dt:d);
    if(G.len-G.t<60&&!G.late){G.late=1;say(lineOf('late'),'warn')}
    if(G.t>=G.len&&G.mode==='drive'&&P0.air<=0&&!Media.rec)finish()
  }else if(!G.on){spinners(dt);stepParts(dt);K.zap=(K.zap??2)-dt;if(K.zap<0){K.zap=rnd(3,7);const s=storms[0];if(s)strike(s.x+rnd(120,620),s.z-rnd(60,420),true)}}
  let core=0;if(G.on)core=P0.core||0;K.rain=mix(K.rain||0,cl(core*1.15),1-Math.exp(-dt*3));
  setCam(dt);
  if(G.mode==='drive'){hud(dt);Mods.run('hud',dt)}Mods.run('tick',dt);
  if(G.mode==='cam'){drawRing();qT-=dt;if(qT<0){qT=.09;const e=readFrame(K.fr),m=e.main,like=m?likeness(e,'photo'):0,v=m?m.base*(1-.9*Math.pow(like,1.5))+e.items.reduce((q,i)=>q+i.p*[1,.5,.22,.08][Math.min(Media.count[i.key]||0,3)],0):0,n=!m?0:v<140?1:v<340?2:v<680?3:v<1200?4:5;
    $('q').style.setProperty('--q',m?cl(.04+v/1500).toFixed(3):.04);camReadout(m||{k:'none',D:0});$('qT').textContent=['No storm','Weak','Okay','Good','Great','Wow'][n];$('subj').textContent=m?(e.tors.length>1?'Double tornado':m.n)+(m.D?', '+mi(m.D):''):'No storm in the frame';
    $('hint').textContent=!m?'Drag to find the storm':like>.8?'You already sent this one':m.fill<.5?'Zoom in a little':m.fill>1.3?'Zoom out a little':m.q<.8?'Center it':e.items.some(i=>!Media.count[i.key])?'Something new in the frame':'Hold it there'}}
  if(G.mode==='air'&&K.clip)playClip($('ph'),K.clip);if(G.mode==='end')for(const q of G.shots)if(q.f&&q.c.isConnected)playClip(q.c,q.f);
  if(G.mode==='air'&&performance.now()-K.air>(K.airFor||3600))endAir()
  if(G.mode==='radar'){rT-=dt;if(rT<0){rT=.12;drawRadar($('big'),Learn.range()||3500*radarX(),true);cells()}}
  let roar=0,sir=0;if(G.on)for(const s of storms){const t=s&&s.tor;if(!t||t.str<.1)continue;const D=Math.hypot(t.x-P0.x,t.z-P0.z);roar=Math.max(roar,Math.pow(cl(1-D/1100),2)*t.str);sir=Math.max(sir,cl(1-D/1900)*t.str)}
  Snd.tick({sp:P0.sp,boost:0,roar,rain:K.rain,siren:sir,menu:!G.on||G.mode==='pause'||G.mode==='end'});
}

// ===== Screens =====
const show=id=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);$('hud').classList.toggle('away',!!id);K.cover=/^(hub|shop|days|end|guide|quiz|mates|meet|fore|who|fam)$/.test(id)};
function poster(q){ // the scene behind the menus; q puts the storm behind the parked rig
  const d=Math.min(DAYS.length-1,0);place(d);P0.sp=0;const s=newStorm(0,P0.x+760,P0.z-150,'tor',30);s.dur=1e9;touch(s,1,1e9);Object.assign(s.tor,{d:1,str:1,x:P0.x+715,z:P0.z-150,down:true});if(q){s.x=P0.x+430;s.z=P0.z-600;s.tor.x=s.x-30;s.tor.z=s.z+20}s.t=40;s.g=1;setRig()}
function title(){Career.on=false;G.on=false;G.mode='title';show('title');$('hud').classList.remove('on');$('cam').classList.remove('on');$('rank').textContent=SAVE.hype?`${rankOf(SAVE.hype)}, ${SAVE.hype.toLocaleString('en-US')} career hype`:'Pick a chaser, race to the storm, get the shot';$('bStart').textContent='Single chase';$('bCareer').hidden=false;$('bCareer').textContent=SAVE.career?'Continue career':'Start career';if(SAVE.career)$('rank').textContent=(SAVE.career.fav?'Dot’s favorite':'Show '+(SAVE.career.show+1))+' · '+rankOf(SAVE.hype||0)+' · '+(SAVE.hype||0).toLocaleString('en-US')+' hype'}
function crewCard(){const c=crew(),v=['Speed','Handling','Armor','Camera'],e=$('crewCard');
  // keep the rating rows in place so that the reflectors light up or go out when the chaser changes
  if(!e.firstElementChild)e.innerHTML=`<div class="who"></div><div class="stats">${v.map(n=>`<span>${n}</span><i><u style="--v:0"></u></i>`).join('')}</div><p class="perk"></p>`;
  e.children[0].innerHTML=`${c.pic}<div><h3>${c.name}</h3><p>Drives the ${c.rig}. “${c.hi}”</p></div>`;e.children[2].textContent=c.perk;e.querySelectorAll('u').forEach((u,i)=>u.style.setProperty('--v',Math.round(c.st[i]*10)/10))}
function goCrew(){Snd.init();poster(1);G.on=false;G.mode='crew';show('crew');$('hud').classList.remove('on');crewCard()}
function turn(n){G.crew=(G.crew+n+CREW.length)%CREW.length;setRig();crewCard();Snd.tick2();save()}
const open_=i=>Career.on?careerOpen(i):i===0||(SAVE.best[i-1]&&SAVE.best[i-1].s>0);
function goDays(){
  G.mode='days';show('days');
  const list=$('dayList');
  list.innerHTML=DAYS.map((d,i)=>{
    const open=!!open_(i),best=SAVE.best[i],earned=best?.s||0;
    const next=d.goal[earned];
    const hint=open
      ? d.risk+' '+d.n+'/5'+(best?', best '+best.h.toLocaleString('en-US'):'')
      : Career.on?'Opens for a '+DEALS[i][1].toLowerCase():'Earn a star on day '+i;
    const goal=open&&next?'Next star at '+next.toLocaleString('en-US')+' hype':'';
    return `<button class="sign day" data-d="${i}" ${open?'':'disabled'}>
      <em style="--k:${open?d.col:'#a9b0ac'}" aria-label="Day ${i+1}"><small style="font-size:15px">Day ${i+1}</small></em>
      <span><strong>${d.name}</strong><span style="display:block">${hint}</span>${goal?'<span style="font-size:13px">'+goal+'</span>':''}</span>
      <span class="stars" aria-label="${earned} of 3 stars">${stars(earned,3)}</span></button>`;
  }).join('');
  list.scrollTop=0;drawMap();
}
// The outlook map: the central plains drawn from rough state lines and rivers, one nested risk area per chase day,
// and a scalloped dryline running down the west. Locked days show only their outline.
function drawMap(){
  const c=$('map'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);x.lineJoin='round';
  const kx=.79,sp=Math.min(w/8.6/kx,h/10.7),cx=-99.0,cy=38.45,X=l=>w/2+(l-cx)*kx*sp,Y=t=>h/2-(t-cy)*sp,path=(p,close)=>{x.beginPath();for(const[a,b]of p)x.lineTo(X(a),Y(b));if(close)x.closePath()};
  // land: pale relief, a little darker and greener to the east
  let g=x.createLinearGradient(0,0,w,h*.3);g.addColorStop(0,'#cdbf9f');g.addColorStop(.45,'#d6cdb0');g.addColorStop(1,'#bcc3a2');x.fillStyle=g;x.fillRect(0,0,w,h);
  const R=(i,j)=>HS(i,j,9);for(let i=0;i<420;i++){const a=R(i,1)*w,b=R(i,2)*h,r=6+R(i,3)*30,west=1-a/w;x.save();x.translate(a,b);x.rotate(-.5+R(i,4)*.5);x.scale(1,.34);g=x.createLinearGradient(-r*.5,-r,r*.5,r);g.addColorStop(0,`rgba(255,250,230,${.10+.14*west})`);g.addColorStop(.5,'#fff0');g.addColorStop(1,`rgba(84,66,38,${.08+.13*west})`);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore()}
  const MO=[[-98.5,43],[-97.9,42.8],[-97,42.75],[-96.5,42.5],[-96.3,42.2],[-96.1,41.6],[-95.9,41.1],[-95.85,40.7],[-95.3,40],[-94.9,39.75],[-95.1,39.5],[-94.6,39.1]],RED=[[-94.48,33.64],[-95.2,33.9],[-96,33.75],[-96.6,33.85],[-97.2,33.8],[-97.9,34],[-98.6,34.15],[-99.2,34.25],[-99.7,34.45],[-100,34.56]];
  // counties, then rivers, then states
  x.beginPath();for(let a=-110;a<-86;a+=.52){x.moveTo(X(a),0);x.lineTo(X(a),h)}for(let b=30;b<47;b+=.42){x.moveTo(0,Y(b));x.lineTo(w,Y(b))}x.lineWidth=.6;x.strokeStyle='#6a5d4333';x.stroke();
  x.strokeStyle='#5f8ea6';x.lineWidth=1.1;for(const p of[[[-109,42.4],[-106,42.6],[-104,41.9],[-102.5,41.3],[-101,41.1],[-100,40.9],[-98.7,40.7],[-97.4,41.35],[-96,41.05]],[[-106,38.5],[-104,38.1],[-102,38.05],[-100,37.75],[-99,38.3],[-98,37.9],[-97.3,37.6],[-97,37],[-96.2,36.1],[-95.3,35.7],[-94.4,35.4],[-92.3,34.7],[-91,33.8]],[[-105,35.9],[-103.5,35.4],[-101.5,35.6],[-100,35.9],[-98.5,35.6],[-96.5,34.9],[-95.4,35.4]],[[-94.6,39.1],[-92.5,38.7],[-90.5,38.7]],[[-100.5,46],[-100.3,44.4],[-98.5,43]]]){path(p);x.stroke()}
  x.strokeStyle='#5b4f3a';x.lineWidth=1.5;for(const p of[MO,RED,[[-112,41],[-102.05,41]],[[-102.05,41],[-102.05,37]],[[-112,37],[-94.62,37]],[[-102.05,40],[-95.3,40]],[[-104.05,47],[-104.05,41]],[[-104.05,43],[-98.5,43]],[[-103,37],[-103,36.5],[-100,36.5],[-100,34.56]],[[-103.03,36.5],[-103.05,32],[-112,32]],[[-94.62,39.1],[-94.62,36.5],[-94.43,35.4],[-94.48,33.64],[-94.04,33.5],[-94.04,30]],[[-94.62,36.5],[-88,36.5]],[[-96.5,42.5],[-96.45,47]],[[-95.77,40.58],[-88,40.6]],[[-96.45,43.5],[-88,43.5]],[[-94.04,33.02],[-88,33.02]]]){path(p);x.stroke()}
  // the dryline
  x.beginPath();const DL=t=>-102.15+.55*Math.sin((t-34)*.62)+(t-38)*.05;for(let b=33;b<=44;b+=.1)x.lineTo(X(DL(b)),Y(b));x.lineWidth=2.2;x.strokeStyle='#8a4a1c';x.stroke();for(let b=33.3;b<44;b+=.72){x.beginPath();x.arc(X(DL(b)),Y(b),sp*.145,-Math.PI/2,Math.PI/2);x.fillStyle='#d8cba9';x.fill();x.lineWidth=1.8;x.stroke()}
  // risk areas
  const at=[[-98.3,38.75],[-100.75,34.95],[-99.8,42.0],[-96.75,35.05]],LV=['#8fcf8a','#4c9a52'],E=(o,k,seed)=>{x.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.2832,r=k*(1+.13*Math.sin(a*2+seed*2.1)+.08*Math.sin(a*3+seed*4.7)+.03*Math.sin(a*5+seed));x.lineTo(X(o[0])+Math.cos(a)*r*1.3*sp,Y(o[1])-Math.sin(a+.25)*r*sp)}x.closePath()};
  DAYS.forEach((D,i)=>{const o=at[i],on=open_(i),cols=[...LV,...DAYS.slice(0,i+1).map(q=>q.col)];cols.forEach((q,n)=>{E(o,(on?1.7:1.42)*(1-n/(cols.length+.55)),i+n*.12);if(on){x.globalAlpha=n?.86:.62;x.fillStyle=q;x.fill();x.globalAlpha=1;x.lineWidth=1.3;x.strokeStyle='#2a2118b0';x.stroke()}else if(n===0){x.fillStyle='#ffffff40';x.fill();x.setLineDash([5,4]);x.lineWidth=1.8;x.strokeStyle='#3a3226';x.stroke();x.setLineDash([])}})});
  // numbered plates that match the signs below
  x.textAlign='center';x.textBaseline='middle';x.font='900 15px Overpass,Arial,sans-serif';DAYS.forEach((D,i)=>{const o=at[i],on=open_(i),a=X(o[0]),b=Y(o[1]);x.beginPath();x.roundRect?x.roundRect(a-18,b-12,36,24,5):x.rect(a-18,b-12,36,24);x.fillStyle=on?D.col:'#cfd2cc';x.fill();x.lineWidth=2;x.strokeStyle='#14191b';x.stroke();x.fillStyle='#14191b';x.fillText(D.n+'/5',a,b+1.5)});
  g=x.createRadialGradient(w/2,h/2,h*.4,w/2,h/2,w*.75);g.addColorStop(0,'#0000');g.addColorStop(1,'#1a120a59');x.fillStyle=g;x.fillRect(0,0,w,h)}
function begin(day){
  Snd.init();G.runs=((G.runs||0)+1+(Math.random()*9|0))%11;place(day,Math.random()*4|0);setRig();Object.assign(G,{on:true,mode:'drive',t:0,hype:0,streak:0,streakT:0,ask:null,askN:0,shots:[],target:0,userTarget:false,late:0,tows:0});Career.sold={};msg={t:0,q:[]};Media.reset();$('rec').classList.remove('on');
  G.target=layout(DAYS[day].storms);
  K.yaw=P0.yaw;K.fov=74;K.rain=0;newAsk();$('pop').className='';say(lineOf('start'),'talk',3.2);if(Career.on&&Career.sponsor)msg.q.push({txt:`${Career.sponsor[0]} pays ${money(Career.sponsor[2])} for ${Career.sponsor[1]}.`,cls:'talk',d:4});if(!SAVE.tips4){SAVE.tips4=1;const kb=matchMedia('(hover:hover) and (pointer:fine)').matches,tip=(txt,d=4.6)=>msg.q.push({txt,cls:'talk',d,ttl:60});tip(kb?'Hold the up arrow to go, and use left and right to turn. The rig holds its lane.':'Hold Go to drive, and slide your left thumb to turn. The rig holds its lane.');}
  P0.vx=Math.sin(P0.yaw)*12;P0.vz=-Math.cos(P0.yaw)*12;show('');$('air').classList.remove('on');$('cam').classList.remove('on');$('hud').classList.add('on');rig.visible=true;P0.road=null;plan();save();Mods.run('begin',day)}
function finish(){
  Mods.run('finish'); // before scores are saved: last chance to change G.hype
  G.mode='end';const g=DAYS[G.day].goal,n=g.filter(v=>G.hype>=v).length,b=SAVE.best[G.day],r0=rankOf(SAVE.hype);SAVE.hype+=G.hype;if(!b||G.hype>b.h)SAVE.best[G.day]={h:G.hype,s:Math.max(n,b?b.s:0)};save();const r1=rankOf(SAVE.hype);if(Career.on)paycheck();
  $('hud').classList.remove('on');$('endH').textContent=r1!==r0&&!Career.on?'New rank: '+r1:['Tough day out there','Dot liked that','Dot loved that','Dot can’t stop talking about it'][n];$('endN').textContent=G.hype.toLocaleString('en-US');$('endS').innerHTML=stars(n,3);$('endF').innerHTML=DOT;
  $('endL').textContent=!G.shots.length?'No photos? Tap the yellow camera when it pulses, honey. That’s the job.':n===0?`${(g[0]-G.hype).toLocaleString('en-US')} more hype earns a star. Try zooming in for a tighter frame.`:n<3?`Great show. ${g[n].toLocaleString('en-US')} hype gets you the next star.`:'Best show we have ever done. I mean that.';
  const L=[...G.shots].sort((a,b)=>b.pts-a.pts).slice(0,10);$('reel').style.display=L.length?'':'none';$('rP').style.display=$('rN').style.display=L.length>1?'':'none';$('reel').replaceChildren(...L.map(s=>{const f=document.createElement('figure'),q=document.createElement('div'),p=document.createElement('span'),c=document.createElement('p');f.className='print';q.className='paper';p.className='gloss';c.className='cap';p.append(s.c);c.innerHTML=`<span>${s.t}</span><span>+${s.pts.toLocaleString('en-US')}</span>`;if(Number.isFinite(s.stamp)){
    const stamp=document.createElement('small');
    stamp.textContent=ChaseJournal.clock(s.stamp)+' · '+(s.f||s.wasClip?'Video':'Photo');
    stamp.style.cssText='display:block;text-align:left;font:700 13px/1.4 system-ui;color:#3d494b';
    q.append(p,c,stamp);
  }else q.append(p,c);
  f.append(q);return f}));$('reel').scrollLeft=0;
  const nx=G.day+1<DAYS.length&&open_(G.day+1);$('bAgain').textContent=nx&&n?'Next day':'Chase again';G.next=nx&&n?G.day+1:G.day;if(Career.on)$('bAgain').textContent=`See your pay: ${money(Career.s.last.sum)}`;$('bCrew').hidden=Career.on;show('end');Snd.win(n+2);Mods.run('ended',n)}
let cellKey='';
function cells(){const l=storms.filter(Boolean).map(s=>({s,D:Math.hypot(s.x-P0.x,s.z-P0.z)})).sort((a,b)=>a.D-b.D),k=l.map(o=>o.s.id+stText(o.s)+mi(o.D)).join()+G.target;if(k===cellKey)return;cellKey=k;$('cells').innerHTML=l.map(({s,D})=>`<button class="sign" data-k="${s.k}" aria-pressed="${G.target===s.k}"><em>${s.id[0]}</em><span>${s.id}: ${stText(s)}</span><span>${mi(D)}</span></button>`).join('')}
function openRadar(){if(G.mode!=='drive'||Media.rec)return;G.mode='radar';cellKey='';show('radar');cells();rT=0;Snd.tick2()}
function closeRadar(){if(G.mode!=='radar')return;G.mode='drive';show('');plan()}
// graphics: auto lowers detail when frames run slow and remembers it; the player can pin it either way
const GFX={auto:'auto',full:'best',light:'battery saver'},gfxLabel=()=>$('bGfx').textContent='Graphics: '+GFX[SAVE.gfx||'auto'];
function setGfx(v){SAVE.gfx=v;save();if(v==='auto')Pace.start();else Pace.pin(v==='full'?2:0,v==='full'?1.75:1.2);gfxLabel()}
function syncDriving(){
  const expert=advancedDrive(),button=$('bDriving');
  button.textContent='Driving · '+(expert?'Advanced':'Beginner');
  button.setAttribute('aria-pressed',String(expert));
  $('bHand').hidden=!expert;
  $('bDrift').querySelector('kbd').textContent=expert?'↓':'Space';
  $('transmission').hidden=true;
}
function park(on){if(on){$('transmission').hidden=true;if(G.mode!=='drive')return;G.mode='pause';syncDriving();$('bSnd').textContent='Sound: '+(G.snd?'on':'off');$('bMus').textContent='Music: '+(G.mus?'on':'off');gfxLabel();$('bQuit').textContent=Career.on?'End the show':'Quit to crew';show('pause')}else if(G.mode==='pause'){G.mode='drive';show('');Snd.init();if(advancedDrive())pop('Advanced · Manual steering and braking')}}

// ===== Controls =====
// A tap counts only on the control the finger went down on. Some screens open or close on pointerdown, and the click
// that follows would otherwise land on whatever has just appeared under the same finger.
let pressed=null;
addEventListener('pointerdown',e=>{pressed=e.target.closest('button,input')},true);
addEventListener('click',e=>{if(e.detail===0)return; // keyboard or script
  const b=e.target.closest('button,input');if(b&&b!==pressed){e.stopImmediatePropagation();e.preventDefault()}},true);
const tap=(id,f)=>$(id).addEventListener('click',f);
const padDot=v=>{const p=$('pad');p.lastElementChild.style.transform=`translateX(${v*p.clientWidth*.235}px)`};
if(!noGL){
  tap('bStart',()=>{Career.on=false;goCrew()});tap('bCareer',()=>{
    if(!SAVE.career)return chooseDriving(true);
    Career.on=true;goHub()
  });tap('hubGo',()=>{fitGear();goDays()});tap('hubShop',goShop);tap('hubCrew',goCrew);tap('hubRig',()=>goGarage('hub'));tap('bRig',()=>goGarage('crew'));initGarage();Mods.run('init');tap('hubX',()=>{poster();title()});tap('shopX',goHub);
  $('hubSpon').addEventListener('click',e=>{const b=e.target.closest('button');if(b){Career.sponsor=offers()[+b.dataset.o];for(const q of $('hubSpon').querySelectorAll('button'))q.setAttribute('aria-pressed',q===b);Snd.tick2()}});$('shop').addEventListener('click',e=>{const b=e.target.closest('.item');if(b&&!b.disabled)b.dataset.g!==undefined?buy('g',+b.dataset.g):buy('h',+b.dataset.h)});
  tap('bBack1',()=>{if(Career.on&&SAVE.career)goHub();else{poster();title()}});tap('bBack2',()=>Career.on?goHub():goCrew());tap('bPrev',()=>turn(-1));tap('bNext',()=>turn(1));tap('bPick',()=>{save();Career.on?goHub():goDays()});
  $('dayList').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!Mods.any('pick',+b.dataset.d))begin(+b.dataset.d)});
  tap('bRadar',openRadar);tap('bRX',closeRadar);tap('mRef',()=>vel(false));tap('mVel',()=>vel(true));const vel=v=>{G.vel=v;$('mRef').setAttribute('aria-pressed',!v);$('mVel').setAttribute('aria-pressed',v);rT=0};
  $('cells').addEventListener('click',e=>{const b=e.target.closest('button');if(b){G.target=+b.dataset.k;G.userTarget=true;G.tcy=storms[G.target].cy;Snd.tick2();plan();rT=0}});
  const choice=$('driveChoice');
  function chooseDriving(start=false){
    choice.dataset.start=start?'1':'0';
    $('driveTitle').textContent=start?'Choose your driving mode':'Driving settings';
    for(const b of choice.querySelectorAll('[data-drive]')){
      if(start)b.removeAttribute('aria-pressed');
      else b.setAttribute('aria-pressed',String(+b.dataset.drive===+advancedDrive()))
    }
    choice.showModal()
  }
  tap('bDriving',()=>chooseDriving());
  tap('hubDriving',()=>chooseDriving());
  tap('driveCancel',()=>choice.close());
  choice.addEventListener('keydown',e=>e.stopPropagation());
  for(const b of choice.querySelectorAll('[data-drive]'))b.onclick=()=>{
    const start=choice.dataset.start==='1';
    choice.close();
    if(start)Career.on=true;
    SAVE[Career.on?'careerDriving':'advancedDrive']=+b.dataset.drive;
    if(G.mode==='pause'&&$('bDriving').getAttribute('aria-pressed')!==String(advancedDrive())){
      Touch.resetCruise();
      for(const key in inp)inp[key]=0;
      P0.tn=P0.pref=null;P0.cap=P0.endCap=1e9;
      P0.hold=P0.drift=P0.steer=0;
      P0.assist=advancedDrive()?0:1
    }
    syncDriving();save();
    if(start)goCrew()
  };
  tap('bPause',()=>park(true));tap('bRes',()=>park(false));tap('bSnd',()=>{G.snd=!G.snd;save();$('bSnd').textContent='Sound: '+(G.snd?'on':'off')});tap('bMus',()=>{G.mus=!G.mus;save();$('bMus').textContent='Music: '+(G.mus?'on':'off')});tap('bQuit',()=>Career.on?finish():goCrew());
  tap('bAgain',()=>Career.on?goHub():Mods.any('pick',G.next)||begin(G.next));tap('bCrew',goCrew);const rl=n=>$('reel').scrollBy({left:n*$('reel').clientWidth*.6,behavior:calm?'auto':'smooth'});tap('rP',()=>rl(-1));tap('rN',()=>rl(1));
  $('air').addEventListener('pointerdown',endAir);tap('bCamX',()=>{if(performance.now()-K.camAt>400)closeCam()});
  $('shut').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();snap()});$('shut').addEventListener('keydown',e=>{if(e.key==='Enter')snap()});
  $('bCam').addEventListener('pointerdown',e=>{e.preventDefault();openCam()});tap('bCam',e=>{if(e.detail===0)openCam()});
  $('bVid').addEventListener('pointerdown',e=>{e.preventDefault();rollClip()});$('recX').addEventListener('pointerdown',e=>{e.preventDefault();if(Media.rec&&Media.rec.t>.4)cutClip()});
  const hold=(id,k)=>{const b=$(id),up=e=>{if(e.pointerId!==own)return;own=null;inp[k]=0;b.classList.remove('dn')};let own=null;addEventListener('blur',()=>{own=null;b.classList.remove('dn')});b.addEventListener('pointerdown',e=>{e.preventDefault();if(own!==null)return;own=e.pointerId;b.setPointerCapture(e.pointerId);if(k==='drift')brakeDown(e.timeStamp);else inp[k]=1;b.classList.add('dn')});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up)};hold('bHand','hand');hold('bDrift','drift');hold('bGo','go');
  const pad=$('pad');
  let pid=null,thumb=null,pending=null;
  const resetPad=()=>{
    pid=thumb=pending=null;inp.ana=0;padDot(0);pad.setAttribute('aria-valuenow','0');
  };
  // Use the visible pad center, even if CSS has scaled it for a tablet.
  const steerAt=x=>{
    const r=pad.getBoundingClientRect();
    if(!r.width)return resetPad();
    const offset=(x-r.left)/r.width-.5;
    const v=Math.sign(offset)*cl((Math.abs(offset)-.07)/.21,0,1);
    inp.ana=v;padDot(v);pad.setAttribute('aria-valuenow',v.toFixed(2));
  };
  pad.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')pending=e.pointerId;
    if(thumb!==null||pid!==null&&e.pointerType!=='touch')return;
    e.preventDefault();pid=e.pointerId;steerAt(e.clientX);
    try{pad.setPointerCapture(pid)}catch{} // window listeners also cover capture failure
  });
  addEventListener('pointermove',e=>{if(thumb===null&&e.pointerId===pid)steerAt(e.clientX)},true);
  for(const n of ['pointerup','pointercancel','lostpointercapture']){
    addEventListener(n,e=>{if(e.pointerId===pid&&(n!=='lostpointercapture'||(thumb===null&&e.target===pad)))resetPad()},true);
  }
  // Safari can deliver both event streams. Once a native touch owns the
  // pad, ignore duplicate pointer events and track only that finger.
  pad.addEventListener('touchstart',e=>{
    if(e.cancelable)e.preventDefault();
    const pointer=pending;pending=null;
    if(!e.changedTouches.length)return;
    if(thumb!==null&&Array.from(e.touches||[]).some(t=>t.identifier===thumb)&&
       !Array.from(e.changedTouches).some(t=>t.identifier===thumb))return;
    const t=e.changedTouches[0];pid=pointer;thumb=t.identifier;steerAt(t.clientX);
  },{passive:false});
  pad.addEventListener('touchmove',e=>{
    if(thumb===null)return;
    if(e.cancelable)e.preventDefault();
    for(const t of Array.from(e.changedTouches))if(t.identifier===thumb)steerAt(t.clientX);
  },{passive:false});
  // Check the full live touch list, including events targeted at the gas pedal.
  // A missed release must never block the next steering press.
  const reconcilePad=e=>{
    if(thumb!==null&&e.touches&&!Array.from(e.touches).some(t=>t.identifier===thumb))resetPad();
  };
  for(const n of ['touchmove','touchend','touchcancel'])
    addEventListener(n,reconcilePad,{capture:true,passive:true});
  addEventListener('pagehide',resetPad);
  addEventListener('orientationchange',resetPad);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPad()});
  // viewfinder: drag to aim, pinch or slide to zoom
  // One finger, the mouse or a trackpad swipe aims and never zooms. Zoom needs a clear pinch, the lens ring, a wheel or + and -.
  const pts=new Map(),cv=$('cam');let pd=0,pinch=0;const setZoom=z=>{K.zoom=cl(z);$('zoom').value=K.zoom*100},aim=(dx,dy)=>{const s=cam.fov/57.3/H;K.ox=cl(K.ox-dx*s,-3.1,3.1);K.oy=cl(K.oy+dy*s,-.8,.8)};
  const gap=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  cv.addEventListener('pointerdown',e=>{if(e.target.closest('button,input')||pts.size>1)return;if($('zoom')===document.activeElement)$('zoom').blur();cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;if(pts.size===2)pd=gap()});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
    if(pts.size===2){const d=gap();if(!pinch&&Math.abs(d-pd)>Math.max(36,pd*.16)){pinch=1;pd=d}if(pinch){setZoom(K.zoom+(d-pd)*.0032);pd=d}else aim(dx/2,dy/2)}else if(pts.size===1)aim(dx,dy)});
  for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(pts.delete(e.pointerId))pinch=0});
  $('zoom').addEventListener('input',e=>{K.zoom=e.target.value/100});$('zoom').addEventListener('pointerup',e=>e.target.blur());
  let swipe=0;cv.addEventListener('wheel',e=>{e.preventDefault();const n=e.timeStamp;if(e.ctrlKey)return setZoom(K.zoom-e.deltaY*.006);if(e.deltaMode===0&&(e.deltaX||e.deltaY%1||Math.abs(e.deltaY)<40))swipe=n+400;if(n<swipe){swipe=n+400;aim(-e.deltaX,-e.deltaY)}else setZoom(K.zoom-Math.sign(e.deltaY)*.05)},{passive:false});
  const selector=$('transmission');
  function showShift(open,hint){
    selector.hidden=!open;
    $('spd').setAttribute('aria-expanded',String(open));
    if(!open)return;
    for(const b of selector.querySelectorAll('button'))
      b.setAttribute('aria-pressed',String(b.dataset.range===driveRange()));
    $('shiftHint').textContent=hint||(P0.park?'Hold ↓ or the Brake pedal to leave Park':'Stop before selecting Park or changing direction');
  }
  function selectRange(range){
    const reason=shiftRange(range);
    showShift(!!reason,reason)
  }
  tap('spd',()=>showShift(selector.hidden));
  for(const b of selector.querySelectorAll('button'))b.onclick=()=>selectRange(b.dataset.range);
  addEventListener('pointerdown',e=>{
    if(!selector.hidden&&!e.target.closest('#transmission,#spd,#bDrift'))showShift(false);
    if((P0.park||P0.neutral)&&e.target.closest('#bGo'))showShift(true)
  },true);
  addEventListener('blur',()=>showShift(false));
  const KEY={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'drift',ArrowDown:'drift',s:'drift',ArrowUp:'go',w:'go'};
  addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key,m=G.mode;if(!(e.target.matches&&e.target.matches('input[type=text],input:not([type]),textarea'))&&Mods.any('key',k,e,m)){e.preventDefault();return}if(m==='drive'){if(k===' '&&advancedDrive()){inp.hand=1;e.preventDefault();return}if(KEY[k]){if(KEY[k]==='go'&&(P0.park||P0.neutral))showShift(true);if(document.activeElement)document.activeElement.blur();if(KEY[k]!=='drift')inp[KEY[k]]=1;else if(!e.repeat)brakeDown(e.timeStamp);e.preventDefault()}else if(e.repeat)return;else if(k==='x')showShift(selector.hidden);
    else if(/^[1-4]$/.test(k))selectRange('PRND'[Number(k)-1]);
    else if(k==='Escape'&&!selector.hidden)showShift(false);else if(k==='c')openCam();else if(k==='v')rollClip();else if(k==='r')openRadar();else if(k==='p'||k==='Escape')park(true)}
    else if(m==='cam'){if(k.startsWith('Arrow')){e.preventDefault();$('zoom').blur()}const s=cam.fov/57.3*.05;if(k==='ArrowLeft')K.ox-=s;else if(k==='ArrowRight')K.ox+=s;else if(k==='ArrowUp')K.oy+=s;else if(k==='ArrowDown')K.oy-=s;else if(k==='+'||k==='=')setZoom(K.zoom+.05);else if(k==='-')setZoom(K.zoom-.05);else if((k===' '||k==='c')&&!e.repeat){e.preventDefault();snap()}else if(k==='Escape')closeCam()}
    else if(m==='air'&&!e.repeat)endAir();else if(m==='radar'&&(k==='r'||k==='Escape'))closeRadar();else if(m==='pause'&&(k==='p'||k==='Escape'))park(false);else if(m==='garage'){if(e.target.id!=='gPlate')garageKey(k,e)}else if(k==='Escape'&&!e.repeat&&(m==='crew'||m==='days'))$(m==='crew'?'bBack1':'bBack2').click();else if(m==='crew'){if(k==='ArrowLeft')turn(-1);if(k==='ArrowRight')turn(1)}});
  addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(k===" ")inp.hand=0;if(KEY[k]&&!(k===" "&&advancedDrive()))inp[KEY[k]]=0});
  addEventListener('blur',()=>{for(const k in inp)inp[k]=0;resetPad();pts.clear();pinch=0});addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){park(true);Snd.pause()}else if(G.on&&G.mode!=='pause'||!G.on&&K.t>1)Snd.init()});
  let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{resize();if(G.mode==='days')drawMap()},W===innerWidth?160:0)});
  // turned from one side to the other the size stays the same, but the notch changes sides
  addEventListener('orientationchange',()=>{for(const t of[60,500])setTimeout(finder,t)});document.fonts&&document.fonts.ready.then(()=>{K.ring=-1;if(G.mode==='days')drawMap()});
  $('dotF').innerHTML=DOT;

  // ===== Go =====
  resize();poster();title();
  tap('bGfx',()=>{Boot.fall=0;try{localStorage.removeItem('dryline.fall2');localStorage.removeItem('dryline.safe2')}catch(e){}const k=Object.keys(GFX);setGfx(k[(k.indexOf(SAVE.gfx||'auto')+1)%3])});if(window.dryStop)K.dpr=1.75;else{setGfx(SAVE.gfx||'auto')}
  const frame=t=>{requestAnimationFrame(frame);if(window.dryStop)return;const ms=Pace.tick(t);if(ms===false)return;
    step(Math.min(.05,ms/1000||.016));if(G.mode!=='pause'&&G.mode!=='fore'&&!K.cover)Boot.draw(render)};
  window.dryline={Boot,Family,get PLAYERS(){return PLAYERS},title,Pace,Vol,Trees,Roads,Fields,Mods,radio,goGarage,garageTab,setLook,GARAGE,RigKit,layout,G,fitGear,Career,get SAVE(){return SAVE},goHub,goShop,buy,GEAR,HIRES,priceOf,power,place5,paycheck,readFrame,P0,K,U,storms,inp,step,render,begin,openCam,snap,endAir,rollClip,Media,finish,title,goCrew,goDays,route,touch,openRadar,closeRadar,cars,turn,resize,setTier,Q,Post,Env,scene,cam,R,strike,place,populate,poster,setRig,roadAt,rx,rz,hgt,cross,SLOT,LOOK,T,marks:()=>marks,get rig(){return rig}};
  // the ground and plant pictures are half the download, and nothing waits for them: the grass comes in when they do
  const land=()=>{const e=document.createElement('script');e.src='data_land.js';e.onload=()=>LandTex.start();document.head.appendChild(e)};
  if(window.dryStop){land();requestAnimationFrame(frame)}
  else{document.documentElement.classList.add('boot');$('bStart').textContent='Loading the storm';requestAnimationFrame(()=>requestAnimationFrame(frame));setTimeout(land,400)} // Boot shows the menu after the first picture
}
</script>
</body>
</html>
