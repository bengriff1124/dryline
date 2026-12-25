
// ===== Touch: things every phone needs, on top of the controls in 50_play.js =====
// Second fingers that count as taps, cruise, player settings (swap sides, vibration), the lens ring, first-chase cues, interruptions.
const Touch=(()=>{
  const coarse=matchMedia('(pointer:coarse)').matches;
  // browsers only make a "click" from the first finger, so a tap made while another finger holds Go is made into one here
  const SEL='#spd,#transmission button,#bRadar,#bPause,#bRX,#bCamX,#fPause,#fTray .fi,#cells button,#mRef,#mVel,#air button',dn=new Map();
  addEventListener('pointerdown',e=>dn.set(e.pointerId,e.target.closest&&e.target.closest(SEL)),true);
  addEventListener('pointercancel',e=>dn.delete(e.pointerId),true);addEventListener('blur',()=>dn.clear());
  addEventListener('pointerup',e=>{const b=dn.get(e.pointerId);dn.delete(e.pointerId);if(!b||!dn.size||e.pointerType==='mouse')return;const h=document.elementFromPoint(e.clientX,e.clientY);if(h&&h.closest(SEL)===b)b.click()},true);
  const buzz=p=>{if(coarse&&SAVE.buzz!==0&&navigator.vibrate)try{navigator.vibrate(p)}catch(_){ }};
  // cruise: double-tap Go and it stays down; tap Go again, or Drift, to let go
  let goAt=-1e9,held=0;const cruise=v=>{if(!!G.cruise===!!v)return;G.cruise=v?1:0;$('bGo').classList.toggle('cru',!!v);$('bGo').querySelector('span').textContent=v?'Cruise':'Go'};
  const goDown=t=>{if(advancedDrive()||P0.reverse||P0.park||P0.neutral){goAt=-1e9;cruise(0);return}if(G.cruise){cruise(0);goAt=-1e9;return}if(t-goAt<340){cruise(1);pop('Cruise on');buzz(14);goAt=-1e9}else goAt=t};
  const sides=()=>document.documentElement.classList.toggle('lefty',!!SAVE.lefty);
  const label=()=>{$('bSide').textContent=`Steer with: ${SAVE.lefty?'right':'left'} thumb`;$('bLift').textContent='Controls: '+['low','middle','high'][SAVE.lift??1];$('bLift').hidden=!tablet();$('bBuzz').textContent='Vibration: '+(SAVE.buzz===0?'off':'on')};
  Mods.html(`<style>
#zoom{pointer-events:none}.lens{touch-action:none;cursor:ew-resize}
img{-webkit-touch-callout:none;-webkit-user-drag:none}
.cue{animation:cue 1.1s ease-in-out infinite}@keyframes cue{50%{filter:brightness(1.5) drop-shadow(0 0 15px #ffd23c);transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.cue{animation:none;filter:brightness(1.4) drop-shadow(0 0 13px #ffd23c)}}
#bGo.cru{filter:drop-shadow(0 0 11px #46d15c) brightness(1.15)}#bGo.cru span{font-size:12px}
.lefty .foot{flex-direction:row-reverse}.lefty .left{justify-items:end}.lefty .right{direction:rtl}.lefty .right>*{direction:ltr}.lefty .gauge{flex-direction:row-reverse}
</style>`);
  Mods.add({
    init(){
      const m=document.querySelector('#pause .menu'),q=$('bQuit');for(const id of coarse?['bSide','bLift','bBuzz']:[]){const b=document.createElement('button');b.className='alt';b.id=id;m.insertBefore(b,q)}
      if(coarse){label();sides();tap('bSide',()=>{SAVE.lefty=SAVE.lefty?0:1;save();sides();label()});tap('bLift',()=>{SAVE.lift=((SAVE.lift??1)+1)%3;save();finder();label()});$('bPause').addEventListener('click',label);tap('bBuzz',()=>{SAVE.buzz=SAVE.buzz===0?1:0;save();label();buzz(25)});if(!navigator.vibrate)$('bBuzz').hidden=true}
      $('bGo').addEventListener('pointerdown',e=>goDown(e.timeStamp));$('shut').addEventListener('pointerdown',()=>buzz(18));
      // the lens ring turns with the finger from wherever it was; it never jumps to the finger
      const l=document.querySelector('.lens');let id=null,x=0;const set=z=>{K.zoom=cl(z);$('zoom').value=K.zoom*100};
      l.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(id!==null||performance.now()-K.camAt<400)return;id=e.pointerId;x=e.clientX;l.setPointerCapture(id)});
      l.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;set(K.zoom+(e.clientX-x)/Math.max(120,l.clientWidth-24)*1.15);x=e.clientX});
      for(const n of['pointerup','pointercancel','lostpointercapture'])l.addEventListener(n,e=>{if(e.pointerId===id)id=null})},
    begin(){syncDriving();cruise(0);goAt=-1e9;G.went=SAVE.went||window.dryStop&&!window.dryTouch?1:0;held=0},
    hud(dt){const go=inp.go||G.cruise||(held+=dt||0)>25;if(go&&!G.went){G.went=1;SAVE.went=1;save()}$('bGo').classList.toggle('cue',!G.went);
      const s=coarse&&!!G.went&&!SAVE.steered&&G.t>4;$('pad').classList.toggle('cue',s);if(Math.abs(inp.ana)>.3&&!SAVE.steered){SAVE.steered=1;save()}
      if((P0.park||P0.reverse)&&G.cruise)cruise(0);
      // tips come one at a time, when they are of use
      const T=SAVE.tipsB??={},kb=!coarse,tip=(k,on,txt)=>{if(on&&!T[k]&&msg.cur==='ask'&&!msg.q.length){T[k]=1;save();msg.q.push({txt,cls:'talk',d:4.6,ttl:60})}},n=Math.min(...storms.map(o=>o?Math.hypot(o.x-P0.x,o.z-P0.z):1e9));
      tip('way',G.t>9,'Follow the yellow arrows. They lead to the storm.');
      tip('cam',n<900,kb?'There it is! Press C for a photo, or V to roll video.':'There it is! Tap Camera for a photo or Video for a clip.');
      tip('shift',G.t>22,kb?'X opens the shifter. 1–4 select P R N D.':'Tap the speedometer to select P R N D.');
      tip('brake',!advancedDrive()&&G.t>60,kb?'Hold Space to drift or brake. Hold the brake to leave Park.':'Hold Drift to brake. Hold the brake to leave Park.');
      tip('cruise',!advancedDrive()&&G.t>110&&coarse,'Thumb getting tired? Double-tap Go and the rig keeps rolling.')},
    finish(){cruise(0)},deliver(){buzz([12,40,12])}});
  // a call, another app or the notification shade: stop safely, whatever was on the screen
  const away=()=>{if(!G.on)return;if(G.mode==='cam'&&!Media.rec)closeCam();if(G.mode==='fly'&&typeof Drone!=='undefined'&&Drone.pause)Drone.pause();park(true)};
  let out=0,wake=0;addEventListener('pointerdown',()=>{if(wake){wake=0;Snd.init()}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){out=performance.now();away()}else if(out){wake=1;if(G.mode==='air')K.air+=performance.now()-out;out=0}});
  if(coarse)addEventListener('blur',()=>setTimeout(()=>{if(!document.hasFocus()&&!(document.activeElement&&document.activeElement.tagName==='INPUT'))away()},250));
  return{buzz,cruise,coarse,resetCruise(){goAt=-1e9;cruise(0)}}})();
