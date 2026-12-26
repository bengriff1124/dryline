// ===== Camera settings: a Settings button on the camera, and a panel over the camera body =====
// Only the list scrolls, on a layer of its own (will-change): without that, Chrome covered the picture on an upright phone.
// The picture stays in view, so a change shows at once, and the world waits while the panel is open. Saved in SAVE.cam; {} is normal.
const CamSet=(()=>{
  const N={trig:1,find:1,shake:1,grid:1,aim:1,light:1},ON=['Off','On'];
  const ROWS=[['trig','Lightning trigger',ON,'Takes the photo by itself when a bolt lands in the frame.'],['light','Brightness',['Darker','Normal','Brighter']],['aim','Aiming speed',['Slow','Normal','Fast']],['find','Point at the storm for me',ON],['shake','Hand shake',ON],['grid','Grid lines',ON]];
  const get=k=>(SAVE.cam||{})[k]??N[k];let open=false;
  const draw=()=>{$('csB').innerHTML=`${ROWS.filter(r=>r[0]!=='trig'||Field.own('trig')).map(([k,n,L,t])=>`<div class="cr"><span>${n}</span><div role="group" aria-label="${n}">${L.map((q,i)=>`<button data-k="${k}" data-v="${i}" aria-pressed="${get(k)===i}">${q}</button>`).join('')}</div>${t?`<small>${t}</small>`:''}</div>`).join('')}<button id="csN" ${Object.keys(N).some(k=>get(k)!==N[k])?'':'disabled'}>Back to normal</button>`};
  const look=()=>{$('fr').classList.toggle('nogrid',!get('grid'));$('ev').style.setProperty('--evb',(get('light')-1)*15+'px')};
  // pointing: with the storm found by itself or, when that is off, straight ahead and wide
  const point=()=>{K.ox=K.oy=0;if(get('find'))K.sub=subject();else{K.sub=null;K.zoom=.2;$('zoom').value=20}};
  function show(v){if(v===open||v&&G.mode!=='cam')return;open=v;if(v)draw();$('camSet').classList.toggle('on',v);$('csB').scrollTop=0;if(!v&&document.activeElement)document.activeElement.blur();K.camAt=performance.now()} // the trigger waits a moment again
  Mods.html(`<style>
.cl{display:grid;gap:8px;justify-self:start}.cl .alt{min-height:50px;padding-left:12px;padding-right:12px;font-family:Overpass,Arial,sans-serif}.cl #bCamX{justify-self:stretch}
#fr.nogrid{background:radial-gradient(ellipse at center,#0000 62%,#0005 100%)}#ev i{margin-left:calc(-4px + var(--evb,0px))}
#cbar>#camSet{display:none;position:absolute;inset:0;width:auto;z-index:3;grid-template-rows:auto minmax(0,1fr);background:#1b2022;color:#fffdf5;font-family:Overpass,Arial,sans-serif}
#cbar>#camSet.on{display:grid}#csB{will-change:transform;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;display:grid;align-content:start;gap:13px;padding:0 16px calc(16px + var(--sb))}@media (orientation:landscape){#cbar>#camSet{padding-right:var(--sr)}}
.ch{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px 8px}.ch b{font-size:18px;font-weight:900;line-height:1.1}.ch .alt{min-height:46px;padding-left:15px;padding-right:15px}
.cr span{display:block;font-weight:700;font-size:16px;line-height:1.2;margin-bottom:5px}.cr small{display:block;font-size:14px;line-height:1.25;color:#cfd4cd;margin-top:5px}.cr div{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}
.cr button,#csN{touch-action:pan-y;min-height:44px;padding:2px;border-radius:9px;border:0;font:700 15px/1.1 Overpass,Arial,sans-serif;background:#2c404b;color:#fffdf5}.cr [aria-pressed=true]{background:#ffcd48;color:#14191b}#csN{background:none;color:#ffda6b}#csN:disabled{opacity:.45}
.cr button:focus-visible,#csN:focus-visible{outline:3px solid #fff;outline-offset:-3px}
@media (max-height:620px) and (orientation:portrait){.cl{gap:6px}.cl .alt{min-height:44px;font-size:15px;padding-left:9px;padding-right:9px}}
@media (orientation:landscape) and (max-width:700px){.cbtn #shut{width:92px;height:92px}.cl .alt{min-height:46px;font-size:14.5px;padding-left:7px;padding-right:7px}.cr button{font-size:13.5px}.ch b{font-size:16px}.ch .alt{padding-left:10px;padding-right:10px;font-size:15px}}
</style>`);
  Mods.add({
    init(){const x=$('bCamX'),l=document.createElement('div');l.className='cl';x.before(l);l.append(x);x.insertAdjacentHTML('beforebegin','<button class="alt" id="bCamS">Settings</button>');$('cbar').insertAdjacentHTML('beforeend','<div id="camSet" role="dialog" aria-label="Camera settings"><div class="ch"><b>Camera settings</b><button class="alt" id="csX">Done</button></div><div id="csB"></div></div>');
      const p=$('camSet');$('bCamS').addEventListener('click',()=>{show(true);Snd.tick2()});
      for(const n of['pointerdown','wheel'])p.addEventListener(n,e=>e.stopPropagation(),{passive:true}); // scrolling the panel does not aim or zoom
      p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Snd.tick2();if(b.id==='csX')return show(false);const top=$('csB').scrollTop,f=get('find');
        if(b.id==='csN')delete SAVE.cam;else SAVE.cam={...SAVE.cam,[b.dataset.k]:+b.dataset.v};
        if(get('find')!==f)point();save();look();draw();$('csB').scrollTop=top;const q=b.id?$('csX'):p.querySelector(`[data-k=${b.dataset.k}][data-v="${b.dataset.v}"]`);if(q)q.focus({preventScroll:true})});
      // while it is open the keys belong to the panel, so Space presses a button instead of taking a photo
      addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();show(false)}},true)},
    key(k,e,m){if(m!=='cam'||k!=='s'||e.repeat)return false;show(true);$('csX').focus();return true},
    tick(){if(open&&G.mode!=='cam')show(false)}});
  return{get,look,point,get open(){return open},get speed(){return[.45,1,1.9][get('aim')]},get expo(){return[.62,1,1.6][get('light')]}}})();
