// ===== Drones: launched from the rig's roof, flown in the storm's wind =====
// G.mode is 'fly'. Hands off, the drone holds its place and stays level. The wind pushes it, and it pushes back up to its own top
// speed through the air; past that, the wind decides. The camera behind the drone is also the camera that takes the pictures.
const Drone=(()=>{
  // air: top speed through the air (m/s); tough: wind it can take before it starts to break; range: radio range (m); bat: seconds
  const KIND={
    sparrow:{n:'Sparrow',air:25,rise:9,tough:40,range:950,bat:95,size:1,body:'#c79a5b',belly:'#f1e8d2',trim:'#5a3a22',pts:500},
    hen:{n:'Thunderhen',air:40,rise:14,tough:66,range:1400,bat:140,size:1.35,body:'#30363b',belly:'#8a9094',trim:'#d3231a',pts:750},
    // wing: it always moves. Hands off, it circles the storm by itself (or your rig, when you fly by the book)
    glider:{n:'Longwing',air:36,rise:8,tough:44,range:3600,bat:260,size:1.5,body:'#e9e4d3',belly:'#f7f4ea',trim:'#2f6f9e',pts:650,wing:1},
    dand:{n:'Dandelion',air:34,rise:14,tough:50,range:1600,bat:80,size:.95,body:'#f6f3e4',belly:'#ffd23c',trim:'#5d9a3a',pts:1100,oneWay:1}};
  const LIMIT=122,SIGHT=460; // 400 feet; and about 1,500 feet, as far as you can really follow a small drone by eye
  let D=null;const lost={},back={},ctl={f:0,s:0,y:0,u:0},st={l:[0,0],r:[0,0]},held={},W={x:0,y:0,z:0},_a=V(),_b=V();
  const self={get on(){return!!D},get d(){return D},ctl,KIND,lost,away:id=>!!lost[id]||!!(D&&D.id===id)};

  // ----- models -----
  let rigs=null,blades,discs,lamps,junk=[],heli,heliR,shade;
  function build(){if(rigs)return;rigs={};const m=pbr({roughness:.5,metalness:.05});
    for(const id in KIND){const k=KIND[id],hen=id==='hen',dan=id==='dand',l=[];
      if(k.wing){l.push(P(sph(.1,16,10),k.body,0,0,0,0,0,0,.8,.75,3.4),P(box(1.7,.022,.2),k.belly,0,.05,-.02),P(box(.34,.024,.17),k.trim,.72,.052,-.02),P(box(.34,.024,.17),k.trim,-.72,.052,-.02),P(box(.5,.016,.12),k.belly,0,.03,.46),P(box(.016,.2,.14),k.trim,0,.12,.47),P(sph(.045,12,8),'#15181a',0,-.05,-.24),P(cyl(.02,.03,.08,8),'#22272a',0,.03,-.36,Math.PI/2),P(box(.34,.012,.03),'#2a2e30',0,.03,-.4,0,0,.5));
        const g=new T.Mesh(merge(l),m);g.visible=false;g.scale.setScalar(k.size);scene.add(g);rigs[id]=g;continue}
      l.push(P(sph(.17,18,12),k.body,0,0,0,0,0,0,.85,.55,1.35),P(sph(.155,18,10),k.belly,0,-.035,0,0,0,0,.84,.5,1.32),P(box(.09,.012,.3),k.trim,0,.093,.02));   // a rounded body, light belly, stripe
      l.push(P(sph(.052,14,10),'#15181a',0,-.075,-.17),P(cyl(.03,.03,.03,14),'#4c5a66',0,-.075,-.215,Math.PI/2),P(box(.13,.018,.05),k.trim,0,-.02,-.2));          // camera ball under a brow
      for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.31,z=sz*.27;l.push(P(cyl(.016,.022,.36,8),k.trim,sx*.18,.015,sz*.155,0,-sx*sz*.72+(sx>0?0:0),Math.PI/2),P(cyl(.036,.042,.075,12),'#22272a',x,.03,z),P(cyl(.012,.012,.03,8),'#b9bfc1',x,.078,z),P(cyl(.008,.012,.13,6),'#22272a',x,-.065,z))}
      if(hen)l.push(P(box(.02,.07,.06),k.trim,0,.13,-.12,.3),P(box(.02,.09,.06),k.trim,0,.14,-.06,.1),P(box(.02,.07,.06),k.trim,0,.13,0,-.1),P(cone(.035,.09,8),'#ffb400',0,-.03,-.27,-Math.PI/2),P(box(.4,.02,.05),'#8a9094',0,-.1,.02),P(cyl(.19,.19,.02,18),'#3b4247',.31,.02,.27),P(cyl(.19,.19,.02,18),'#3b4247',-.31,.02,.27)); // a comb, a beak, bars
      if(dan)for(let i=0;i<14;i++){const a=i/14*6.283,q=.12;l.push(P(cyl(.004,.004,.24,4),'#cfd8c4',Math.cos(a)*q,.2,Math.sin(a)*q,Math.sin(a)*.6,0,-Math.cos(a)*.6),P(sph(.022,6,5),'#ffffff',Math.cos(a)*q*1.75,.31,Math.sin(a)*q*1.75))}
      const g=new T.Mesh(merge(l),m);g.visible=false;g.scale.setScalar(k.size);scene.add(g);rigs[id]=g}
    blades=new T.InstancedMesh(merge([P(box(.3,.004,.026),'#2a2e30',0,0,0,.18),P(cyl(.015,.015,.02,8),'#b9bfc1')]),new T.MeshBasicMaterial({color:'#2a2e30'}),4);blades.frustumCulled=false;blades.visible=false;scene.add(blades);
    discs=new T.InstancedMesh(new T.CircleGeometry(.155,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}),4);discs.frustumCulled=false;discs.visible=false;discs.renderOrder=61;scene.add(fx(discs));
    lamps=new T.InstancedMesh(new T.SphereGeometry(.017,8,6),new T.MeshBasicMaterial(),5);lamps.frustumCulled=false;lamps.visible=false;for(let i=0;i<5;i++)lamps.setColorAt(i,new T.Color(1,1,1));scene.add(lamps);
    shade=new T.Mesh(new T.CircleGeometry(.5,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));shade.visible=false;scene.add(fx(shade));
    // things a tornado has picked up along the way
    const J=[[P(cyl(.03,.03,1,6),'#d8dcdc',-.1,-.5),P(cyl(.03,.03,1,6),'#d8dcdc',.1,-.5),P(sph(.3,14,10),'#f2719b',0,.1,0,0,0,0,.75,.75,1.25),P(cyl(.05,.07,.6,8),'#f2719b',0,.45,-.32,.25),P(sph(.1,10,8),'#f2719b',0,.76,-.42),P(cone(.05,.18,8),'#22272a',0,.72,-.55,-Math.PI/2-.5)], // a plastic flamingo
      [P(box(.62,.04,.6),'#3f9a86',0,0,0),P(box(.62,.72,.04),'#3f9a86',0,.36,.32,.25),...[-1,1].flatMap(s=>[P(cyl(.02,.02,.95,6),'#d9dddd',s*.32,-.12,0,.7),P(cyl(.02,.02,.95,6),'#d9dddd',s*.32,-.12,0,-.7),P(box(.05,.03,.55),'#e8e4d6',s*.34,.24,0)])],              // a lawn chair
      [P(new T.TorusGeometry(.36,.14,10,20),'#1b1d1e'),P(new T.TorusGeometry(.24,.03,6,18),'#8f9698')],                                                                                                                         // a tire
      [P(box(.24,.26,.5),'#2f5f9e'),P(cyl(.12,.12,.5,14),'#2f5f9e',0,.13,0,Math.PI/2),P(box(.02,.16,.06),'#d3231a',.14,.2,.1),P(box(.09,1.1,.09),'#8d7b66',0,-.65)],                                                             // somebody's mailbox
      [P(cyl(.6,.5,.42,20),'#e9e6dc'),P(cyl(.55,.46,.02,20),'#9fb4bd',0,.2),P(cyl(.02,.02,.3,6),'#b9bfc1',.4,.32),...[0,1,2,3].map(i=>P(sph(.07,8,6),'#c9a24a',Math.cos(i*1.57)*.42,-.24,Math.sin(i*1.57)*.42))]];               // a bathtub
    junk=J.map(l=>{const o=new T.Mesh(merge(l),m);o.visible=false;scene.add(o);return o});
    heli=new T.Mesh(merge([P(sph(1.3,18,12),'#1c4f8f',0,0,0,0,0,0,.85,.95,1.5),P(sph(1.1,16,10),'#20282c',0,.12,-.75,0,0,0,.86,.8,1.1),P(cyl(.16,.34,4.6,10),'#f2efe6',0,.3,3.6,Math.PI/2),P(box(.1,1.4,.8),'#d3231a',0,.9,5.7,.4),P(box(1.6,.08,.4),'#f2efe6',0,.35,5.2),P(cyl(.12,.16,.7,8),'#3b4247',0,1.4,0),P(box(2.3,.07,.12),'#3b4247',0,-1.55,-.5),...[-1,1].flatMap(s=>[P(cyl(.05,.05,3,6),'#3b4247',s*1.05,-1.65,0,Math.PI/2),P(cyl(.04,.04,.75,6),'#3b4247',s*.92,-1.3,.6,0,0,s*.4),P(cyl(.04,.04,.75,6),'#3b4247',s*.92,-1.3,-.6,0,0,s*.4)])]),m);heli.visible=false;scene.add(heli);
    heliR=new T.Mesh(merge([P(box(9,.04,.26),'#23282b'),P(box(.26,.04,9),'#23282b')]),m);heliR.visible=false;scene.add(heliR)}
  const hideAll=()=>{if(!rigs)return;for(const id in rigs)rigs[id].visible=false;blades.visible=discs.visible=lamps.visible=shade.visible=false;for(const j of junk)j.visible=false;heli.visible=heliR.visible=false};
  const _qa=new T.Quaternion(),_qb=new T.Quaternion(),_m2=new T.Matrix4();
  function pose(){for(const id in rigs)rigs[id].visible=false;let id=D&&D.id,g,x,y,z;
    if(!D){for(const k in lost){const q=lost[k];if(Math.hypot(q.x-P0.x,q.z-P0.z)<400){const o=rigs[k];o.visible=true;o.position.set(q.x,q.y+.12,q.z);o.rotation.set(.5,q.x,.9)}}blades.visible=discs.visible=lamps.visible=shade.visible=false;return}
    const fpv=D.shoot||Media.rec&&D.st!=='ride'&&D.st!=='spin'||D.st==='gone';g=rigs[id];g.visible=!fpv;blades.visible=discs.visible=lamps.visible=!fpv&&!KIND[id].wing;x=D.x;y=D.y;z=D.z;g.position.set(x,y,z);_e.set(D.pitch,-(D.k.wing?D.hd:D.yaw),D.roll,'YXZ');g.quaternion.setFromEuler(_e);_e.order='XYZ';
    const h=y-hgt(x,z);shade.visible=!fpv&&h<45;shade.position.set(x,hgt(x,z)+.07,z);shade.scale.setScalar((.7+h*.03)*KIND[id].size);shade.material.opacity=.34*cl(1-h/45)*(1-U.uNight.value*.6);
    if(fpv||KIND[id].wing)return;g.updateMatrix();const nt=U.uNight.value,q=.55-.5*nt;discs.material.color.setRGB(q,q,q);discs.material.opacity=D.dead?0:.16;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],i)=>{_m.compose(_v.set(a*.31,.094,b*.27),_q.setFromAxisAngle(_a.set(0,1,0),D.dead?i:D.t*(i%3?71:-71)+i),_s.set(1,1,1));_m2.multiplyMatrices(g.matrix,_m);blades.setMatrixAt(i,_m2);discs.setMatrixAt(i,_m2);
      _m.compose(_v.set(a*.31,-.005,b*.27+b*.045),_q.identity(),_s.set(1,1,1));_m2.multiplyMatrices(g.matrix,_m);lamps.setMatrixAt(i,_m2);const c=b<0?[3,.15,.1]:[.1,2.6,.5];_c.setRGB(...c);lamps.setColorAt(i,_c)});
    _m.compose(_v.set(0,.11,.12),_q.identity(),_s.setScalar(1.3));_m2.multiplyMatrices(g.matrix,_m);lamps.setMatrixAt(4,_m2);const fl=calm?1:(D.t*1.1%1)<.12?9:.05;_c.setRGB(fl,fl,fl);lamps.setColorAt(4,_c);
    blades.instanceMatrix.needsUpdate=discs.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true}

  // ----- before the flight -----
  const RULES=[
    ['alt','Stay under 400 feet','Over 400 feet. Crewed aircraft fly up there. Come down.'],
    ['sight','Keep it where you can see it','Too far to see with your own eyes. Bring it closer.'],
    ['car','Never over moving cars or people','That was right over a moving car. Go around, not over.'],
    ['vis','Only fly if you can see 3 miles','You flew into the rain. Nobody can see 3 miles in there.'],
    ['heli','Give way to every other aircraft','That helicopter had the right of way. Drones always move first.']];
  function ask(id){const f=Field.data();if(P0.air>0)return;
    if(!f.asked){Field.card(`<div class="pf"><h2>Meet the ${KIND[id].n}</h2><p>Want to fly it like a real licensed pilot? By the book, you follow five rules and earn a bonus for a clean flight. Or just fly.</p><ul>${RULES.map(r=>`<li>${r[1]}</li>`).join('')}</ul><p class="sm">A short version of the FAA’s real drone rules, called Part 107. In real life, never fly a drone near a tornado or a thunderstorm.</p><div class="pb"><button class="go" id="pfB">By the book</button><button class="alt" id="pfJ">Just fly</button></div></div>`,'',0);
      const go=b=>{f.asked=1;f.book=b;save();Field.uncard();b?check(id):launch(id)};$('pfB').addEventListener('click',()=>go(1));$('pfJ').addEventListener('click',()=>go(0));return}
    f.book?check(id):launch(id)}
  function check(id){const k=KIND[id],w=Field.wind(P0.x,hgt(P0.x,P0.z)+20,P0.z),v=Math.hypot(w.x,w.z),rain=(K.rain||0)>.25||(P0.core||0)>.2,windy=v>k.air*.75,near=cars.filter(c=>Math.hypot(c.x-P0.x,c.z-P0.z)<120).length,bad=rain||windy;
    const rows=[['Weather',rain?'Rain. You cannot see 3 miles.':windy?`Wind is ${spd(v)}. Too much for the ${k.n}.`:`You can see 7 miles. Wind ${spd(v)}.`,!bad],['Airspace','Nobody else is flying here. You checked the map.',1],['People and cars',near?`${near} moving ${near>1?'cars':'car'} close by. Never fly over ${near>1?'them':'it'}.`:'Nobody around. Keep it that way.',1],['Drone','Battery full, propellers tight'+(DAYS[G.day].night>.6?', strobe on so it shows for 3 miles.':', controls answer.'),1]];
    Field.card(`<div class="pf"><h2>Before you fly</h2><p>Tap each one to check it.</p><div class="pl">${rows.map((r,i)=>`<button class="sign ck" data-i="${i}"><i></i><span><strong>${r[0]}</strong><small>Tap to check</small></span></button>`).join('')}</div><div class="pb"><button class="go" id="pfB" disabled>Launch</button><button class="alt" id="pfJ">Not now</button></div></div>`,'',0);
    let n=0;$('fCard').querySelector('.pl').addEventListener('click',e=>{const b=e.target.closest('.ck');if(!b||b.classList.contains('ok')||b.classList.contains('bad'))return;const r=rows[+b.dataset.i];b.classList.add(r[2]?'ok':'bad');b.querySelector('small').textContent=r[1];Snd.tick2();if(++n===4){if(bad){$('pfB').textContent='Not in this weather';Snd.bad()}else{$('pfB').disabled=false;Snd.near()}}});
    $('pfB').addEventListener('click',()=>{Field.uncard();launch(id)});$('pfJ').addEventListener('click',()=>Field.uncard())}

  // ----- launch and return -----
  const roofY=()=>P0.y+(crew().id==='skillet'||crew().id==='kingfisher'?3.1:2.5);
  function launch(id){if(D||G.mode!=='drive'||P0.air>0||lost[id])return false;const k=KIND[id];if(k.oneWay){const f=Field.data();if(f.dand<1)return false;f.dand--;save()}
    if(Media.rec)cutClip();if(G.mode!=='drive')return false;setPark(1);for(const q in inp)inp[q]=0;padDot(0);build();
    D={id,k,st:'wait',t:0,x:P0.x,y:roofY(),z:P0.z,vx:0,vy:0,vz:0,yaw:P0.yaw,hd:P0.yaw,own:0,pit:0,pitch:0,roll:0,bat:1,sig:1,stress:0,lock:true,book:Field.data().book?1:0,slip:{},slips:0,g:{},air:0,cam:0,hits:0,wn:0,deb:0,core:0,far:0,time:0,heliAt:Field.data().book&&Math.random()<.6?rnd(14,26):1e9,heli:null,say:0};
    G.mode='fly';document.body.classList.add('flying');$('hud').classList.remove('on');$('fly').classList.add('on');note(Math.abs(P0.sp)>6?'Stopping to launch':'Up it goes','');K.fly=null;Snd.near();return true}
  function stop(o={}){if(!D)return;const id=D.id;if(Media.rec&&G.mode!=='owl'){if(G.on&&Media.rec.t>2&&!o.quiet&&!D.dead){const d=D;G.mode='drive';cutClip();if(G.mode==='air'){D=d;D.leave=o;return}}Media.rec=null;$('rec').classList.remove('on')}
    D=null;Media.eye=null;Snd.hum(0,0);hideAll();document.body.classList.remove('flying');$('fly').classList.remove('on','bad');$('fStat').style.opacity=0;for(const q in held)held[q]=0;st.l=[0,0];st.r=[0,0];knob();if(!G.on)return;
    if(G.mode==='fly'||G.mode==='drive'){G.mode='drive';$('hud').classList.add('on')}K.yaw=P0.yaw;K.y=P0.y+3;Field.cool(id,o.cd||8)}
  // back on the roof
  function landed(){const d=D,clean=d.book&&!d.slips&&d.time>18;stop({cd:6});if(!G.on)return;if(clean){const f=Field.data();f.clean++;save();Field.earn('clean','Clean flight, by the book',350);Field.sell('By-the-book flights',40,80);say('Checklist, clean flight, back on the roof. That is how a pro does it.')}
    else if(d.book&&d.slips)pop(`Home safe. ${d.slips} rule${d.slips>1?'s':''} slipped`);else pop('Drone home')}
  function drive(){if(!D)return;const far=Math.hypot(D.x-P0.x,D.z-P0.z);if(D.k.oneWay){stop();pop('The Dandelion floats off on its own');return}const id=D.id,c=cl(10+far/22,10,50);stop({cd:c});back[id]=c;pop('It will catch up with you')}
  function drop(id,x,z){const r=roadAt(x,z,0);if(r.ax==='x')z-=r.d;else x-=r.d;x+=5;lost[id]={x,z,y:hgt(x,z)}}
  // A drone that is not on the rig when the show ends, or when you quit, stays behind for good (career only). One-way drones are gone anyway.
  function settle(){const L=[...new Set([...(D&&!D.k.oneWay&&D.st!=='wait'?[D.id]:[]),...Object.keys(lost),...Object.keys(back)])];for(const k of L){delete lost[k];delete back[k]}if(!L.length||!Career.on)return[];const own=Field.data().own;for(const k of L)delete own[k];save();return L.map(k=>KIND[k].n)}
  const out_=()=>D&&!D.k.oneWay&&D.id||Object.keys(lost)[0];let left=[],warned=0;

  // ----- flight -----
  const note=(t,c='warn',k=2.6)=>{if(!D)return;D.msg={t,c,k}};
  const target=()=>{let b=null;for(const s of storms){if(!s||s.g<.3)continue;const o=s.tor||s,q=Math.hypot(o.x-D.x,o.z-D.z)-(s.tor&&s.tor.d>.35?2600:s.st==='rot'?900:0)-(s.k===G.target?500:0);if(!b||q<b.q)b={q,s}}return b&&b.s};
  function slip(key,on,wait=1.5){if(!D.book||D.slip[key])return;D.g[key]=on?(D.g[key]||0)+D.dt:0;if(D.g[key]>wait){D.slip[key]=1;D.slips++;note(RULES.find(r=>r[0]===key)[2],'warn',4.5);Snd.bad()}}
  function fly(d){
    const k=D.k;D.dt=d;D.t+=d;const g=hgt(D.x,D.z);
    if(D.st==='wait'){D.x=P0.x;D.z=P0.z;D.y=roofY();D.yaw=P0.yaw;if(Math.abs(P0.sp)<4){D.st='up';D.t0=D.t}return}
    if(D.st==='ride')return ride(d);if(D.st==='spin')return spin(d);if(D.st==='gone')return;
    D.time+=d;const w=Field.wind(D.x,D.y,D.z,W),v=Math.hypot(w.x,w.z,w.y*.6),q=D.t,am=(calm?.03:.09)*v+.5;w.x+=am*(wob(q*.7,1)+wob(q*.31,8));w.z+=am*(wob(q*.8,4)+wob(q*.29,2));w.y+=am*.6*wob(q*.9,6);D.wx=w.x;D.wz=w.z;D.wn=v;D.core=w.core;D.deb=w.deb;
    const dx=P0.x-D.x,dz=P0.z-D.z,away=Math.hypot(dx,dz),agl=D.y-g;D.away=away;D.agl=agl;
    let gx,gz,uy;const top=k.air*.92,fx=Math.sin(D.yaw),fz=-Math.cos(D.yaw);
    if(D.st==='up'){const u=D.t-D.t0;gx=gz=0;uy=Math.min(k.rise,9)*cl(u*2);if(u>1.7){D.st='fly';note(k.wing?'It circles by itself. Steer whenever you want':matchMedia('(hover:hover) and (pointer:fine)').matches?'Arrows or W A S D to fly, Space up, Shift down':'Right thumb flies. Left thumb goes up and down','',4.5)}}
    else if(D.st==='home'){const q=Math.max(away,.01),sp=Math.min(k.wing?Math.max(top,32):top,away*.9+(away>3?2:0)),low=away<26;gx=dx/q*sp;gz=dz/q*sp;const want=low?mix(roofY(),P0.y+16,cl(away/26)):Math.max(P0.y,g)+34;uy=cl((want-D.y)*1.6,-k.rise,k.rise);if(away<2.2&&D.y<roofY()+.9)return landed()}
    else if(k.wing){[gx,gz,uy]=glide(d,agl)}
    else{let f=ctl.f,s=ctl.s;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}gx=(fx*f-fz*s)*top;gz=(fz*f+fx*s)*top;uy=ctl.u*k.rise*(ctl.u<0&&agl<8?.35:1)}
    // push back against the wind, as hard as the propellers can
    let ux=gx-w.x,uz=gz-w.z;const L=Math.hypot(ux,uz);D.eff=L/k.air;if(L>k.air){ux*=k.air/L;uz*=k.air/L}
    const r=1-Math.exp(-d*2.6),ry=1-Math.exp(-d*3.4),ty=w.y+cl(uy-w.y,-k.rise,k.rise);D.vx+=(w.x+ux-D.vx)*r;D.vz+=(w.z+uz-D.vz)*r;D.vy+=(ty-D.vy)*ry;
    D.x+=D.vx*d;D.y+=D.vy*d;D.z+=D.vz*d;
    // lean into the push, like a real one
    const la=k.wing?cl(-uy/k.rise,-1,1)*.5:(ux*fx+uz*fz)/k.air,lr=k.wing?cl((D.bank||0)*1.4,-1.2,1.2):(ux*-fz+uz*fx)/k.air,sh=calm?0:cl((v-14)/40)*.16;D.pitch+=(-la*.55+wob(q*2.3,3)*sh-D.pitch)*(1-Math.exp(-d*6));D.roll+=(-lr*.55+wob(q*2.1,5)*sh-D.roll)*(1-Math.exp(-d*6));
    // the ground, the cloud base and anything standing
    const g1=hgt(D.x,D.z);if(D.y<g1+1.3&&D.st!=='home'){D.y=g1+1.3;if(D.vy<-11||v>k.tough)bump(.3,'Bounced');D.vy=Math.max(0,D.vy)}
    if(D.y>g1+CLOUD-8){D.y=g1+CLOUD-8;D.vy=Math.min(D.vy,0);if(D.st==='fly'&&!(D.g.top>D.t)){D.g.top=D.t+6;note('That is the cloud base. You cannot see in there',"")}}
    const HT={barn:14,silo:15,house:8,tree:9,tower:74,water:34,pump:12};for(const o of solids){const a=D.x-o.x,b=D.z-o.z,q=o.r+.7;if(a*a+b*b<q*q&&D.y<hgt(o.x,o.z)+(HT[o.t]||0)){const m=Math.hypot(a,b)||1;D.x=o.x+a/m*q;D.z=o.z+b/m*q;const i=-(D.vx*a+D.vz*b)/m;if(i>0){D.vx+=a/m*i*1.5;D.vz+=b/m*i*1.5;if(i>7)bump(cl(i/90),pick(['Bonk','That was a building','Trees do not move']))}}}
    // wind beyond what it is built for, and flying boards, wear it down
    if(v>k.tough)D.stress+=d*(.25+(v-k.tough)/k.tough*1.5);else if(D.gap<0)D.stress+=d*(k.size>1.2?.14:.4);else D.stress=Math.max(0,D.stress-d*.1); // even the calm middle is full of flying things
    if(D.deb>.15&&Math.random()<d*D.deb*1.5)bump(.13*(k.size>1.2?.5:1),pick(['Hit by a board','Hit by somebody’s fence','Ow. A shingle']));
    const n=Field.nearTor(D.x,D.z,500);D.gap=n?Math.hypot(...Field.axis(n.s,D.y-g1).map((c,i)=>c-(i?D.z:D.x)))-Field.coreAt(n.t,D.y-g1):1e9;
    if(D.stress>=1||n&&n.t.str>.45&&(k.oneWay&&D.gap<0||D.gap<-Field.coreAt(n.t,D.y-g1)*.35&&k.tough<60)){if(n&&D.gap<140)return swallow(n);return crash()}
    // battery and radio
    D.bat-=d/k.bat*(.75+.5*Math.min(1.2,D.eff));D.sig=cl(1.12-Math.hypot(away,agl)/k.range-.16*w.core-(P0.core>.4||inCore(D.x,D.z)>.4?.14:0),0,1);
    if(D.st==='fly'){if(!k.oneWay&&D.bat*k.bat<away/(top*.7)+11){D.st='home';note('Just enough battery to get back. Coming home')}else if(D.bat<.3&&!D.g.low){D.g.low=1;note('Battery low. Bring it home')}if(D.sig<=.02){D.lostT=(D.lostT||0)+d;if(D.lostT>1.2){D.st='home';D.lostT=0;note('Radio lost. Coming home by itself')}}else D.lostT=0}
    if(D.bat<=0){const id=D.id,x=D.x,z=D.z,one=k.oneWay;stop({cd:4});if(one){pop('The Dandelion ran out and drifted away');return}drop(id,x,z);pop('Out of battery');Field.hint(`Your ${k.n} set itself down. Get it at the D on your radar before the show ends, or it stays there.`);return}
    // the rules
    if(D.book&&D.st==='fly'){slip('alt',agl>LIMIT);if(D.book&&agl>LIMIT*.88&&agl<=LIMIT&&!D.g.altW){D.g.altW=1;note('Close to 400 feet. Hold it there')}slip('sight',Math.hypot(away,agl)>SIGHT,2.5);slip('vis',inCore(D.x,D.z)>.35,1.5);slip('car',cars.some(c=>c.v>1&&Math.hypot(c.x-D.x,c.z-D.z)<7),.12)}
    stepHeli(d);chaff(d)}
  // wings: no hovering. Sideways turns it, forward and back change its speed. Left alone for a second and a half, it flies a wide circle
  function glide(d,agl){const turn=cl(ctl.s+(D.lock?0:ctl.y),-1,1),hands=Math.abs(turn)>.1||Math.abs(ctl.f)>.1||Math.abs(ctl.u)>.1;D.own=hands?1.5:Math.max(0,(D.own||0)-d);
    let sp=22+(ctl.f>0?8:7)*ctl.f,up=ctl.u*KIND.glider.rise*(ctl.u<0&&agl<14?0:1),b=turn;
    if(D.own<=0){const s=target(),o=D.book||!s?P0:s.tor||s,R=D.book||!s?250:s.tor?Math.max(420,Field.coreAt(s.tor,agl)*4.5):480,dx=D.x-o.x,dz=D.z-o.z,r=Math.hypot(dx,dz)||1,a=Math.atan2(dx,-dz)-Math.PI/2+cl((R-r)/160,-1.35,1.35);const nt=Field.nearTor(D.x,D.z,900),ng=nt?nt.D-Field.coreAt(nt.t,agl):1e9,A_=ng<230?Math.atan2(D.x-nt.t.x,-(D.z-nt.t.z)):a;b=cl(angd(D.hd,A_)*1.6,-1,1);if(ng<230)sp=30;const want=D.book?70:95;up=cl((want-agl)*.3,-4,5)}
    D.bank=(D.bank||0)+(b-(D.bank||0))*(1-Math.exp(-d*3));D.hd=angd(0,D.hd+D.bank*.75*d);return[Math.sin(D.hd)*sp,-Math.cos(D.hd)*sp,up]}
  function bump(v,t){D.stress+=v;D.hits++;D.vx+=rnd(-9,9);D.vz+=rnd(-9,9);D.vy+=rnd(-2,6);D.kick=1;Snd.crash(.25);if(D.stress<1)note(t,'warn',1.2)}
  // straw and dust streaming past, so that you can see the wind
  function chaff(d){if(D.wn<13)return;D.ch=(D.ch||0)+d*(calm?6:cl(D.wn/50)*46);const n=D.vx,m=D.vz;while(D.ch>1){D.ch--;const a=rnd(6.28),r=rnd(3,26),x=D.x+Math.cos(a)*r+D.wx*-.2,z=D.z+Math.sin(a)*r+D.wz*-.2,y=Math.max(hgt(x,z)+.3,D.y+rnd(-7,8));if(Math.random()<.75)chip(x,y,z,D.wx*.9,rnd(0,4)+W.y*.5,D.wz*.9,Math.random()<.6?'straw':'bit');else if(D.deb>.05)puff(x,y,z,D.wx*.5,2,D.wz*.5,1.4,5,1,DAYS[G.day].dust,.22)}}

  // ----- a helicopter with the right of way (by the book only) -----
  function stepHeli(d){if(!D.heli){if(D.time<D.heliAt||D.st!=='fly')return;D.heliAt=1e9;const a=rnd(6.28);D.heli={t:0,ux:Math.sin(a),uz:-Math.cos(a),x:D.x-Math.sin(a)*620,z:D.z+Math.cos(a)*620,y:D.y,ok:null};note('Helicopter coming. Get below 100 feet, it goes first','warn',5);Snd.alert()}
    const h=D.heli;h.t+=d;h.x+=h.ux*52*d;h.z+=h.uz*52*d;const y=hgt(h.x,h.z)+72;h.y+=(y-h.y)*d;const al=(D.x-h.x)*h.ux+(D.z-h.z)*h.uz,D2=Math.hypot(D.x-h.x,D.z-h.z);
    if(h.ok===null&&al<40){h.ok=D.agl<33||D2>150;if(h.ok){hype(120);note('You gave way. The pilot waved. +120','',3.4);Snd.near()}else{D.g.heli=9;slip('heli',true,0);Snd.near()}}
    if(h.t>26)D.heli=null}
  function poseHeli(){const h=D&&D.heli;heli.visible=heliR.visible=!!h;if(!h)return;heli.position.set(h.x,h.y,h.z);heli.rotation.set(-.1,-Math.atan2(h.ux,-h.uz),0,'YXZ');heliR.position.set(h.x,h.y+1.8,h.z);heliR.rotation.y=h.t*31}

  // ----- the ride: a drone that goes in does not come out the same way -----
  function swallow(n){D.st='ride';D.dead=0;D.ride={t:0,s:n.s,a:Math.atan2(D.z-n.t.z,D.x-n.t.x),h:Math.max(12,D.y-hgt(D.x,D.z)),fr:Media.rec?Media.rec.frames.slice(-8):[],v:0};$('rec').classList.remove('on');Media.rec={t:0,look:1e9,shoot:0,frames:D.ride.fr,items:{}};note(D.k.oneWay?'It is in. Reading everything':'It has got the drone','warn',3);Snd.crash(.8);Snd.near()}
  const LEN=4.6;
  function ride(d){const r=D.ride,s=r.s,t=s.tor;r.t+=d;const u=r.t/LEN;if(!t||u>=1)return out();
    const h=mix(r.h,CLOUD*.8,Math.pow(u,1.5)),[ax,az]=Field.axis(s,h),R=Field.coreAt(t,h)*mix(1.25,.95,u)+7;r.a-=d*cl(Field.VMAX[t.type]*.85/R,.7,calm?1.2:2.6);r.R=R;r.ax=ax;r.az=az; // counterclockwise seen from above
    const x=ax+Math.cos(r.a)*R,z=az+Math.sin(r.a)*R,y=hgt(ax,az)+h;D.vx=(x-D.x)/d;D.vz=(z-D.z)/d;const e=1-Math.exp(-d*(3+u*30));D.x+=(x-D.x)*e;D.y+=(y-D.y)*e;D.z+=(z-D.z)*e;D.agl=h;D.wn=Field.VMAX[t.type];r.v+=d;D.pitch+=d*5.2;D.roll+=d*3.7;D.yaw+=d*4.1;D.sig=cl(1-u*1.1);
    if(u>.72){$('fStat').style.opacity=cl((u-.72)*3.6)*.95}
    if(Math.random()<d*20)puff(D.x+rnd(-9,9),D.y+rnd(-9,9),D.z+rnd(-9,9),rnd(-9,9),rnd(3,12),rnd(-9,9),1,4,.9,DAYS[G.day].dust,.4);
    if(Math.random()<d*26)chip(D.x+rnd(-8,8),D.y+rnd(-5,5),D.z+rnd(-8,8),D.vx*.7,rnd(3,14),D.vz*.7,'straw')}
  const LAST=['Last seen passing a bathtub at 90 miles an hour.','It is somebody else’s drone now. Three counties over.','The flamingo made it look easy.','That was the best bad idea I have seen all week.','Technically it is still flying.'];
  function out(){const d=D,k=d.k,s=d.ride.s,fr=Media.rec?Media.rec.frames:[];Media.rec=null;const n=Field.F.n.ride=(Field.F.n.ride||0)+1,p=Math.round(k.pts*[1,.6,.4,.25][Math.min(n-1,3)]/5)*5,id=d.id,a=rnd(6.28),r=rnd(300,620);
    if(k.oneWay)Field.sell('Funnel data from a Dandelion',150,300);else drop(id,s.x+Math.cos(a)*r,s.z+Math.sin(a)*r);D.st='gone';D.leave={cd:4,quiet:1};$('fStat').style.opacity=0;
    if(fr.length<3){finishRide(k,id);return}
    deliver({title:'Swallowed whole',n:n>1?3:5,pts:p,tags:[{t:'Up the funnel',p,c:n<2?'new':''},...(k.oneWay&&Career.on?[{t:'Funnel data '+money(150),p:0,c:'cash'}]:[])],line:k.oneWay?'It sent numbers the whole way up. Good little weed.':pick(LAST),clip:fr})}
  function finishRide(k,id){stop(D.leave);if(!k.oneWay)Field.hint(`Your ${k.n} came down somewhere. Get it at the D on your radar before the show ends, or it stays there.`)}
  function crash(){D.st='spin';D.sp=0;D.dead=0;note(pick(['Too much wind. Down it goes','A propeller has left us']),'warn',2);Snd.crash(.5)}
  function spin(d){D.sp+=d;D.vy-=14*d;D.vx*=1-d*.4;D.vz*=1-d*.4;D.x+=D.vx*d;D.y+=D.vy*d;D.z+=D.vz*d;D.pitch+=d*7;D.yaw+=d*9;const g=hgt(D.x,D.z)+.2;if(D.y>g&&D.sp<4)return;D.y=g;const id=D.id,x=D.x,z=D.z,k=D.k;for(let i=0;i<8;i++)puff(x,g+.3,z,rnd(-4,4),rnd(1,5),rnd(-4,4),.4,2.5,.8,DAYS[G.day].dust,.6);Snd.crash(.5);stop({cd:4});if(k.oneWay)return pop('The Dandelion broke up in the wind');drop(id,x,z);lost[id].x=x;lost[id].z=z;lost[id].y=g;pop('It is down, but it is fixable');Field.hint(`Pick up the ${k.n} at the D on your radar before the show ends, or it stays there.`)}
  function stepLost(d){for(const id in back)if((back[id]-=d)<=0)delete back[id];
    if(!warned&&Career.on&&G.len-G.t<50&&out_()){warned=1;const t=`${KIND[out_()].n} still out. Get it back before the light is gone, or you lose it`;D?note(t,'warn',5):say(t+'.','warn',5);Snd.alert()}
    for(const id in lost){const q=lost[id];if(Math.hypot(q.x-P0.x,q.z-P0.z)<20&&!D){delete lost[id];Field.earn('found',`${KIND[id].n} found, a bit muddy`,150)}}}

  // ----- camera -----
  const cs={p:V(),yaw:0,pit:0};
  function camera(dt,pt){if(!D||!['fly','drive','pause','air'].includes(G.mode)||Field.F.owl)return false;if(D.st==='gone')return true;const f=frame(),k=D.k;
    if(D.st==='wait'){return false}
    if(D.st==='ride'){ // keep just outside the funnel, close beside the drone, and look back past it at the wall
      const r=D.ride,ca=Math.cos(r.a),sa=Math.sin(r.a),o=mix(3.2,5.6,cl(r.t/3.6))*(pt?1.15:1);_a.set(D.x+ca*o-sa*2.4,Math.max(D.y-1.5,hgt(D.x,D.z)+.8),D.z+sa*o+ca*2.4);if(r.t<.05)cs.p.copy(cam.position).sub(_a);cs.p.multiplyScalar(Math.exp(-dt*5));
      cam.position.copy(_a).add(cs.p);cam.fov=pt?80:62;_a.copy(cam.position);const yw=Math.atan2(D.x-_a.x,-(D.z-_a.z)),pp=Math.atan2(D.y+.4-_a.y,Math.hypot(D.x-_a.x,D.z-_a.z)),q=calm?0:.045;cam.rotation.set(pp+wob(K.t*2,1)*q,-yw+wob(K.t*2,4)*q,wob(K.t*1.4,7)*q*2.6,'YXZ');return true}
    const near=cl(1-(D.gap===undefined?1e9:D.gap)/330),fv=(pt?70:54)+near*26;D.fov=mix(D.fov||fv,fv,1-Math.exp(-dt*2));
    const p=D.pit,y=D.yaw,cp=Math.cos(p),dx=Math.sin(y)*cp,dy=Math.sin(p),dz=-Math.cos(y)*cp,back=Media.rec||D.shoot?.2:3.1*k.size,up=Media.rec||D.shoot?0:.86*k.size;
    let x=D.x-dx*back+Math.sin(y)*Math.sin(p)*-up,Y=D.y-dy*back+cp*up,z=D.z-dz*back-Math.cos(y)*Math.sin(p)*-up;Y=Math.max(Y,hgt(x,z)+.5);
    if(!K.fly){K.fly={t:0,p:cam.position.clone(),q:cam.quaternion.clone()}}const F=K.fly;F.t+=dt;const u=sm(0,1.1,F.t);D.kick=Math.max(0,(D.kick||0)-dt*2.5);const s=calm?0:cl((D.wn-10)/60)*.05+D.kick*.12+D.stress*.03;
    cam.position.set(x,Y,z);cam.fov=D.fov;const th=Math.tan(cam.fov/114.6),off=Math.atan((H/2-f.cy)/(H/2)*th);cam.rotation.set(p-off+wob(K.t*1.6,2)*s,-y+wob(K.t*1.5,9)*s,(calm?0:-D.roll*.22)+wob(K.t*1.3,6)*s*1.4,'YXZ');
    if(u<1){cam.position.lerpVectors(F.p,_a.copy(cam.position),u);_qa.copy(cam.quaternion);cam.quaternion.slerpQuaternions(F.q,_qa,u)}return true}
  const fr={x:0,y:0,w:1,h:1,cx:0,cy:0};
  function frame(){if(portrait()){fr.w=W0()-20;fr.h=fr.w/1.6;fr.cy=H*.41}else{const side=H>520?500:404;fr.w=Math.min(W0()-side,(H-112)*1.6);fr.h=fr.w/1.6;fr.cy=H>520?H*.5:62+(H-84)/2}fr.cx=W0()/2;fr.x=fr.cx-fr.w/2;fr.y=fr.cy-fr.h/2;return fr}
  const W0=()=>innerWidth;

  // ----- pictures: the same scoring as on the ground, plus what only a drone can get -----
  function shoot(){if(!D||G.mode!=='fly'||D.st!=='fly'&&D.st!=='home'&&D.st!=='up')return;if(Media.rec)return;if(Media.photo>0){note('Still sending the last one','',1.4);return}const f=K.fr;D.shoot=1;setCam(0);pose();K.fr=Object.assign({},frame());G.mode='cam';snap();K.fr=f;D.shoot=0}
  function film(){if(!D||G.mode!=='fly')return;if(Media.rec){if(Media.rec.t>.4){G.mode='drive';cutClip();if(G.mode==='drive')G.mode='fly'}return}if(Media.clip>0){note('Still sending the last clip','',1.4);return}G.mode='drive';rollClip();G.mode='fly'}
  function onFrame(o){const m=o.main,s=m&&m.s;if(!D||!Media.eye||!s)return;const t=s.tor,h=D.agl||0,far=Math.hypot((t||s).x-D.x,(t||s).z-D.z);o.add('air','From the air',160);
    if(t&&t.d>=1){const g=D.gap===undefined?1e9:D.gap;if(g<4)o.add('air:in','Inside the funnel',1400);else if(g<110&&D.pit>.3)o.add('air:up','Straight up the funnel',800);
      if(h>CLOUD*.6&&far<700)o.add('air:eye','Eye level with the cloud base',600);if(D.pit<-.16&&h>60&&far<450)o.add('air:down','Looking down on the debris',600);
      if(seen(spot(o.f,P0.x,P0.y+1,P0.z),.95)&&Math.hypot(P0.x-D.x,P0.z-D.z)<260)o.add('air:rig','Your rig and the tornado',420)}
    else if(s.st==='rot'&&h>CLOUD*.58&&far<900)o.add('air:wall','Eye level with the wall cloud',700)}

  // ----- controls -----
  function input(){const h=k=>held[k]?1:0,turn=h('ArrowRight')-h('ArrowLeft'),L=st.l,R=st.r;ctl.f=cl(h('w')+h('ArrowUp')-h('s')-h('ArrowDown')-R[1],-1,1);ctl.s=cl(h('d')-h('a')+R[0]+(D.lock?turn:0),-1,1);ctl.u=cl(h(' ')-h('Shift')-h('x')-L[1],-1,1);ctl.y=cl((D.lock?0:turn)+(D.lock&&!(Math.abs(L[0])>.6&&Math.abs(L[0])>Math.abs(L[1])*1.2)?0:L[0]),-1,1);if(D.lock&&Math.abs(ctl.y)>.1)setLock(0)}
  function setLock(v){if(!D||D.lock===!!v)return;D.lock=!!v;note(v?'Camera follows the storm':'Free look. Drag or use the left thumb to turn','',2);$('fLock').setAttribute('aria-pressed',!!v)}
  function aim(d){const s=target();if(D.lock&&s){subjPoint(s,_v);const t=s.tor,H0=Math.hypot(_v.x-D.x,_v.z-D.z);if(t&&t.d>.35&&D.gap<60){_v.y=mix(_v.y,D.y+60,.3)}D.yaw+=angd(D.yaw,Math.atan2(_v.x-D.x,-(_v.z-D.z)))*(1-Math.exp(-d*2.6));D.pit+=(cl(Math.atan2(_v.y-D.y,H0),-1.1,1.15)-D.pit)*(1-Math.exp(-d*2.6))}else if(D.k.wing)D.yaw+=angd(D.yaw,D.hd)*(1-Math.exp(-d*2.2));else D.yaw+=ctl.y*1.7*d;D.yaw=angd(0,D.yaw)}
  // A Dandelion never comes back, so its Home button is a kill switch. It takes two taps, because the drone is gone for good.
  function kill(){if(!['wait','up','fly','home'].includes(D.st))return;if(!(D.cut>D.t)){D.cut=D.t+3;note('Tap again to shut it off and leave it','warn',3);Snd.tick2();return}
    stop({cd:4});pop('Dandelion shut off')}
  function home(){if(!D||D.leave)return;if(D.k.oneWay)return kill();if(D.st==='fly'){D.st='home';note('Coming home','');Snd.tick2()}else if(D.st==='home')drive()}
  const knob=()=>{for(const q of['l','r']){const e=$('st_'+q);if(e)e.firstElementChild.style.transform=`translate(${st[q][0]*34}px,${st[q][1]*34}px)`}};

  // ----- readouts -----
  const H1={},set=(k,v,f)=>{if(H1[k]!==v){H1[k]=v;f(v)}},feet=m=>{if(KM())return m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km';const f=m*3.281;return f<1000?Math.round(f/10)*10+' ft':(f/5280).toFixed(1)+' mi'};let hT=0,fT=0;
  function readout(dt){hT-=dt;fT-=dt;
    if(hT<0){hT=.1;const night=0,b=cl(D.bat);set('b',Math.round(b*100),v=>{$('fBat').textContent=v+'%';$('fBat').parentNode.className=v<30?'low':''});set('a',Math.round((D.agl||0)*3.281/5)*5,v=>{$('fAlt').textContent=v+' ft'});set('al',D.book&&D.agl>LIMIT*.88?'low':'',v=>$('fAlt').parentNode.className=v);set('h',feet(D.away||0),v=>$('fAway').textContent=v);
      set('w',spd(D.wn),v=>$('fWind').textContent=v);set('wl',D.wn>D.k.tough*.85?'low':'',v=>$('fWind').parentNode.className=v);set('wr',Math.round((Math.atan2(D.wx||0,-(D.wz||0))-D.yaw)*57.3/5)*5,v=>$('fWa').style.transform=`rotate(${v}deg)`);
      set('s',Math.ceil((D.sig||0)*4),v=>[...$('fSig').children].forEach((e,i)=>e.classList.toggle('on',i<v)));set('hm',Math.round((Math.atan2(P0.x-D.x,-(P0.z-D.z))-D.yaw)*57.3/5)*5,v=>$('fHa').style.transform=`rotate(${v}deg)`);
      set('hl',D.k.oneWay?(D.cut>D.t?'Sure?':'Shut off'):D.st==='home'?'Drive now':'Home',v=>$('fHome').lastElementChild.textContent=v);set('hi',D.k.oneWay?1:0,v=>{const b=$('fHome');b.querySelector('path').setAttribute('d',v?'M16 4v11M9 8.500a10 10 0 1 0 14 0':'M4 16 16 5l12 11M8 14v12h16V14')});set('hc',D.k.oneWay&&D.cut>D.t?1:0,v=>$('fHome').classList.toggle('rec',!!v));set('bk',D.book?(D.slips?D.slips+' slipped':'By the book'):'',v=>{const e=$('fBook');e.textContent=v;e.className=D.slips?'bad':'';e.hidden=!v});set('st',Math.round(D.stress*20),v=>$('fly').style.setProperty('--dm',cl(v/20)));
      const m=D.msg,q=msg.cur&&msg.cur.txt?[(msg.cur.who&&!/^\w[^:]{1,14}:/.test(msg.cur.txt)?((CREWFOLK.find(f=>f.id===msg.cur.who)||{}).n||'').split(' ')[0]+': ':'')+msg.cur.txt,msg.cur.cls]:null;let t='',c='';if(m){t=m.t;c=m.c}else if(q){t=q[0];c=q[1]}else if(D.stress>.35){t='Too much wind. Back away';c='warn'}else if(P0.near<170){t='The tornado is close to your rig';c='warn'}else if(D.hint){t=D.hint;c='tip'}else if(G.ask)t=`${G.ask.t} +${G.ask.b}`;
      set('m',t+'|'+c,()=>{const e=$('fSay');e.textContent=t;e.className=c;e.hidden=!t});
      set('rec',Media.rec?'Stop 0:'+String(Math.floor(Media.rec.t)).padStart(2,'0'):Media.clip>0?'Sending':'Video',v=>{$('fVid').lastElementChild.textContent=v;$('fVid').classList.toggle('rec',!!Media.rec)});set('ph',Media.photo>0?'Sending':'Photo',v=>$('fCam').lastElementChild.textContent=v);set('cp',Math.ceil(cl(Media.photo/Media.PHOTO_WAIT)*40)/40,v=>{$('fCam').style.setProperty('--cd',v);$('fCam').classList.toggle('cool',v>0)});set('cv',Media.rec?0:Math.ceil(cl(Media.clip/Media.CLIP_WAIT)*40)/40,v=>{$('fVid').style.setProperty('--cd',v);$('fVid').classList.toggle('cool',v>0)})}
    if(fT<0){fT=.15;const f=frame();set('fr',[f.x,f.y,f.w,f.h].map(Math.round).join(),()=>Object.assign($('fFr').style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'}));
      if(D.st==='fly'||D.st==='home'){const e=readFrame(f),n=e.items.find(i=>i.key.startsWith('air:')&&!Media.count[i.key]);D.hint=n&&Media.photo<=0?`Shoot now: ${n.t.toLowerCase()}`:'';set('sj',e.main?(e.tors.length>1?'Two tornadoes':e.main.n)+(e.main.D?', '+feet(e.main.D):''):'',v=>$('fSub').textContent=v);set('ht',!!n&&Media.photo<=0,v=>{$('fFr').classList.toggle('hot',v);$('fCam').classList.toggle('hot',v)})}}}

  const I=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  Mods.html(`<style>
body.flying #hud,body.flying #rec{display:none!important}
#fly{display:none;position:fixed;inset:0;touch-action:none;font-family:var(--gear);color:#fff;--dm:0;--k2:1}#fly.on{display:block}
#fly::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,#d3231a00 45%,#d3231ab0 115%);opacity:var(--dm)}
.fTop{position:absolute;left:calc(10px + var(--sl));right:calc(66px + var(--sr));top:calc(10px + var(--st));max-width:560px;display:grid;grid-template-columns:repeat(4,auto) 34px;gap:6px;padding:8px 10px 6px;border-radius:9px;background:#0b0f11d9;box-shadow:0 0 0 1px #ffffff24;font-size:13px;line-height:1.1}
.fTop>span{display:grid;gap:3px;white-space:nowrap}.fTop b{font-size:16px;font-variant-numeric:tabular-nums}.fTop .low b{color:#ff7a5e}.fTop u{text-decoration:none}.fTop u i{display:inline-block;font-style:normal;font-weight:700;color:#ffd467}
#fSig{display:flex!important;align-items:flex-end;gap:3px;height:30px}#fSig i{flex:1;height:calc(8px + var(--i)*7px);border-radius:2px;background:#4a5356}#fSig .on{background:#59e36a}
#fPause{position:absolute;right:calc(10px + var(--sr));top:calc(10px + var(--st));width:48px;height:48px;display:grid;place-items:center;color:#fff}#fPause svg{width:24px}
#fSay{position:absolute;left:50%;transform:translateX(-50%);top:calc(68px + var(--st));width:max-content;max-width:min(430px,calc(100% - 24px));padding:9px 14px 7px;border-radius:9px;background:#f6f3e8;color:#121614;font:700 15.5px/1.2 Overpass,Arial,sans-serif;text-align:center;box-shadow:0 3px 9px #0007}
#fSay.warn{background:#c5221a;color:#fff}#fSay.tip{background:#ffc20e}
#fFr{position:absolute;pointer-events:none;--l:#fffc 0 0;background:linear-gradient(var(--l)) 0 0/22px 2px,linear-gradient(var(--l)) 0 0/2px 22px,linear-gradient(var(--l)) 100% 0/22px 2px,linear-gradient(var(--l)) 100% 0/2px 22px,linear-gradient(var(--l)) 0 100%/22px 2px,linear-gradient(var(--l)) 0 100%/2px 22px,linear-gradient(var(--l)) 100% 100%/22px 2px,linear-gradient(var(--l)) 100% 100%/2px 22px;background-repeat:no-repeat;filter:drop-shadow(0 0 1.5px #000c)}#fFr.hot{--l:#ffc20e 0 0}
#fSub{position:absolute;left:8px;bottom:6px;font-size:14px;text-shadow:0 1px 2px #000,0 0 6px #000}#fBook{position:absolute;right:8px;bottom:5px;font-size:13px;background:#0c6b38;border-radius:4px;padding:3px 7px 1px}#fBook.bad{background:#8e3a12}
.fst{position:absolute;bottom:calc(12px + var(--sb));width:calc(140px*var(--k));height:calc(140px*var(--k));border-radius:50%;touch-action:none;background:radial-gradient(circle,#0a0d0e55 0 58%,#0a0d0ea8 60% 96%,#fff0 97%);box-shadow:inset 0 0 0 2px #ffffff66}
#st_l{left:calc(12px + var(--sl))}#st_r{right:calc(12px + var(--sr))}
.fst i{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23%;border-radius:50%;background:radial-gradient(circle at 40% 30%,#6a7377,#23282b 70%);box-shadow:0 4px 7px #000a;pointer-events:none}
.fst span{position:absolute;left:0;right:0;text-align:center;font-size:13px;pointer-events:none;text-shadow:0 1px 2px #000}.fst span:nth-of-type(1){top:7px}.fst span:nth-of-type(2){bottom:5px}
.fbs{position:absolute;bottom:calc(12px + 140px*var(--k) + 10px + var(--sb));display:flex;gap:calc(8px*var(--k))}.fbs.l{left:calc(12px + var(--sl))}.fbs.r{right:calc(12px + var(--sr))}
.frb{position:relative;width:calc(66px*var(--k));height:calc(66px*var(--k));min-width:52px;min-height:52px;border-radius:50%;display:grid;place-items:center;align-content:center;gap:1px;color:#fff;font:700 13px/1 Overpass,Arial,sans-serif;background:radial-gradient(circle at 42% 34%,#3a4246,#15191b 66%);box-shadow:0 0 0 2.5px #8f9698,0 5px 9px #0008}
.frb svg{width:calc(27px*var(--k));height:calc(27px*var(--k))}.frb:active{filter:brightness(1.35)}.frb[aria-pressed=true]{box-shadow:0 0 0 3px #ffc20e,0 5px 9px #0008}
#fCam{color:var(--ink);background:radial-gradient(circle at 42% 34%,#ffdc6b,#f0ae00 70%);box-shadow:0 0 0 2.5px var(--ink),0 0 0 4.5px #ffc20e,0 5px 9px #0008}#fCam.hot{animation:hot .9s infinite}#fVid.rec,#fHome.rec{background:radial-gradient(circle at 42% 34%,#f2554a,#a3160e 70%)}
.frb.cool{animation:none!important}.frb.cool::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(#0000 calc((1 - var(--cd,0))*360deg),#070a0ba0 0);pointer-events:none}.frb.cool>*{z-index:1}#fCam.cool{color:#fff;text-shadow:0 1px 2px #000}
.frb kbd{right:-3px;top:-5px}
#fly.ride .fst,#fly.ride .fbs,#fly.ride #fPause,#fly.ride::before{display:none}
#fStat{position:fixed;inset:0;pointer-events:none;opacity:0;background-color:#8d9294;background-image:repeating-linear-gradient(0deg,#0008 0 2px,#fff3 2px 4px),repeating-linear-gradient(90deg,#0006 0 3px,#fff2 3px 5px,#0004 5px 9px);background-size:100% 7px,31px 100%;animation:stat .13s steps(3) infinite}@keyframes stat{to{background-position:0 21px,47px 0}}
.pf{display:grid;gap:12px;justify-items:center;width:100%;text-align:center}.pf ul{margin:0;padding:0 0 0 20px;text-align:left;font-weight:700;font-size:16px;line-height:1.5}.pf .sm{font-size:14px!important}.pb{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;width:100%}.pb .go{padding:9px 26px 5px;font-size:19px}.pb .go:disabled{filter:grayscale(1) brightness(.7)}
.pl{display:grid;gap:9px;width:100%}.ck{display:grid;grid-template-columns:30px 1fr;gap:11px;align-items:center;text-align:left;min-height:62px;padding:10px 14px 7px 13px;font-size:15px;line-height:1.2}.ck strong{display:block;font-size:17px}.ck small{font-size:14px}.ck i{width:28px;height:28px;border-radius:6px;background:#0004;box-shadow:inset 0 0 0 2px #fff}
.ck i::after{display:grid;place-items:center;height:28px;font:900 21px/30px Overpass,Arial,sans-serif;font-style:normal}.ck.ok i::after{content:"\\2713"}.ck.bad{--c:var(--red);--c1:#ea3b2f;--c2:#a91810}.ck.bad i::after{content:"\\00d7"}
@media (max-width:359px){.fTop{gap:4px;padding:7px 7px 5px;grid-template-columns:repeat(4,auto) 24px;font-size:13px}.fTop b{font-size:14px}#fSay{font-size:14.5px}.pl{gap:7px}.ck{min-height:56px}}
@media (orientation:landscape){.fTop{right:auto;width:min(420px,46vw)}#fSay{top:calc(10px + var(--st));left:auto;right:calc(66px + var(--sr));transform:none;max-width:min(300px,calc(54vw - 96px))}#fCard:has(.pf){display:block;width:min(720px,100%)}.pl{grid-template-columns:1fr 1fr}.pf{gap:9px}.pf ul{columns:2;column-gap:34px;font-size:15px}.pb{width:min(460px,100%)}}
@media (orientation:landscape) and (min-height:521px){.fTop{left:20px;top:20px;font-size:14px;width:480px}.fTop b{font-size:19px}#fPause{right:20px;top:20px}#fSay{top:22px;right:84px;font-size:17px;max-width:420px}#st_l{left:20px}#st_r{right:20px}.fst{bottom:20px}.fbs{bottom:calc(30px + 140px*var(--k))}.fbs.l{left:20px}.fbs.r{right:20px}}
@media (hover:hover) and (pointer:fine){.fst{opacity:.72}}
</style>
<div id="fly"><div id="fFr"><span id="fSub"></span><span id="fBook"></span></div>
<div class="fTop"><span>Battery<b id="fBat"></b></span><span>Height<b id="fAlt"></b></span><span><u>Rig <i id="fHa">↑</i></u><b id="fAway"></b></span><span><u>Wind <i id="fWa">↑</i></u><b id="fWind"></b></span><span id="fSig" aria-label="Signal">${[0,1,2,3].map(i=>`<i style="--i:${i}"></i>`).join('')}</span></div>
<button id="fPause" class="panel" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M5.500 4h4.500v16H5.500zM14 4h4.500v16H14z" fill="currentColor"/></svg></button><div id="fSay" hidden></div>
<div class="fbs l"><button class="frb" id="fHome">${I('<path d="M4 16 16 5l12 11M8 14v12h16V14"/>')}<kbd>H</kbd><span>Home</span></button><button class="frb" id="fLock" aria-pressed="true">${I('<circle cx="16" cy="16" r="8"/><path d="M16 3v7M16 22v7M3 16h7M22 16h7"/>')}<kbd>L</kbd><span>Follow</span></button></div>
<div class="fbs r"><button class="frb" id="fVid">${I('<rect x="4" y="9" width="16" height="14" rx="2"/><path d="m20 14 8-4v12l-8-4"/>')}<kbd>V</kbd><span>Video</span></button><button class="frb" id="fCam">${I('<path d="M4 10h6l2-4h8l2 4h6v16H4z"/><circle cx="16" cy="17" r="5"/>')}<kbd>C</kbd><span>Photo</span></button></div>
<div class="fst" id="st_l"><i></i><span>Up</span><span>Down</span></div><div class="fst" id="st_r"><i></i><span>Forward</span><span>Back</span></div></div><div id="fStat"></div>`);

  const KEYS=['w','a','s','d','x',' ','Shift','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  const pause=()=>{if(G.mode==='fly'){G.mode='drive';park(true)}};
  Mods.slow={...Mods.slow,fly:1};
  Mods.add({
    init(){
      for(const q of['l','r']){const e=$('st_'+q);let id=null,x0=0,y0=0;const up=ev=>{if(ev.pointerId!==id)return;id=null;st[q]=[0,0];knob()};
        e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();id=ev.pointerId;try{e.setPointerCapture(id)}catch(_){ }x0=ev.clientX;y0=ev.clientY;const r=e.getBoundingClientRect(),ax=(ev.clientX-r.left)/r.width-.5,ay=(ev.clientY-r.top)/r.height-.5;if(Math.hypot(ax,ay)>.27){x0=r.left+r.width/2;y0=r.top+r.height/2}mv(ev)});
        const mv=ev=>{if(ev.pointerId!==id)return;const m=e.clientWidth*.32;if(!m)return;/* hidden behind a photo card or the pause screen: a thumb still on it changes nothing */let a=(ev.clientX-x0)/m,b=(ev.clientY-y0)/m;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}const dz=v=>Math.abs(v)<.12?0:v;st[q]=[dz(a),dz(b)];knob()};e.addEventListener('pointermove',mv);for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,up)}
      // drag anywhere else to look around
      const f=$('fly');let lid=null,lx=0,ly=0;f.addEventListener('pointerdown',e=>{if(e.target.closest('button,.fst'))return;lid=e.pointerId;lx=e.clientX;ly=e.clientY});f.addEventListener('pointermove',e=>{if(e.pointerId!==lid||!D||D.st==='ride')return;const s=cam.fov/57.3/H,dx=e.clientX-lx,dy=e.clientY-ly;if(D.lock&&Math.hypot(dx,dy)<9)return;lx=e.clientX;ly=e.clientY;if(D.lock)setLock(0);D.yaw-=dx*s*1.3;D.pit=cl(D.pit+dy*s*1.3,-1.4,1.3)});for(const n of['pointerup','pointercancel'])f.addEventListener(n,e=>{if(e.pointerId===lid)lid=null});
      const press=(id,fn)=>{$(id).addEventListener('pointerdown',e=>{e.preventDefault();fn()});$(id).addEventListener('click',e=>{if(e.detail===0)fn()})};press('fCam',shoot);press('fVid',film);press('fHome',home);press('fLock',()=>setLock(!D.lock));tap('fPause',pause);
      addEventListener('keyup',e=>{held[e.key.length===1?e.key.toLowerCase():e.key]=0});addEventListener('blur',()=>{for(const k in held)held[k]=0;st.l=[0,0];st.r=[0,0];knob()})},
    begin(){if(D){Media.rec=null;stop({quiet:1})}for(const k in lost)delete lost[k];for(const k in back)delete back[k];left=[];warned=0;build();hideAll()},
    ended(){if(!Career.on||!left.length||!Career.s.last)return;Career.s.last.left=left;save();$('endL').textContent=`Your ${left.join(' and your ')} never made it back to the rig, honey. ${left.length>1?'They stay':'It stays'} behind.`},
    finish(){left=settle();if(D){Media.rec=null;D.dead=1;stop({quiet:1})}},
    step(d){stepLost(d);if(!D)return;if(D.leave)return;const was={x:D.x,y:D.y,z:D.z,yaw:D.yaw,pit:D.pit,bat:D.bat,stress:D.stress},n=Math.max(1,Math.ceil(d/.02));for(let i=0;i<n&&D;i++){input();fly(d/n);if(D&&(D.st==='fly'||D.st==='home'||D.st==='up'))aim(d/n)}
      if(!D||D.leave)return;
      // one broken number would blank the whole picture for good, so go back to the last good place
      if(!Number.isFinite(D.x+D.y+D.z+D.vx+D.vy+D.vz+D.yaw+D.pit+D.pitch+D.roll+D.bat+D.stress)){st.l=[0,0];st.r=[0,0];knob();Object.assign(D,was,{vx:0,vy:0,vz:0,pitch:0,roll:0,wn:0,eff:0,sig:1,away:0,agl:0,fov:0})}
      if(D.msg&&(D.msg.k-=d)<0)D.msg=null;
      if(P0.air>0&&D.st!=='ride'){pop('It took the truck');drive();return}
      if(G.t>=G.len&&D.st!=='ride'){if(!D.k.oneWay&&D.st!=='wait')back[D.id]=9;stop({cd:0});return}
      Media.eye=D.st==='wait'?null:{x:D.x,z:D.z,hail:0};D.eyeH=0;Snd.hum(D.st==='wait'?60:(110+34*Math.min(1.4,D.eff||.4)+D.vy*3)*(D.k.size>1.2?.72:1),G.snd&&G.mode==='fly'?.05:0)},
    tick(){if(!D){if(rigs&&G.on)pose();else if(!G.on&&G.mode!=='end'&&(Object.keys(lost).length||Object.keys(back).length))settle();return}if(!G.on){settle();Media.rec=null;stop({quiet:1});return}
      if(D.leave&&G.mode==='drive'){const o=D.leave,id=D.id,k=D.k;D.st==='gone'?finishRide(k,id):stop(o);pose();return}
      if(G.mode==='drive')G.mode='fly';$('fly').classList.toggle('on',G.mode==='fly'&&D.st!=='gone');$('fly').classList.toggle('ride',D.st==='ride'||D.st==='spin');if(G.mode==='fly'){readout(.016);if(D.st==='fly'||D.st==='home')K.rain=mix(K.rain||0,cl(inCore(D.x,D.z)*1.15),.05)}rig.visible=true;pose();poseHeli();poseJunk()},
    cam:camera,frame:onFrame,
    key(k,e,m){if(m!=='fly'||!D)return false;if(KEYS.includes(k)){held[k]=1;return true}if(e.repeat)return true;if(k==='c')shoot();else if(k==='v')film();else if(k==='h'||k==='g')home();else if(k==='l')setLock(!D.lock);else if(k==='p'||k==='Escape')pause();return true}
  });
  // the flamingo and friends circle a tornado that is close to the drone
  function poseJunk(){const n=D&&Field.nearTor(D.x,D.z,520),show=n&&n.t.str>.4;junk.forEach((j,i)=>{j.visible=!!show;if(!show)return;const r=D.st==='ride'?D.ride:null,tt=U.uT.value;let x,y,z;
      if(r){const w=(i*1.7+tt*(.5+i*.13))%6-3,R=(r.R||30)+[-1.5,.5,-2.5,1,-1][i],a=r.a+w*1.5/R,h=D.y+[1.3,-1.2,2.3,-2.4,.4][i]+Math.sin(tt*1.7+i)*.8;x=(r.ax||0)+Math.cos(a)*R;z=(r.az||0)+Math.sin(a)*R;y=h}
      else{const h=20+i*24+Math.sin(tt*.5+i)*12,[ax,az]=Field.axis(n.s,h),R=Field.coreAt(n.t,h)*(1.05+i*.1)+4,a=-tt*cl(Field.VMAX[n.t.type]*.8/R,.4,2.6)+i*1.7;x=ax+Math.cos(a)*R;z=az+Math.sin(a)*R;y=hgt(ax,az)+h}
      j.position.set(x,y,z);j.rotation.set(tt*(1.3+i*.4)+i,tt*(.9+i*.3),i);j.scale.setScalar(r?1.5:2.2)})}
  return Object.assign(self,{pause,ask,launch,home,drive,shoot,film,input,held,st,setLock,stop,target,frame,RULES,marks(mark){for(const id in lost)mark(lost[id].x,lost[id].z,'D','#8dffb0');if(D&&D.st!=='wait'&&D.st!=='gone')mark(D.x,D.z,'D','#8dffb0')},force(o){Object.assign(D,o)}})})();
