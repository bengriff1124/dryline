// ===== Driving settings: how much the rig helps, and miles or kilometers =====
// Lives in the Beginner / Advanced panel (#driveChoice in 00_page.html). Each mode keeps its own choices in SAVE.help[mode].
const DriveHelp=(()=>{
  const S4=['Off','Light','Normal','Strong'],S2=['Off','On'];
  const ROWS=[['lane','Keep me in my lane',S4],['pull','Pull me back to the road',S4],['turn','Turn at crossings for me',S2],['brake','Brake for corners',S2]];
  Mods.html(`<style>
#fine{margin:16px 0 12px}#fine[hidden]{display:none}#fine h3{font-size:18px;margin:0}#fine p{font-size:14px;line-height:1.35;margin:3px 0 4px}
#fine .fr{padding:9px 0 0}#fine .fr>span{display:block;font-weight:700;font-size:16px;margin-bottom:5px}
#driveChoice .hseg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}
#driveChoice .hseg button{padding:0 2px;min-height:44px;font-size:15.5px;background:#2c404b;color:#fffdf5;border:2px solid transparent}
#driveChoice .hseg [aria-pressed=true]{background:#ffcd48;color:#14191b}
#driveChoice #fineX{background:none;color:#ffda6b;margin-top:10px}#driveChoice #fineX:disabled{opacity:.45}
@media (max-width:359px){#driveChoice .hseg button{font-size:13.5px}}
</style>`);
  const seg=(k,L,v)=>`<div class="hseg" role="group" aria-label="${k}">${L.map((t,i)=>`<button data-h="${k}" data-v="${i}" aria-pressed="${i===v}">${t}</button>`).join('')}</div>`;
  function draw(){const h=helpOf(),m=+advancedDrive();
    $('fine').innerHTML=`<h3>${m?'Advanced':'Beginner'}: how much help?</h3><p>Try Light for more freedom. Strong keeps you on the road.</p>${ROWS.map(([k,n,L])=>`<div class="fr"><span>${n}</span>${seg(k,L,h[k])}</div>`).join('')}<button id="fineX" ${(SAVE.help||{})[m]?'':'disabled'}>Back to normal help</button><div class="fr"><span>Speed and distance</span>${seg('units',['mph and miles','km/h and km'],+KM())}</div>`}
  const calm=()=>{P0.tn=P0.pref=null;P0.cap=P0.endCap=1e9;P0.hold=0};
  Mods.add({init(){
    $('driveCancel').insertAdjacentHTML('beforebegin','<div id="fine" hidden></div>');
    $('fine').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=+advancedDrive(),top=$('driveChoice').scrollTop;
      if(b.id==='fineX'){if(SAVE.help)delete SAVE.help[m];calm()}
      else if(b.dataset.h==='units'){SAVE.units=+b.dataset.v?'km':'mi'}
      else{(SAVE.help??={})[m]={...helpOf(),[b.dataset.h]:+b.dataset.v};calm()}
      save();Snd.tick2();draw();$('driveChoice').scrollTop=top})}});
  return{show(on){$('fine').hidden=!on;if(on)draw()}}})();
