// ===== The shifter: sits on top of the steering pad. The knob rests in the middle: flick it up for Drive, right for Park, left for Reverse =====
// Tapping a letter does the same. It shifts when the finger lifts, and the lit letter is the gear you are in. X on a keyboard still parks, and ↓ still backs up by itself.
const Shifter=(()=>{
  const NAME={D:'Drive',P:'Park',R:'Reverse'},LIST=['R','D','P'];
  Mods.html(`<style>
#wheel{--gb:max(37px,calc(44px*var(--k)));--gt:max(43px,calc(48px*var(--k)));display:grid;justify-items:center}
#gate{position:relative;width:calc(176px*var(--k));height:calc(var(--gb) + var(--gt));margin-bottom:-4px;touch-action:none;cursor:pointer;color:#c3c9c9;font:900 18px/1 Overpass,Arial,sans-serif;filter:drop-shadow(0 5px 6px #0007)}
#gate svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#gate b{position:absolute;transform:translate(-50%,-42%);pointer-events:none;padding:5px 7px 3px;border-radius:7px}
#gate b.on{color:#14181a;background:#ffc20e;box-shadow:0 0 12px #ffb300a0}
#gate i{position:absolute;left:50%;top:calc(100% - var(--gb)/2);width:34px;height:34px;margin:-17px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#747d81,#23282b 70%);box-shadow:0 0 0 2px #aab2b4,0 4px 6px #000c;transition:transform .13s;pointer-events:none}
#gate.drag i{transition:none}#gate kbd{right:3px;top:auto;bottom:-3px}
#gate.no{animation:gateNo .3s}@keyframes gateNo{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
#gate.cue i{animation:gateUp .9s infinite}@keyframes gateUp{50%{transform:translateY(-14px);box-shadow:0 0 0 3px #ffc20e,0 0 16px #ffb300}}
</style>`);
  const g=$('gate'),knob=g.querySelector('i'),L={};for(const b of g.querySelectorAll('b'))L[b.textContent]=b;
  let id=null,at='';
  const rest=()=>{knob.style.transform='';at=''};
  // which way the finger is from the middle of the knob. Null when another screen hides the shifter, '' when it has not gone far enough
  const way=e=>{const r=g.getBoundingClientRect();if(!r.height)return null;const m=r.bottom-knob.offsetHeight*.5-3,x=e.clientX-r.left-r.width/2,y=e.clientY-m,far=[r.width*.35,r.height*.5];
    let v='',dx=0,dy=0;if(y<-Math.abs(x)*.8){dy=-Math.min(-y,far[1]);if(y<-15)v='D'}else{dx=cl(x,-far[0],far[0]);if(Math.abs(x)>15)v=x>0?'P':'R'}
    knob.style.transform=`translate(${dx}px,${dy}px)`;return v};
  const move=e=>{const v=way(e);if(v!==null&&v!==at){at=v;if(v)Touch.buzz(8)}return v!==null};
  const end=ok=>{if(id===null)return;id=null;g.classList.remove('drag');const v=at;rest();if(ok&&v&&!pickGear(v)){g.classList.remove('no');void g.offsetWidth;g.classList.add('no')}};
  g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(id!==null)return;id=e.pointerId;try{g.setPointerCapture(id)}catch{}g.classList.add('drag');move(e)});
  g.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e)});
  g.addEventListener('pointerup',e=>{if(e.pointerId===id)end(move(e))});
  for(const n of['pointercancel','lostpointercapture'])g.addEventListener(n,e=>{if(e.pointerId===id)end(false)});
  addEventListener('blur',()=>end(false));
  const set=v=>{for(const k in L)L[k].classList.toggle('on',k===v);g.setAttribute('aria-valuetext',NAME[v]);g.setAttribute('aria-valuenow',LIST.indexOf(v))};set('D');
  let t=0;return{set,cue(){g.classList.add('cue');clearTimeout(t);t=setTimeout(()=>g.classList.remove('cue'),2700)}}})();
