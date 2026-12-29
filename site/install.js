// Public site only: offline copy, updates, and asking the browser not to clear progress
(()=>{
  if(!('serviceWorker'in navigator))return;
  const had=!!navigator.serviceWorker.controller;let used=false,reg=null,at=0,fresh=false,going=false;
  for(const n of['pointerdown','keydown'])addEventListener(n,()=>{used=true;
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})},{once:true,capture:true});
  const onTitle=()=>{const d=window.dryline;return !d||d.G.mode==='title'};
  // a new version can be complete and still wait for the old one: ask it to take over, then start again
  const wake=()=>{const w=reg&&reg.waiting;if(w)w.postMessage('go');return !!w};
  const go=()=>{if(going)return;going=true;if(!wake())return location.reload();
    let done=false;const r=()=>{if(!done){done=true;location.reload()}};navigator.serviceWorker.addEventListener('controllerchange',r);setTimeout(r,16000);const b=document.getElementById('newV');if(b)b.textContent='Updating'};
  const stuck=()=>{if(had&&wake()){fresh=true;offer()}};
  // Phones wake an installed game from memory instead of starting it, so look for a new version each time it comes back too
  const look=()=>{if(reg&&!document.hidden&&Date.now()-at>30000){at=Date.now();reg.update().catch(()=>{});setTimeout(stuck,5000)}};
  // a new version shows at once if nobody has touched the menu yet. Otherwise a button on the title offers it,
  // and it also switches by itself when the game is put away or comes back on the title. Never during a chase.
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;if(!used)return go();fresh=true;offer()});
  function offer(){const t=document.getElementById('title');if(!t||document.getElementById('newV'))return;
    const b=document.createElement('button');b.id='newV';b.className='go';b.textContent='New version. Tap to update';
    b.style.cssText='position:absolute;z-index:9;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:max-content;max-width:92%;min-height:48px;font-size:16px;padding:8px 38px 4px;white-space:nowrap';
    b.onclick=go;t.append(b)}
  document.addEventListener('visibilitychange',()=>{if(fresh&&onTitle())return go();look()});
  addEventListener('pageshow',look);addEventListener('online',look);setInterval(look,600000);
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;at=Date.now();wake();
    r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')setTimeout(stuck,4000)})})}).catch(()=>{}));
  // the pause menu's small print shows which version this is
  caches.keys().then(k=>{const v=k.filter(x=>/^dryline-(?!fonts)/.test(x)).pop();if(v)window.dryVersion=v.slice(8,14)}).catch(()=>{});
})();
