
// ===== The calmer screen =====
// Rules worked out in the mobile review (December 24). They come after every feature's own styles, because they decide
// how those features share the screen: one message slot, the place chip inside the hype panel, small Gear button.
Mods.add({init(){Mods.html(`<style>
/* ---- calmer HUD ---- */
#side .ol{display:none}
/* place chip lives inside the hype panel; the whole panel is its button */
#pk,#pk.on{grid-area:s;position:relative;left:auto;top:auto;align-self:start;justify-self:start;margin:6px 0 0 13px;min-height:0;max-width:none;padding:0;gap:0;background:none;box-shadow:none;z-index:1}
#pk span{display:none}#pk em{min-width:36px;height:27px;font-size:15px;padding:3px 5px 0}
#pk::after{content:"";position:absolute;inset:-6px -190px -24px -8px}
#hud:has(#pk.on) #side{padding-left:51px}
#hud:has(#pk.on) #goal{margin-left:-40px}
#pk.open em{box-shadow:inset 0 0 0 2px var(--ink),0 0 0 2px #ffc20e,0 0 10px #ffb300}
#hud.asking #pk.on{display:grid}
/* one message slot. Dot's standing wish is a quiet strip; talk, radio and questions use the full plate */
#dot:not(.talk):not(.warn):not(.radio){min-height:34px;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;font-size:14px;padding:3px 12px 3px 3px;background:linear-gradient(#22282be8,#0f1315ee);color:#f6f3e8;box-shadow:0 0 0 1px #000a,0 4px 9px #0005}
#dot:not(.talk):not(.warn):not(.radio) .face{width:28px;height:28px;border-radius:6px;box-shadow:none}
#dot:not(.talk):not(.warn):not(.radio) p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-top:2px}
#dot:not(.talk):not(.warn):not(.radio)>b{font-size:15px;color:#ffc20e;padding-top:2px}
#hud:is(.asking,:has(#crewPic.on)) #dot:not(.warn){display:none}
#crewBox{grid-area:d}
#hud:is(.asking,:has(#crewPic.on)):has(#dot.warn) #crewBox{display:none}
#crewAsk{padding:7px 8px 8px;position:relative}#crewAsk.on{gap:7px}
#crewAsk>i{position:absolute;left:10px;right:10px;bottom:2px;height:3px}
#crewPic,#crewPic.none{width:100%;transform:none;display:none;padding:5px;order:-1;font-size:15px}
#crewPic.on{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;animation:dotA .25s}
#crewPic canvas{width:83px;height:52px;margin:0!important}
#crewBox:has(#crewPic.on) #caQ{display:none}
.left{position:relative}
.gauge{gap:8px}#rig{width:42px}
#hud:has(#fTray.on) #pkL{display:none}
#gToast{white-space:normal;text-align:center;width:max-content}
body:has(#hud:is(.asking,:has(#crewPic.on),:has(#dot.talk),:has(#dot.radio),:has(#dot.warn))) #gToast,body:has(#rec.on) #gToast,body:has(#fTray.on) #gToast{display:none}
@media (orientation:portrait){#gToast{top:calc(196px + var(--st))}#hud:has(#pk.on) #pop,#pop{top:calc(212px + var(--st))}#hud.asking:has(#pk.on) #pop,#hud:has(#crewPic.on) #pop{top:calc(290px + var(--st))}}
@media (max-width:359px){#pk,#pk.on{margin:4px 0 0 10px}#pk em{min-width:32px;height:24px;font-size:14px}#hud:has(#pk.on) #side{padding-left:43px}#hud:has(#pk.on) #goal{margin-left:-33px}#hypL{display:none}#crewPic canvas{width:70px;height:44px}#crewPic{font-size:14px}}
@media (orientation:landscape){
#pk,#pk.on{margin:1px 0 0 7px}
.head{grid-template-areas:"r n . s p" "r n . d d"}
#crewBox{grid-area:d;position:static;width:293px;margin:0;justify-self:end;align-self:start}
#caQ{grid-template-columns:34px 1fr;font-size:14.5px}#caQ .face{width:34px;height:34px}#caB .alt{min-height:44px;font-size:14px;padding:6px 5px 3px}
#gToast{top:auto;bottom:calc(12px + var(--sb));left:50%}
#hud.asking #pop{top:calc(18px + var(--st))}
#fTray{left:calc(176px*var(--k) + 14px)}}
@media (orientation:landscape) and (max-width:760px){
#pop{left:250px;right:250px}
#pk::after{right:-120px}
#hud.asking #nav,#hud.asking #side,#hud.asking #pk.on{visibility:hidden}
#crewBox{width:233px}
#hud.asking #crewBox{grid-area:1/2/3/5;width:auto;justify-self:stretch;margin:-5px 0 0 6px}
#hud.asking:not(:has(#crewPic.on)) #crewAsk{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);align-items:center}#hud.asking #caQ{grid-template-columns:34px 1fr}#hud.asking #caQ .face{display:block}#caB{grid-template-columns:repeat(var(--n,2),minmax(0,1fr))}
#fTray{left:calc(176px*var(--k) + 10px);grid-template-columns:repeat(4,60px);gap:5px;padding:6px}.fi{height:56px;font-size:13px}}
@media (orientation:portrait) and (max-width:399px){.gauge{gap:6px}#rig{width:36px}}
#crewBox:has(#crewPic.on){gap:4px}
/* ---- hub ---- */
#hub .acts{position:static;background:none;padding:0;order:3}#hub>.bar2{order:0}#hubTop{order:1}
#hub>*{order:5}#hub>.bar2{order:0}#hubTop{order:1}#hubSay{order:2}#hub .acts{order:3}#hubMates{order:4}
@media (orientation:landscape) and (max-height:520px){#hub.on{display:grid;grid-template-columns:minmax(0,300px) minmax(0,460px);justify-content:center;align-content:start;gap:12px 22px}#hub>*{width:auto;grid-column:2}#hub>.bar2,#hubTop{grid-column:1}#hub>.bar2{grid-row:1}#hubTop{grid-row:2}#hub .acts{grid-column:1;grid-row:3/9;grid-template-columns:1fr 1fr;align-self:start;position:static;width:auto}#hubGuide{grid-column:1/3}#hub .acts .go{grid-column:1/3}#hub .acts .go::before,#hub .acts .go::after{display:block}}
/* ---- other screens ---- */
@media (orientation:landscape){.art #title .gantry{left:0;right:auto;width:min(42vw,50vh*1.923);background-image:var(--gantry)}}
#fr:has(#fTrig.on) #hint{top:44px}
#radar.send #rSeg{display:none}

@media (orientation:landscape) and (max-height:520px){#end.on #reel{grid-row:1/5!important}#end.on #reel figure{flex-basis:min(250px,80%)}#end.on #endSafe{grid-row:5/7}#radar.send .rcol{gap:9px}#radar.send #sTo button{min-height:44px}}
@media (orientation:portrait) and (max-height:640px){#radar.send{justify-content:flex-start;overflow-y:auto}#sWho{gap:4px;width:100%}#sWho button{flex:1 1 0;width:auto}#sWho .face{width:48px;height:48px}}

@media (orientation:portrait) and (min-width:360px) and (max-width:399px){:root{--k:.8}}
@media (orientation:landscape) and (max-width:700px){#end.on #reel figure{flex-basis:min(190px,80%)}#end.on #reel{padding-top:0;padding-bottom:8px}#end.on #endSafe{width:calc(100% - 24px)}}
#chaseLog{flex:none;box-sizing:border-box;min-width:0;width:min(460px,calc(100% - 36px));background:#0c0f10e0;border-radius:12px;padding:0 15px;font-size:15px}
@media (orientation:landscape){#chaseLog{grid-column:2;grid-row:8;width:100%}}
/* with a team list on the end screen, the button to go on comes before the rivals, so that it stays in sight */
@media (orientation:portrait){#end.tm .row{order:1}#end.tm>:is(#pkEnd,#reel,.alt,#endSafe,#chaseLog){order:2}}
@media (orientation:landscape) and (max-height:380px){#end.tm .row{grid-row:4!important}#end.tm #pkEnd{grid-row:5}}
@media (orientation:portrait) and (max-height:640px){#end .row{order:1}#endSay{order:0}#end h2,#end .tot,#endSay{order:0}#pkEnd,#reel,#end>.alt,#endSafe,#chaseLog{order:2}}

@media (orientation:landscape) and (max-height:520px){#crewCard .who p,#crewCard .perk{display:none}#crew{gap:9px}#crew .alt{min-height:46px}#days .day{min-height:0;padding-top:8px;padding-bottom:6px;font-size:15px;line-height:1.15}}
@media (orientation:portrait){#hubGuide{grid-column:1/-1}}
@media (orientation:landscape) and (max-width:760px){#crew h2{font-size:19px}#crew .top{gap:10px}}
@media (orientation:landscape) and (max-height:520px){#end #bCrew,#end #bQuiz{width:49%;min-width:0;padding-left:6px;padding-right:6px;font-size:14px;line-height:1.1}#end #bCrew{justify-self:start}#end #bQuiz{justify-self:end}#end #bCrew[hidden]+#bQuiz{width:auto}}
@media (hover:none) and (pointer:coarse){#pause .keys:not(#mapCred){display:none}}
/* the crew face and the gear button fill the two corners beside the shifter's Drive arm; the gauges stand above (upright) or beside it (sideways) */
#wheel :is(#bGear,#bMate){position:absolute!important;top:0;bottom:auto;width:min(44px,calc(88px*var(--k) - 21px));height:42px;min-height:0;padding:0;justify-content:center;z-index:2}#bGear span{display:none}
#wheel #bGear{right:0;left:auto}#wheel #bMate{left:0;right:auto}
@media (orientation:portrait) and (max-width:359px){#fTray{bottom:calc(100% + 8px)}}
@media (orientation:landscape){.left{grid-auto-flow:column;align-items:end;gap:10px}.gauge{order:1}.lefty .gauge{order:-1}#hud:has(#fTray.on) .gauge{visibility:hidden}.lefty #fTray{left:auto;right:calc(176px*var(--k) + 14px)}}
/* Scrolling: on menu screens a swipe may start anywhere, on a button or a sideways strip too. Only the driving, camera and drone controls keep the finger to themselves. */
.scr button,.scr a,.scr label,.scr img,.scr canvas,.scr svg{touch-action:manipulation}
.scr,.scr #tray,.scr #gRows,.scr #gBody,.scr .list{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.scr:not(#garage){touch-action:pan-y;overflow-y:auto}
#gTabs,.gr div,#reel,.gtabs{touch-action:pan-x pan-y!important}
#gTabs button,.gr button,.gr label,#reel *,.gtabs button{touch-action:pan-x pan-y}
/* a phone on its side with the browser's own bar still showing: as little as 300 px of height */
@media (orientation:landscape) and (max-height:400px){#crew{gap:8px;padding-top:calc(10px + var(--st));padding-bottom:calc(10px + var(--sb))}#crewCard{padding:9px 14px}#crewCard .who{gap:12px;align-items:center}#crewCard .who>:first-child{width:62px!important;height:62px!important}#crewCard .who>:first-child>*{width:100%!important;height:100%!important}#days .day{min-height:50px!important;align-items:center}#days .day>span>span{display:none}#crewCard .who h3{font-size:21px}#crewCard .stats{gap:2px 10px;font-size:14px;line-height:1.2}
#crew #bRig{position:absolute;left:calc(18px + var(--sl));bottom:calc(12px + var(--sb));width:auto}#title footer{gap:7px 10px}#title footer .go,#title footer .alt{min-height:44px!important;padding-top:6px;padding-bottom:3px}#title #bCareer:not([hidden]){min-height:50px;margin-bottom:0}}
#phH{white-space:nowrap}@media (max-width:760px){#phH{font-size:clamp(15px,min(4.9vw,20px),20px)!important}#phS svg{width:17px;height:17px}}
@media (orientation:landscape) and (max-width:760px){#days .day>span>span{display:none}#days .day{min-height:52px;align-items:center}}
#air:has(.lesson) .say{display:none}
#shTabs{display:flex;gap:6px}#shTabs button{flex:1 1 auto;font:inherit;font-weight:800;font-size:clamp(14px,4vw,17px);min-height:46px;border:0;border-radius:9px;background:#0c0f10;color:#d9dcd4;box-shadow:inset 0 0 0 1px #ffffff2e;padding:4px 6px 1px}#shTabs [aria-selected=true]{background:var(--yel);color:var(--ink)}
#shop:not([data-tab=field])>.tF,#shop:not([data-tab=crew])>.tC,#shop:is([data-tab=field],[data-tab=crew])>.tR,#shop:not([data-tab=rig])>#rigNow,#shop[data-tab=rig] .item:is(.g-sky,.g-show),#shop[data-tab=sky] .item:is(.g-rig,.g-show),#shop[data-tab=show] .item:is(.g-rig,.g-sky){display:none!important}
#gear .item>b{width:92px;max-width:none}#gear .item>b small{font-weight:700;font-size:13.5px;line-height:1.2}#gear .item small>b{font-size:14.5px;max-width:none;text-align:left}#gear .item .why{margin-top:5px;font-size:14px;opacity:.86}
.rnow{background:#0c0f10d9;border-radius:12px;padding:13px 16px 12px}.rnow>div{display:grid;grid-template-columns:96px 1fr 78px;gap:10px;align-items:center;font-size:15px;padding:3px 0}.rnow b{text-align:right;font-variant-numeric:tabular-nums}.rnow i{position:relative;height:10px;border-radius:5px;background:#ffffff1f;overflow:hidden}.rnow :is(u,s){position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:var(--yel);transition:width .3s}.rnow s{background:#f2efe6}
.rnow .rigs{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important;padding:0 0 9px!important}.rnow .rigs button{min-height:50px;border-radius:9px;background:#2c3335;box-shadow:inset 0 0 0 1px #ffffff2e;font-weight:800;font-size:clamp(13px,3.7vw,16px);line-height:1.1;padding:5px 2px 2px;overflow-wrap:anywhere}.rnow .rigs small{display:block;font-size:12.5px;font-weight:700;margin-top:2px;opacity:.8}.rnow .rigs [aria-pressed=true]{background:#fffdf5;color:var(--ink)}.rnow p{font-size:14.5px;line-height:1.3;margin:8px 0 0}#crewCard .rnow{padding:9px 12px;margin:0}#crewCard .rnow h3{font-size:15px;margin:0 0 4px}#crewCard .rnow>div{font-size:14px;padding:1px 0}
@media (max-width:359px){.rnow .rigs{gap:4px!important}.rnow .rigs button{font-size:12px;padding:5px 0 2px;letter-spacing:-.2px}.rnow .rigs small{font-size:11.5px}#rigNow{padding:12px 9px}}@media (orientation:portrait) and (max-height:700px){#crewCard .rnow:not([hidden])~.perk{display:none}#crewCard:has(.rnow:not([hidden])) .who p{display:none}#crewCard:has(.rnow:not([hidden])) .who .face{width:74px;height:74px}}
@media (max-width:359px){#shop .bar2 h2{font-size:22px;white-space:nowrap}#gear .item{padding-left:13px;padding-right:12px;gap:8px}#gear .item>b{width:74px;font-size:16px}}
#shop .bar2{position:sticky;top:calc(0px - var(--st));z-index:3;background:#181c1e;padding:6px 0}
/* ---- every phone, both ways up (tools/phone_test.py) ---- */
/* a screen taller than the phone starts at its top and scrolls, instead of losing its top edge */
.sheet{justify-content:safe center}#mates,#meet,#quiz{justify-content:safe center}
@media (orientation:landscape){#pause{align-content:safe center}#radar{align-items:safe center}#pause .tipP{flex-basis:100%;max-width:none}
/* notch, rounded corners and home bar */
.cbar{padding:calc(18px + var(--st)) calc(18px + var(--sr)) calc(14px + var(--sb)) 18px}
#end.on{padding-left:var(--sl);padding-right:calc(18px + var(--sr))}}
#air{padding:calc(16px + var(--st)) calc(16px + var(--sr)) calc(16px + var(--sb)) calc(16px + var(--sl))}
@media (orientation:landscape) and (max-height:520px){.pol{width:min(760px,100%,196vh)}.lot{padding:6px 18px 4px 8px}.lot em{width:38px;height:38px;font-size:29px;padding-top:4px}#pause h2{font-size:25px;padding-top:4px}}
@media (orientation:landscape) and (min-height:521px) and (max-height:800px) and (hover:none) and (pointer:coarse){#pause .menu{grid-template-columns:1fr 1fr;width:min(640px,100%)}#pause .menu .go{grid-column:1/-1}}
@media (orientation:landscape) and (max-height:400px) and (min-width:640px){#pause .menu{grid-template-columns:repeat(3,1fr);width:min(660px,100%);gap:10px}#pause .menu .go{grid-column:1/-1}}
/* a phone on its side inside a browser tab: smaller controls leave Dot's words free */
@media (orientation:landscape) and (max-height:370px){:root{--k:.76}.art #title .gantry{width:min(38vw,36vh*1.923)}#title #rank{font-size:14.5px;line-height:1.2}
.rcol{gap:9px}#cells{gap:8px}#cells button{min-height:46px;padding-top:4px;padding-bottom:3px}#radar .go,#radar .rcol>div>.alt{min-height:48px}}
@media (orientation:landscape) and (max-width:660px){#fTray{grid-template-columns:repeat(3,54px)}#shut{width:88px;height:88px}#garage .top{gap:8px}#garage .top h2{font-size:17px}#garage .top .go{padding-left:26px;padding-right:26px;font-size:18px}#garage .top .arr{width:46px}#radar .go{font-size:18px;padding-left:28px;padding-right:28px}}
@media (orientation:portrait) and (max-width:359px){#fTray{bottom:calc(100% + 60px)}.top h2{font-size:21px;white-space:nowrap}#lcd{font-size:12px;gap:6px}#ev{width:46px}#end .tot{font-size:40px;gap:12px}.day .stars svg{height:16px}}
@media (orientation:landscape) and (min-height:521px){#end.on #bQuiz{grid-row:7}#end.on #reel{grid-row:1/6!important}#end.on #endSafe{grid-row:6/8}}
/* ---- tablets: controls at the thumbs, not in the corners (reach() in 50_play.js sets .tab and --lift) ---- */
.tab{--k:1.15}
.tab .head{right:calc(18px + var(--sr));top:calc(max(20px,8px + var(--st)) + 5px)}.tab .top{top:max(28px,calc(12px + var(--st)))}.tab .fTop,.tab #fPause{top:max(20px,calc(8px + var(--st)))}
.tab .foot{left:calc(30px + var(--sl));right:calc(30px + var(--sr));bottom:calc(max(20px,var(--sb)) + var(--lift))}
.tab #recX{right:calc(34px + var(--sr));bottom:calc(max(20px,var(--sb)) + var(--lift) + 122px*var(--k))}
.tab .fst{bottom:calc(max(20px,var(--sb)) + var(--lift))}.tab .fbs{bottom:calc(max(20px,var(--sb)) + var(--lift) + 140px*var(--k) + 12px)}
.tab #st_l,.tab .fbs.l{left:calc(30px + var(--sl))}.tab #st_r,.tab .fbs.r{right:calc(30px + var(--sr))}
@media (orientation:landscape){#fSay{max-width:min(300px,calc(54vw - 96px - var(--sl) - var(--sr)))}.tab #fSay{max-width:min(420px,calc(100vw - 604px));top:max(22px,calc(8px + var(--st)))}.tab .cbar{padding-bottom:calc(26px + var(--sb) + var(--lift))}}
@media (orientation:portrait){.tab .cbar{padding-left:30px;padding-right:30px}.tab .cbar>*{width:100%}.tab .cbtn{grid-template-columns:auto 1fr auto}.tab .cbtn #aim{order:1;justify-self:center;max-width:none}.tab .cbtn #shut{order:2}}
</style>`);
  $('shop').querySelector('.bar2').insertAdjacentHTML('afterend','<div id="shTabs" role="tablist"><button role="tab" data-t="rig">Rig</button><button role="tab" data-t="sky">Weather</button><button role="tab" data-t="show">Show</button><button role="tab" data-t="field">Field</button><button role="tab" data-t="crew">Crew</button></div>');
  $('gear').insertAdjacentHTML('beforebegin','<div id="rigNow" class="rnow"></div>');$('gear').classList.add('tR');$('team').parentNode.classList.add('tC');
  $('rigNow').addEventListener('click',e=>{const b=e.target.closest('[data-rig]');if(b)Parts.pick(+b.dataset.rig)});$('shTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){shopTab(b.dataset.t);$('shop').scrollTop=0;Snd.tick2()}});
  $('hubShop').addEventListener('click',()=>shopTab($('hubShop').textContent.includes('field')?'field':'rig'),true);shopTab('rig')},
  shop(){const f=$('fieldShop');if(f)f.classList.add('tF')}});
function shopTab(t){$('shop').dataset.tab=t;for(const b of $('shTabs').children)b.setAttribute('aria-selected',b.dataset.t===t)}
