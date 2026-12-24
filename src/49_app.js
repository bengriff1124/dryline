
// ===== App feel: full screen where the browser allows it =====
const App=(()=>{
  const el=document.documentElement,can=()=>!!(document.fullscreenEnabled&&el.requestFullscreen),app=()=>navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,on=()=>!!document.fullscreenElement;let no=false;
  const go=async()=>{if(on())return;try{await el.requestFullscreen({navigationUI:'hide'})}catch(e){no=true}label()};
  const label=()=>{const b=$('bFs');if(!b)return;b.hidden=!can()||no;b.textContent='Full screen: '+(on()?'on':'off');$('fsTip').hidden=!b.hidden||app();$('diag').textContent=Boot.info()};
  Mods.add({init(){if(!Touch.coarse)return;const q=$('bQuit');q.insertAdjacentHTML('beforebegin','<button class="alt" id="bFs"></button>');q.parentNode.insertAdjacentHTML('afterend',`<p class="tipP" id="fsTip">${/iPhone|iPod/.test(navigator.userAgent)?'For the whole screen, open Dryline’s link in Safari, tap Share, then Add to Home Screen.':'For the whole screen, open Dryline’s link in Chrome.'}</p><p class="tipP" id="diag"></p>`);
      tap('bFs',async()=>{if(on()){SAVE.fs=0;save();await document.exitFullscreen();label()}else{SAVE.fs=1;save();go()}});document.addEventListener('fullscreenchange',label);$('bPause').addEventListener('click',()=>setTimeout(label,0));label();
      // starting to play, and going on after a pause, goes full screen, unless it was switched off in the pause menu
      for(const id of['bStart','bCareer','bPick','bAgain','bRes'])$(id).addEventListener('click',()=>{if(SAVE.fs!==0&&can()&&!no)go()})}});
  Mods.html(`<style>
.boot #title footer>:not(#bStart):not(small){display:none!important}.boot #bStart{pointer-events:none;grid-column:1/-1!important}
#noPic{position:fixed;inset:0;z-index:99;display:grid;place-content:center;justify-items:center;gap:14px;background:#12181cf2;color:#f2efe6;padding:24px;text-align:center;font-size:19px;font-weight:700}#noPic small{font-size:13px;font-weight:400;max-width:46ch;overflow-wrap:anywhere;user-select:text}
.tipP{font-size:14px;margin:0;color:#d5d8cf;text-align:center;max-width:46ch}#diag{font-size:12px;opacity:.75;overflow-wrap:anywhere}
</style>`);
  return{go}})();
