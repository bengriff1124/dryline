// ===== How to play, and the list of versions. The words are in 48_howto.js =====
const Howto=(()=>{
  let from='title',tab=0,open=new Set([0]),was='title';
  const now=VERSIONS[0][0],played=()=>!!(SAVE.hype||SAVE.career),fresh=()=>played()&&SAVE.seenV!==now;
  const ic=s=>{const e=document.querySelector(s+' svg');return e?`<span class="hi">${e.outerHTML}</span>`:''};
  const row=(p,t,d,k='')=>`<div class="hr">${p}<div><b>${t}</b>${k}<p>${d}</p></div></div>`,key=k=>` <kbd>${k}</kbd>`;
  function draw(){const B=$('hBody');for(const b of $('hTabs').children)b.setAttribute('aria-selected',+b.dataset.t===tab);
    B.innerHTML=tab?VERSIONS.map(([v,d,n,L],i)=>`<article class="hv"><h3>${v}${i?'':'<em>This version</em>'}<small>${d}</small></h3><h4>${n}</h4><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('')
      :HOWTO({ic,row,key}).map(([n,h],i)=>`<details class="hs" data-i="${i}" ${open.has(i)?'open':''}><summary>${n}</summary><div class="hx">${h}</div></details>`).join('');
    B.scrollTop=0}
  const label=()=>{for(const id of['bHow','bHowP','hubHow']){const f=fresh();$(id).innerHTML=`How to play<small>${f?'New in version '+now:'Version '+now}</small>`;$(id).classList.toggle('new',f)}};
  function go(f){from=f;was=G.mode;tab=fresh()&&f!=='pause'?1:0;SAVE.seenV=now;save();label();draw();show('how');Snd.tick2()}
  const back=()=>{show(from);Snd.tick2()};
  Mods.html(`<style>
#how{overflow:clip;flex-direction:column;align-items:center;gap:10px;background:linear-gradient(#ffffff0a,#fff0 300px),var(--leather) 0 0/96px,#181c1e;z-index:5}#how.on{display:flex}#how>*{width:min(760px,100%);flex:none}
#how #hBody{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:2px 2px 16px}
.hs{background:#fbf8ee;color:var(--ink);border-radius:9px;margin-bottom:8px}.hs summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:50px;padding:6px 15px 3px;font-weight:900;font-size:18px;line-height:1.15}.hs summary::-webkit-details-marker{display:none}
.hs summary::after{content:"";flex:none;width:9px;height:9px;border:solid #006a4b;border-width:0 3px 3px 0;transform:translateY(-3px) rotate(45deg)}.hs[open] summary::after{transform:translateY(2px) rotate(225deg)}.hs summary:focus-visible{outline:3px solid #ffc61a;outline-offset:-3px;border-radius:9px}
.hx{padding:0 15px 12px;font-size:16.5px;line-height:1.4}.hx p{margin:0 0 9px}.hx ol{margin:0 0 9px;padding-left:24px}.hx li{padding:2px 0}.hx h4{margin:12px 0 5px;font-size:16px;font-weight:900;color:#006a4b}.hx dl{margin:0}.hx dt{font-weight:800}.hx dd{margin:0 0 8px;color:#39423f}
.hx kbd{position:static;display:inline-block;box-shadow:none;font:700 13px/1 Overpass,Arial,sans-serif;background:#e2ddcb;color:#39423f;border-radius:5px;padding:5px 7px 3px;margin:0 2px;white-space:nowrap}
@media (hover:none) and (pointer:coarse){.hx kbd{display:none}}
.hr{display:grid;grid-template-columns:54px 1fr;gap:12px;align-items:center;margin-bottom:11px}.hr p{margin:1px 0 0}.hi,.hl,.hf{display:grid;place-items:center;width:54px;height:54px;border-radius:9px;background:#24302f;color:#fff;overflow:hidden}.hi svg{width:32px;height:32px}.hl{font-weight:900;font-size:17px;padding-top:3px;white-space:nowrap}.hl.big{font-size:32px;padding:0}.hf img,.hf svg{width:54px;height:54px;object-fit:cover;display:block}
.hv{background:#fbf8ee;color:var(--ink);border-radius:9px;padding:12px 15px 9px;margin-bottom:9px}.hv h3{margin:0;font-size:24px;line-height:1.1;font-weight:900;display:flex;align-items:center;gap:10px}.hv h3 small{margin-left:auto;font-size:14.5px;font-weight:600;color:#4c5654}.hv em{font:800 13px/1 Overpass,Arial,sans-serif;background:#ffc61a;border-radius:5px;padding:6px 8px 3px}.hv h4{margin:2px 0 4px;font-size:17px;font-weight:800;color:#006a4b}.hv ul{margin:0;padding-left:20px;font-size:16px;line-height:1.38}.hv li{padding:2px 0}
#bHow,#bHowP,#hubHow{flex-direction:column;gap:0;line-height:1.1}#bHow small,#bHowP small,#hubHow small{font-size:13px;font-weight:600;line-height:1.15}#title footer #bHow small{grid-column:auto;text-shadow:none;margin:0;padding:0;width:auto;max-width:none;text-align:center;align-self:center}
#bHow.new small,#bHowP.new small,#hubHow.new small{color:#b3241a;font-weight:800}
#title footer #bHow{grid-column:1;width:100%;min-height:52px;padding:7px 6px 4px;font-size:17px}#title footer #bWho{grid-column:2}#title footer #bWho.in{font-size:15px}#title footer #bWho.in::after{display:none}#title footer #bWho b{font-size:18px;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis}
@media (orientation:landscape){#title footer #bHow{grid-column:2;grid-row:3}#title footer #bWho{grid-column:3;grid-row:3}}
@media (orientation:landscape) and (max-height:520px){#title footer #bHow{padding:4px 6px 3px;font-size:16px}#title footer #bHow small{font-size:12px}#how{gap:6px;padding-top:calc(10px + var(--st));padding-bottom:0}#how .bar2 .alt{min-height:44px}#how .bar2 h2{font-size:23px}}
@media (orientation:portrait){#hub #hubGuide,#hub #hubHow{grid-column:auto}}
@media (max-width:359px){#title footer #bHow,#title footer #bWho{font-size:15.5px}#title footer .fam::after{font-size:12px;white-space:nowrap}}
</style><section id="how" class="scr"><div class="bar2"><h2>How to play</h2><button class="alt" id="hBack">Back</button></div><div class="gtabs" id="hTabs" role="tablist"><button role="tab" data-t="0">The game</button><button role="tab" data-t="1">Versions</button></div><div id="hBody"></div></section>`);
  Mods.add({
    init(){$('bGuide').insertAdjacentHTML('afterend','<button class="alt" id="bHow"></button>');$('bGuideP').insertAdjacentHTML('afterend','<button class="alt" id="bHowP"></button>');$('hubGuide').insertAdjacentHTML('afterend','<button class="alt" id="hubHow"></button>');
      label();for(const[id,f]of[['bHow','title'],['bHowP','pause'],['hubHow','hub']])tap(id,()=>go(f));tap('hBack',back);
      $('hTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=+b.dataset.t;draw();Snd.tick2()}});
      $('hBody').addEventListener('toggle',e=>{const i=+e.target.dataset.i;e.target.open?open.add(i):open.delete(i)},true)},
    hub:label,key(k){if(!$('how').classList.contains('on'))return false;if(k==='Escape'){back();return true}return k==='p'}});
  return{go,back,label,now}})();
