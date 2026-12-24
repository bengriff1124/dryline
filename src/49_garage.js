
// ===== Garage: paint, graphics, wheels, lights and bolt-on parts, kept for each rig in SAVE.looks =====
// Everything here is looks only and free. Speed, handling, armor and camera come from the career gear shop.
const PAINTS=['#d8a412','#e2440e','#a3161b','#5c1024','#d8478c','#6a2fb0','#1f3fae','#0f6fb8','#0c8f94','#167245','#7fb61e','#3f4a2c','#737d82','#23272b','#0b0c0e','#eef0ec','#c9b48a','#6a3f22'];
const GLOWS=['#ff2a1a','#ff8a10','#ffe14a','#3dff6a','#18e0ff','#2a5cff','#a63dff','#ff3fb4','#fff4e0'];
const picks=(k,t,o)=>({k,t,o}),swat=(k,t,o,x={})=>({k,t,sw:o,...x});
const GARAGE=[
  {n:'Paint',a:.62,rows:[swat('c','Body color',PAINTS,{own:1}),picks('fin','Finish',[['gloss','Gloss'],['satin','Satin'],['matte','Matte'],['metal','Metallic'],['shift','Color shift'],['chrome','Chrome']])]},
  {n:'Graphics',a:1.15,rows:[picks('pat','Pattern',[[-1,'Factory'],[4,'Plain'],[5,'Twin stripes'],[6,'Slashes'],[7,'Two-tone'],[8,'Lightning'],[9,'Hailstones'],[10,'Checkers'],[11,'Radar rings'],[12,'Split']]),swat('c2','Second color',PAINTS,{own:1}),picks('ink','Lettering',[[1,'On'],[0,'Off']])]},
  {n:'Wheels',a:1.3,rows:[swat('rim','Rims',['','#0c0d0e','#d6d9da','#c08a2c','#e9e8e2','#a3161b','#1f3fae','#7fb61e','#18b7c9'],{names:['Factory']}),picks('size','Tire size',[[0,'Factory'],[.05,'Bigger'],[.1,'Biggest']]),picks('ride','Ride height',[[-.05,'Low'],[0,'Factory'],[.08,'Lifted'],[.16,'Sky high']])]},
  {n:'Lights',a:.5,rows:[swat('hl','Headlights',['','#fff4c0','#ffc23a','#dcecff','#8fc4ff','#b9ffb0','#ffb0dc'],{names:['Factory']}),swat('glow','Underglow',['',...GLOWS],{names:['No underglow'],off:1,own:1})]},
  {n:'Parts',a:.8,rows:[picks('bar','Front',[[0,'Factory'],[1,'Push bar'],[2,'Push bar and lamps']]),picks('wing','Rear wing',[[0,'None'],[1,'Low'],[2,'Tall']]),picks('bea','Amber beacons',[[0,'None'],[1,'Two'],[2,'Four']]),picks('flag','Whip flag',[['','None'],['#ff5a10','Orange'],['#a3161b','Red'],['#1f3fae','Blue'],['check','Checkered']])]},
  {n:'Details',a:2.75,rows:[picks('tint','Window tint',[[0,'Factory'],[.45,'Smoke'],[.75,'Dark'],[1,'Blackout']]),picks('dirt','Mud',[[0,'Washed'],[.45,'Dusty'],[1,'Muddy'],[1.6,'Buried']]),picks('dent','Hail dents',[[1,'Keep'],[0,'Pulled out']]),{k:'plate',t:'License plate'}]}];
