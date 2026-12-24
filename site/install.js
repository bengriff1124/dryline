// Public site only: offline copy, updates, and asking the browser not to clear progress
(()=>{
  if(!('serviceWorker'in navigator))return;
  const had=!!navigator.serviceWorker.controller;let used=false;
  for(const n of['pointerdown','keydown'])addEventListener(n,()=>{used=true;
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})},{once:true,capture:true});
  // a new version shows at once if nobody has touched the menu yet, otherwise at the next start
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!used)location.reload()});
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
})();