let garFrom='crew',garTab=0;const GC={a:.62,want:.62,t:9,drag:null};
const lookOf=id=>({...RigKit.stock(id),...((SAVE.looks||{})[id]||{})});
function setLook(ch,quiet){const id=crew().id;SAVE.looks??={};SAVE.looks[id]={...(SAVE.looks[id]||{}),...ch};RigKit.dress();if(!quiet)save()}
function goGarage(from='crew'){garFrom=from;poster(1);G.on=false;G.mode='garage';show('garage');$('hud').classList.remove('on');garageTab(0)}
// Snapshots live inside SAVE, so local profiles, transfer codes and cloud copies agree.
const designTab=GARAGE.length;
function rigDesign(id,i){
  return checkedRigLook(id,SAVE.designs?.[id]?.[i]);
}
function checkedRigLook(id,d){
  if(!d||typeof d!=='object'||Array.isArray(d))return null;
  const out=RigKit.stock(id);
  for(const tab of GARAGE)for(const r of tab.rows){
    const v=d[r.k];
    if(r.k==='plate'){
      if(typeof v==='string')out.plate=v.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,8);
    }else if(r.sw?.includes(v)||(r.own&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))||r.o?.some(([value])=>value===v))out[r.k]=v;
  }
  return out;
}
function showDesigns(message=''){
  const id=crew().id;
  $('gRows').innerHTML=[0,1,2].map(i=>{
    const d=rigDesign(id,i);
    return `<div class="gr"><h3>Design ${i+1} · ${d?d.plate||d.fin:'Empty'}</h3><div>
      ${d?`<button class="ch" data-slot="${i}" data-design="load"><i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${d.c};border:1px solid #fff"></i> Load</button>`:''}
      <button class="ch" data-slot="${i}" data-design="save">${d?'Replace':'Save current'}</button>
      ${d?`<button class="ch" data-slot="${i}" data-design="delete">Delete</button>`:''}
    </div></div>`;
  }).join('')+'<p id="designStatus" role="status" style="padding:6px 18px"></p>';
  $('designStatus').textContent=message||'Saved with this player. Back up progress to move designs to another device.';
}
function changeDesign(action,i){
  const id=crew().id,old=rigDesign(id,i),name=RIGNAME[id]+' design '+(i+1);
  if(action==='load'&&old){
    (SAVE.looks??={})[id]=old;
    RigKit.dress();
  }else if(action==='save'){
    if(old&&!confirm('Replace '+name+' with the current design?'))return;
    const designs=SAVE.designs??={};
    (designs[id]??={})[i]=lookOf(id);
  }else if(action==='delete'&&old){
    if(!confirm('Delete '+name+'? The current rig will stay the same.'))return;
    delete SAVE.designs[id][i];
  }else return;
  save();showDesigns(name+({save:' saved.',load:' loaded.',delete:' deleted.'})[action]);Snd.tick2();
}
function garageTab(n){garTab=n;const g=GARAGE[n]||GARAGE[0];GC.want=g.a;GC.t=0;$('gTabs').innerHTML=[0,designTab,...GARAGE.map((_,i)=>i).slice(1)].map(i=>`<button role="tab" data-t="${i}" aria-selected="${i===n}">${i===designTab?'Designs':GARAGE[i].n}</button>`).join('');$('gName').textContent=RIGNAME[crew().id];
  if(n===designTab)return showDesigns();
  const L=lookOf(crew().id);$('gRows').innerHTML=g.rows.map(r=>{
    if(r.k==='wing'&&RigKit.AT[crew().id].wing===null)return'';
    if(r.k==='dent'&&!RigKit.looks[crew().id].dent)return'';
    if(r.k==='plate')return`<div class="gr"><h3>${r.t}</h3><div><input id="gPlate" maxlength="8" autocomplete="off" spellcheck="false" aria-label="License plate, up to 8 letters and numbers" placeholder="FACTORY" value="${L.plate}"></div></div>`;
    const on=v=>String(L[r.k])===String(v);let h='';
    if(r.sw){const st=RigKit.stock(crew().id)[r.k],l=r.own&&r.k!=='glow'&&!r.sw.includes(st)?[st,...r.sw]:r.sw;h=l.map((v,i)=>v===''&&!r.off?`<button class="ch" data-k="${r.k}" data-v="" aria-pressed="${on('')}">${r.names[0]}</button>`:`<button class="sw${v===''?' off':''}" style="--k:${v||'#2c3335'}" data-k="${r.k}" data-v="${v}" aria-pressed="${on(v)}" aria-label="${v===''?r.names[0]:r.t+' '+(i+1)}"></button>`).join('');
      if(r.own)h+=`<label class="sw own" aria-pressed="${!l.some(on)}"><input type="color" data-own="${r.k}" value="${/^#/.test(L[r.k])?L[r.k]:'#ffffff'}" aria-label="Pick any ${r.t.toLowerCase()}"></label>`}
    else{const v=r.k==='dirt'&&!r.o.some(o=>on(o[0]))?r.o.reduce((a,b)=>Math.abs(b[0]-L.dirt)<Math.abs(a[0]-L.dirt)?b:a)[0]:null;h=r.o.map(o=>`<button class="ch" data-k="${r.k}" data-v="${o[0]}" aria-pressed="${v===null?on(o[0]):v===o[0]}">${o[1]}</button>`).join('')}
    return`<div class="gr"><h3>${r.t}</h3><div>${h}</div></div>`}).join('')}
const RIGNAME={mudcat:'Mudcat',hopper:'Hopper',skillet:'Skillet',kingfisher:'Kingfisher'};
function garageCam(dt,pt){const k=P0;GC.t+=dt;if(!GC.drag){if(GC.t>7&&!calm)GC.want+=dt*.12;GC.a+=(GC.want-GC.a)*(1-Math.exp(-dt*3.2))}
  const big=crew().id==='hopper'?0:crew().id==='mudcat'?.6:1.3,fx=Math.sin(k.yaw),fz=-Math.cos(k.yaw),c=Math.cos(GC.a),s=Math.sin(GC.a)*-1,th=Math.tan((pt?26:20)/57.3),tY=pt?$('tray').offsetHeight/H:0,sX=pt?0:$('tray').offsetWidth/W,len=3.1+big*.85,r=Math.max(len/(th*W/H*(1-sX))+1.2,(1.75+big*.4)/(th*(1-tY-.12)),5.5),tall=GC.up??.17;
  cam.fov=pt?52:40;const ex=k.x+(fx*c-fz*s)*r,ez=k.z+(fz*c+fx*s)*r,ey=k.y+1.0+r*Math.sin(tall);cam.position.set(ex,Math.max(ey,hgt(ex,ez)+.5),ez);
  const yaw=Math.atan2(k.x-ex,-(k.z-ez)),pit=Math.atan2(k.y+.95-cam.position.y,r),tray=tY,side=sX;
  cam.rotation.set(pit-Math.atan(th*(tray-.04)),-(yaw+Math.atan(th*W/H*side)),0,'YXZ')}
function garageKey(k,e){if(k==='Escape')$('gDone').click();else if(k==='ArrowLeft'||k==='ArrowRight'){if(e.target.closest&&e.target.closest('#gRows'))return;GC.want+=k==='ArrowLeft'?-.3:.3;GC.t=0}}
function initGarage(){
  tap('gDone',()=>{save();if(garFrom==='hub')goHub();else goCrew()});tap('gNext',()=>{turn(1);garageTab(garTab)});
  tap('gStock',()=>{if(SAVE.looks)delete SAVE.looks[crew().id];RigKit.dress();save();garageTab(garTab);Snd.tick2()});
  tap('gRand',()=>{const p=a=>a[Math.random()*a.length|0],L={},mild={size:1,ride:1,dirt:1};for(const t of GARAGE)for(const r of t.rows){if(r.k==='plate'||r.k==='dent'||r.k==='ink')continue;const o=r.sw||r.o.map(q=>q[0]);L[r.k]=mild[r.k]&&Math.random()<.5?o[0]:p(o)}if(L.pat===-1)L.pat=5;while(L.c2===L.c)L.c2=p(PAINTS);if(Math.random()<.5)L.glow='';if(L.fin==='chrome'&&Math.random()<.6)L.fin='metal';L.dirt=p([0,0,.45]);setLook(L);garageTab(garTab);GC.want+=1.2;Snd.tick2()});
  $('gTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){garageTab(+b.dataset.t);const c=$('gTabs').querySelector('[aria-selected=true]');$('gTabs').scrollLeft=c.offsetLeft-60;Snd.tick2()}});
  $('gRows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.design)return changeDesign(b.dataset.design,+b.dataset.slot);const v=b.dataset.v,k=b.dataset.k;setLook({[k]:v===''||/^#|[a-z]/.test(v)?v:+v});for(const q of b.parentNode.children)q.setAttribute('aria-pressed',q===b);GC.t=0;Snd.tick2()});
  $('gRows').addEventListener('input',e=>{const t=e.target;if(t.dataset.own){setLook({[t.dataset.own]:t.value});for(const q of t.closest('div').children)q.setAttribute('aria-pressed',q===t.parentNode)}else if(t.id==='gPlate'){const v=t.value.toUpperCase().replace(/[^A-Z0-9 ]/g,'');if(v!==t.value)t.value=v;setLook({plate:v.trim()})}});
  const g=$('garage');g.addEventListener('pointerdown',e=>{if(e.target!==g)return;g.setPointerCapture(e.pointerId);GC.drag=[e.pointerId,e.clientX,e.clientY];if(document.activeElement)document.activeElement.blur()});
  g.addEventListener('pointermove',e=>{const d=GC.drag;if(!d||d[0]!==e.pointerId)return;GC.a-=(e.clientX-d[1])*.0075;GC.up=Math.min(.75,Math.max(.02,(GC.up??.17)+(e.clientY-d[2])*.004));GC.want=GC.a;d[1]=e.clientX;d[2]=e.clientY;GC.t=0});
  for(const n of['pointerup','pointercancel'])g.addEventListener(n,()=>{GC.drag=null})}
