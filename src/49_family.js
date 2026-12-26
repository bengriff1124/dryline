
// ===== Family: players who log in, progress that follows them, and a shared scoreboard =====
// A player is a first name, with no password. Everything works on one device alone. When the page has a shared database
// (claude.use('db')) and this viewer may write, players/<id> holds names and best scores and saves/<id> a copy of progress.
// On the public site devices share through Supabase instead, once they hold the family code (docs/CLOUD.md).
const Family=(()=>{
  const DEV=['gfx','q','buzz','lefty','snd','mus'],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const clean=s=>String(s||'').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12),okId=i=>/^[a-z0-9]{4,20}$/.test(i),n0=v=>Math.max(0,Math.min(500000,Math.round(+v)||0));
  const P=PLAYERS,cur=()=>P.list[P.cur],keep=()=>{try{localStorage.setItem('dryline.players',JSON.stringify(P))}catch(e){}};
  let db=null,state='wait',tab=0,back='title',isDirty=false,busy=false,seen={};
  const total=p=>p.best.reduce((a,b)=>a+b,0),val=(p,t)=>t===0?total(p):t===5?p.star||0:p.best[t-1]||0;
  const rows=t=>Object.entries(P.list).filter(([,p])=>val(p,t)>0).sort((a,b)=>val(b[1],t)-val(a[1],t));
  const mix=(id,o)=>{const p=P.list[id]??={n:clean(o.n)||'Player',best:[0,0,0,0],star:0};let up=false;[0,1,2,3].forEach(i=>{const v=n0(o.best&&o.best[i]);if(v>p.best[i]){p.best[i]=v;up=true}});if(n0(o.star)>(p.star||0)){p.star=n0(o.star);up=true}return up};
  // text from a shared copy never reaches the page as markup
  function checkTree(value,depth=0){
    if(depth>32)throw Error('Save too deeply nested');
    if(typeof value==='number'&&!Number.isFinite(value))throw Error('Invalid number');
    if(value&&typeof value==='object')for(const [key,child] of Object.entries(value)){
      if(['__proto__','prototype','constructor'].includes(key)||/[<>"`]/.test(key))throw Error('Invalid field');
      checkTree(child,depth+1);
    }
    return value;
  }
  const wash=v=>typeof v==='string'?v.replace(/[<>"`]/g,''):Array.isArray(v)?v.map(wash):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>k!=='__proto__').map(([k,x])=>[wash(k),wash(x)])):v;
  const load=o=>{const d={};for(const k of DEV)if(SAVE[k]!==undefined)d[k]=SAVE[k];SAVE={hype:0,best:{},crew:0,snd:true,mus:true,...o,...d};G.crew=Math.min(CREW.length-1,Math.max(0,SAVE.crew|0));Career.on=false};
  const local=id=>{try{return JSON.parse(localStorage.getItem('dryline.v1.'+id)||'null')}catch(e){return null}};
  async function login(id){
    if(P.cur&&P.cur!==id){save();push()}
    let o=local(id);const first=!o&&!Object.keys(P.list).some(k=>local(k));$('whoS').textContent='Getting your progress';
    if(fam&&P.list[id]){await Promise.race([sync(id),new Promise(r=>setTimeout(r,6000))]);if(!P.list[id])return board();o=local(id)}
    if(db){try{const s=await Promise.race([db.doc('saves/'+id).get(),new Promise(r=>setTimeout(r,6000))]);if(s&&s.exists){const d=s.data(),r=wash(JSON.parse(d.j));if(r&&typeof r==='object'&&(!o||(+r.hype||0)>(+o.hype||0)))o=r}}catch(e){}}
    if(P.cur!==id){sure='';Mods.run('playerChanged')}
    P.cur=id;keep();load(o||(first?SAVE:{}));save();push();$('whoS').textContent='';Snd.win(3);if(back==='end'){post();goBoard('title')}else home()}
  const home=()=>{poster(1);title();chip()};
  function logout(){sure='';Mods.run('playerChanged');save();push();P.cur='';keep();let o=null;try{o=JSON.parse(localStorage.getItem('dryline.v1')||'null')}catch(e){}load(o||{});home()}
  function add(name){name=clean(name);if(!name){$('whoN').focus();return}const f=Object.entries(P.list).find(([,p])=>p.n.toLowerCase()===name.toLowerCase());if(f)return login(f[0]);
    const id='p'+Math.random().toString(36).slice(2,11);P.list[id]={n:name,best:[0,0,0,0],star:0};login(id)}
  // the show that just ended
  let last=null;function post(){if(!last||!P.cur)return;const b=[0,0,0,0];b[last.d]=last.h;mix(P.cur,{best:b,star:SAVE.career?power():0});last=null;keep();isDirty=true;push()}
  // one write at a time; the higher score always stays
  async function push(){if(fam){if(isDirty&&P.cur){isDirty=false;sync(P.cur)}return}if(!db||state==='read'||busy||!P.cur||!isDirty)return;busy=true;isDirty=false;const id=P.cur,p=cur(),j=JSON.stringify(SAVE);
    try{const r=db.doc('players/'+id),s=await r.get();if(s.exists)mix(id,s.data());await r.set({n:p.n,best:p.best,star:p.star||0,t:Date.now()});if(j.length<200000)await db.doc('saves/'+id).set({j,t:Date.now()});state='live'}
    catch(e){isDirty=true;if(e&&e.code==='invalid_argument')state='read'}
    busy=false;keep();if(G.mode==='fam')board()}
  // ----- the family on the public site -----
  // Each career has a revision number on the server. A device sends its copy with the number it started from; if another
  // device was first, the server keeps what it has and sends it back, and the career with more hype wins.
  let net=null,fam='',line=Promise.resolve();
  const metaKey=id=>'dryline.sync.'+id,meta=id=>{try{return JSON.parse(localStorage.getItem(metaKey(id)))||{rev:0,h:''}}catch(e){return{rev:0,h:''}}},setMeta=(id,m)=>{try{localStorage.setItem(metaKey(id),JSON.stringify(m))}catch(e){}};
  const slim=o=>JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k])=>!DEV.includes(k)))),mark=j=>j.length+'.'+sum(j),MENU=['title','fam'];
  async function rpc(fn,b){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(net.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:net.key,'Content-Type':'application/json'},body:JSON.stringify(b),signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
  const sync=id=>line=line.then(()=>syncOne(id)).catch(()=>{state='off';isDirty=true}).then(paint);
  async function syncOne(id){
    for(let n=0;n<3;n++){const p=P.list[id],code=fam;if(!p||!code)return;const o=id===P.cur?SAVE:local(id),j=o?slim(o):'',m=meta(id),h=j&&mark(j),mine=!!j&&h!==m.h&&j.length<190000;
      const r=await rpc('dryline_family_put',{p_code:code,p_id:id,p_name:p.n,p_best:p.best,p_star:p.star||0,p_save:mine?j:null,p_rev:m.rev});if(code!==fam)return;
      if(!r){leave();return}state='live';seen[id]=1;mix(id,r);keep();
      if(r.save==null){setMeta(id,{rev:r.rev,h:mine?h:m.h});return}
      let q=null;try{q=wash(checkTree(JSON.parse(r.save)));if(!checkedBackup({n:'',best:[],s:q}))q=null}catch(e){q=null}
      if(q&&(!mine||(+q.hype||0)>=(+o.hype||0))){
        if(id===P.cur){if(!MENU.includes(G.mode))return;load(q);save();setMeta(id,{rev:r.rev,h:mark(slim(SAVE))});if(G.mode==='title')home()} // never swap a career in the middle of a chase
        else{try{localStorage.setItem('dryline.v1.'+id,JSON.stringify(q))}catch(e){return}setMeta(id,{rev:r.rev,h:mark(slim(q))})}
        return}
      setMeta(id,{rev:r.rev,h:''})}} // ours is further along: send it again on top of the newest
  // the same nickname is the same person: a player made here before joining moves over to the family's one
  function take(L){for(const r of Array.isArray(L)?L:[]){const id=r&&r.id,n=clean(r&&r.n);if(!okId(id)||!n)continue;
      for(const[a,p]of Object.entries(P.list))if(a!==id&&!seen[a]&&p.n.toLowerCase()===n.toLowerCase()){if(a===P.cur)save();const A=local(a),B=local(id);if(A&&(!B||(+A.hype||0)>(+B.hype||0)))try{localStorage.setItem('dryline.v1.'+id,JSON.stringify(A))}catch(e){continue}mix(id,{n,best:p.best,star:p.star});delete P.list[a];localStorage.removeItem('dryline.v1.'+a);localStorage.removeItem(metaKey(a));if(P.cur===a)P.cur=id}
      seen[id]=1;mix(id,{...r,n})}keep()}
  async function pulse(all){if(!fam)return;const c=fam;try{const L=await rpc('dryline_family_board',{p_code:c});if(c!==fam)return;if(!L)return leave();take(L);state='live'}catch(e){state='off';paint();return}
    if(P.cur)sync(P.cur);if(all)for(const id in P.list)if(id!==P.cur&&(local(id)||total(P.list[id])))sync(id);paint()}
  function leave(){fam='';state='off';seen={};try{localStorage.removeItem('dryline.family')}catch(e){}for(const id in P.list)localStorage.removeItem(metaKey(id));paint()}
  const tidy=c=>String(c||'').replace(/^.*#family=/,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  async function join(t){const c=tidy(t);if(c.length!==12)return 'A family code has 12 letters and numbers. Check it and try again.';
    let L;try{L=await rpc('dryline_family_board',{p_code:c})}catch(e){return e.message==='404'?'The family board is not switched on yet.':'No connection. Try again in a moment.'}
    if(!L)return 'No family has that code. Check it and try again.';
    if(fam!==c){if(fam)leave();fam=c;try{localStorage.setItem('dryline.family',c)}catch(e){}}take(L);state='live';await pulse(true);return P.cur?'You’re in! Scores and careers now sync by themselves.':'You’re in! Now tap your name above, or add it.'}
  const pretty=()=>fam.replace(/(.{4})(?=.)/g,'$1-');
  const link=()=>location.origin+location.pathname+'#family='+fam;
  function useCloud(c){if(window.claude)return;net=c; // the claude.ai page cannot reach Supabase
    fam=tidy(localStorage.getItem('dryline.family'));if(fam)state='wait';const h=/^#family=/.test(location.hash)&&tidy(location.hash);if(h)history.replaceState(null,'',location.pathname+location.search);
    if(h&&h!==fam)join(h).then(m=>{if(MENU.includes(G.mode)){goBoard('title');$('famX').textContent=m}});else pulse(true);
    addEventListener('hashchange',()=>{if(/^#family=/.test(location.hash)&&MENU.includes(G.mode)){const h=tidy(location.hash);history.replaceState(null,'',location.pathname+location.search);join(h).then(m=>{goBoard('title');$('famX').textContent=m})}});
    setInterval(()=>{if(!document.hidden&&[...MENU,'hub','end'].includes(G.mode))pulse()},20000);addEventListener('online',()=>pulse(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulse()})}
  async function connect(){if(!window.claude||!claude.use){state='off';return}
    const slow=setTimeout(()=>{if(state==='wait'){state='off';paint()}},12000);
    try{db=await claude.use('db')}catch(e){}if(!db){clearTimeout(slow);state='off';paint();return}
    try{const u=await claude.use('user');if(u&&await u.can('data.write')===false)state='read'}catch(e){}
    db.collection('players').onSnapshot(q=>{clearTimeout(slow);if(state!=='read'&&!q.metadata.fromCache)state='live';for(const c of q.docChanges()){const id=c.doc.id;if(!okId(id))continue;if(c.type==='removed'){if(id!==P.cur&&seen[id])delete P.list[id]}else{seen[id]=1;mix(id,c.doc.data())}}
      keep();paint();if(P.cur&&state==='live'&&!seen[P.cur]){isDirty=true;push()}},()=>{clearTimeout(slow);state='off';paint()})}
  const paint=()=>{chip();if(G.mode==='fam')board()};
  const chip=()=>{const p=cur();$('bWho').innerHTML=p?`Logged in as <b>${esc(p.n)}</b>`:'Log in';$('bWho').className='alt fam'+(p?' in':'')};
  // one screen for everything: each player's row is their score and also how they log in
  function goBoard(b){for(const i of['whoN','famK','mvN'])$(i).value='';for(const i of['famX','mvX','whoS'])$(i).textContent='';sure='';$('grown').open=false;if(fam)pulse();back=b||'title';G.mode='fam';show('fam');$('fam').scrollTop=0;board()}
  const goWho=goBoard;
  let drawn='';
  function board(){const any=Object.values(P.list).some(p=>total(p)||p.star),t=any?tab:0,L=Object.entries(P.list).sort((a,b)=>val(b[1],t)-val(a[1],t));for(const b of $('famT').children)b.setAttribute('aria-selected',+b.dataset.t===t);
    $('famT').hidden=!any;const h=L.map(([id,p],i)=>{const v=val(p,t);return `<button class="${id===P.cur?'me':''}" data-id="${esc(id)}" aria-pressed="${id===P.cur}"><em class="${v?'r'+(i+1):''}">${v?i+1:esc(p.n[0].toUpperCase())}</em><span>${esc(p.n)}${id===P.cur?'<small>Playing now</small>':''}</span><b>${v?v.toLocaleString('en-US'):any?'-':'New'}</b></button>`}).join('');
    if(h!==drawn||!$('whoL').children.length)$('whoL').innerHTML=drawn=h; // left alone when nothing changed, so that a tap is never lost
    $('famU').textContent=!L.length?'What’s your name? Add it to keep your career and scores.':(L.length>1||!P.cur?'Tap your name to play. ':'')+(!any?'':t===0?'Best show at each storm risk, added up.':t===5?'Star power earned in career.':'Best single show on a '+RISK[t-1].risk.toLowerCase()+' day.');
    $('famS').textContent=state==='live'?'Shared live with your family.':state==='read'?'You can see the board, but your scores stay on this device. Send your score code to whoever shared the game.':state==='wait'?'Connecting to the family board.':(window.claude?'Showing scores from this device. To join the shared board, sign in to Claude or send your score code.':'Showing scores from this device. You can trade scores with a code.');
    if(net)$('famS').textContent=!fam?'':(state==='wait'?'Connecting to your family.':state==='live'?'Shared with your family.':'No connection right now. This device will catch up by itself.')+' Family code: '+pretty();
    $('famS').hidden=!$('famS').textContent;$('famJ').hidden=$('famJH').hidden=!net||!!fam;$('famU2').hidden=$('famQ').hidden=!fam;$('famF').hidden=!!net;$('famC').hidden=!!net||!P.cur||!total(cur());
    $('whoOut').hidden=!P.cur;$('grownS').textContent=net?'Grown-ups: setup and backups':'Backups and more'}
  // a score as a short text, for people who cannot post
  const sum=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))%99991;return h.toString(36)};
  const code=()=>{const p=cur(),b=[p.n,...p.best,p.star||0].join('~');return 'DRY '+b+'~'+sum(b)};
  function useCode(t){const m=/DRY\s+([^~]{1,20}(?:~\d{1,6}){4}~\d{1,7})~([a-z0-9]+)/.exec(t||'');if(!m||sum(m[1])!==m[2])return 'That code does not look right. Copy the whole line, starting with DRY.';
    const q=m[1].split('~'),n=clean(q[0]);if(!n)return 'That code has no name in it.';const f=Object.entries(P.list).find(([,p])=>p.n.toLowerCase()===n.toLowerCase()),id=f?f[0]:'p'+Math.random().toString(36).slice(2,11);mix(id,{n,best:q.slice(1,5),star:q[5]});keep();
    if(db&&state!=='read')(async()=>{try{const r=db.doc('players/'+id),s=await r.get();if(s.exists)mix(id,s.data());const p=P.list[id];await r.set({n:p.n,best:p.best,star:p.star||0,t:Date.now()})}catch(e){}})();board();return n+' is on the board.'}
  // all progress as one long text, to carry it to another phone or browser, or to keep as a backup
  // Validate before switching profiles or changing persistent data.
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  function checkedBackup(o){
    if(!record(o)||!record(o.s)||(o.version!==undefined&&o.version!==1))return false;
    if(typeof o.n!=='string'||(o.n&&!clean(o.n))||!Array.isArray(o.best)||o.best.length>4)return false;
    const s=o.s;
    if(s.hype!=null&&(!Number.isFinite(s.hype)||s.hype<0))return false;
    if(s.crew!=null&&(!Number.isInteger(s.crew)||s.crew<0||s.crew>=CREW.length))return false;
    if(s.career!=null&&!record(s.career))return false;
    if(s.career&&s.career.co!=null&&(!record(s.career.co)||typeof s.career.co.n!=='string'))delete s.career.co;
    if(s.career&&s.career.base!=null&&typeof s.career.base!=='string')delete s.career.base;
    if(s.career&&s.career.stay!=null&&!record(s.career.stay))delete s.career.stay;
    if(s.career&&s.career.rigs!=null&&(!record(s.career.rigs)||!Object.values(s.career.rigs).every(record)))delete s.career.rigs;
    if(s.towns!=null&&!record(s.towns))delete s.towns;
    for(const field of ['looks','designs']){
      if(s[field]==null)continue;
      if(!record(s[field]))return false;
      for(const [id,item] of Object.entries(s[field])){
        if(!Object.hasOwn(RigKit.looks,id)||!record(item))return false;
        if(field==='looks')s.looks[id]=checkedRigLook(id,item);
        else for(const [slot,look] of Object.entries(item)){
          if(!/^[012]$/.test(slot)||!record(look))return false;
          item[slot]=checkedRigLook(id,look);
        }
      }
    }
    return true;
  }
  const pack=()=>{save();const p=cur(),j=JSON.stringify({version:1,n:p?p.n:'',best:p?p.best:[],star:p?p.star:0,s:SAVE});return 'DRYSAVE '+btoa(String.fromCharCode(...new TextEncoder().encode(j)))+'~'+sum(j)};
  let sure='';function unpack(t){const bad='That code does not look right. Copy all of it, starting with DRYSAVE.',m=typeof t==='string'&&t.length<=196608&&/DRYSAVE\s+([A-Za-z0-9+/=\s]+)~([a-z0-9]+)/.exec(t||'');let o;if(!m)return bad;
    try{const j=new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g,'')),c=>c.charCodeAt(0)));if(sum(j)!==m[2])return bad;o=wash(checkTree(JSON.parse(j)))}catch(e){return bad}
    if(!checkedBackup(o))return bad;
    const n=clean(o.n),f=n&&Object.entries(P.list).find(([,p])=>p.n.toLowerCase()===n.toLowerCase()),id=n?f?f[0]:'p'+Math.random().toString(36).slice(2,11):P.cur,old=id===P.cur?SAVE:local(id);
    if(old&&(old.hype||old.career||old.looks||old.designs)&&sure!==m[0]){sure=m[0];return `This replaces the progress ${id?P.list[id].n+' has':'you have'} on this device. Tap Load again to do it.`}
    sure='';if(id!==P.cur){Mods.run('playerChanged');save();push()}if(n)mix(id,{n,best:o.best,star:o.star});P.cur=id;keep();load(o.s);save();push();chip();board();$('mvN').value='';return 'Done. Your progress is on this device.'}
  Mods.html(`<style>
#title footer .fam{width:100%;min-height:52px;font-size:18px;line-height:1.1;padding:7px 8px 4px;overflow:hidden;flex-direction:column;gap:0}#title footer .fam::after{content:'Family and scores';font-weight:600;font-size:14px}
@media (orientation:landscape){#title footer #bWho{grid-column:2/4;grid-row:3}}@media (orientation:landscape) and (max-height:520px){#title footer #bWho{font-size:16px;padding:4px 8px 3px!important}#title footer .fam::after{font-size:12px}}
#fam{flex-direction:column;align-items:center;gap:14px;background:linear-gradient(#ffffff0a,#fff0 300px),var(--leather) 0 0/96px,#181c1e}
:is(#fam,#grown)>*{width:min(484px,100%);flex:none}#grown>*{box-sizing:border-box}#grown>:not(summary){margin:0 0 14px}#grown>.alt{width:100%}#fam>*{width:min(484px,100%);flex:none}#fam .bar2{display:flex;justify-content:space-between;align-items:center}
#whoL{display:grid;gap:7px}#whoL:empty{display:none}#grown summary{cursor:pointer;font-weight:700;font-size:17px;min-height:48px;padding:14px 0 8px}
.famF{display:flex;gap:10px}.famF input{flex:1;min-width:0;font:700 18px Overpass,Arial,sans-serif;min-height:52px;border-radius:9px;border:2px solid #cfd4cd;background:#f4f1e6;color:#1b1f20;padding:4px 14px;user-select:text;-webkit-user-select:text}.famF .alt{padding-left:20px;padding-right:20px}
#famT{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#famT button{font:inherit;font-weight:800;font-size:15px;min-height:46px;border-radius:9px;background:#0c0f10;color:#d9dcd4;box-shadow:inset 0 0 0 1px #ffffff2e;padding:4px 2px 1px}@media (max-width:380px){#famT{gap:4px}#famT button{font-size:13px;white-space:nowrap;padding:4px 0 1px}}#famT [aria-selected=true]{background:var(--yel);color:var(--ink)}
#famU{font-weight:700;margin:0}#whoL button{font:inherit;text-align:left;width:100%;color:inherit;display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;min-height:56px;background:#0c0f10;border-radius:10px;padding:9px 16px 7px 10px;font-size:20px;font-weight:800;box-shadow:inset 0 0 0 1px #ffffff40}
#whoL .me{box-shadow:inset 0 0 0 2px var(--yel)}#whoL small{display:block;font-size:14px;font-weight:600;color:var(--yel)}#whoL em{font-style:normal;display:grid;place-items:center;height:36px;width:36px;border-radius:50%;background:#39424a;padding-top:3px;font-size:18px}#whoL .r1{background:#e9b52b;color:#1b1f20}#whoL .r2{background:#c3cad0;color:#1b1f20}#whoL .r3{background:#b87a45;color:#1b1f20}
#famS,#famX,#whoS,#mvP,#mvX{font-size:15px;margin:0;color:#d5d8cf}#famX:empty,#whoS:empty,#mvX:empty{display:none}#famS{user-select:text;-webkit-user-select:text}#famX,#mvX{color:#ffd76a;font-weight:700;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere}
#famJH{margin:10px 0 0}#mvH,#famJH{font-size:20px}
#endFam{min-height:48px;font-size:16px}
</style>
<section id="fam" class="scr"><div class="bar2"><h2>Family</h2><button class="alt" id="famB">Back</button></div><div id="famT" role="tablist">${['All','Slight','Enhanced','Moderate','High','Star'].map((n,i)=>`<button role="tab" data-t="${i}">${n}</button>`).join('')}</div><p id="famU"></p><div id="whoL"></div>
<form class="famF" id="whoF"><input id="whoN" type="text" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Add a nickname" aria-label="New player’s first name or nickname"><button class="alt" type="submit">Add</button></form><p id="whoS" role="status"></p>
<p id="famX" role="status"></p><h3 id="famJH" hidden>Have a family code?</h3><form class="famF" id="famJ" hidden><input id="famK" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Family code" aria-label="Family code"><button class="alt" type="submit">Join</button></form><p id="famS" role="status"></p><button class="alt" id="famU2" hidden>Copy family link</button>
<button class="alt" id="famC">Copy my score code</button><form class="famF" id="famF"><input id="famN" type="text" autocomplete="off" spellcheck="false" placeholder="Paste a score code" aria-label="Paste a score code"><button class="alt" type="submit">Add</button></form>
<details id="grown"><summary id="grownS"></summary>
<h3 id="mvH">Move or back up progress</h3><p id="mvP">Copy your progress here, then paste it into Dryline on the other phone or browser. Keep the text somewhere safe as a backup.</p><button class="alt" id="mvC">Copy my progress</button>
<form class="famF" id="mvF"><input id="mvN" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste progress" aria-label="Paste progress"><button class="alt" type="submit">Load</button></form><p id="mvX" role="status"></p><button class="alt" id="whoOut">Log out</button><button class="alt" id="famQ" hidden>Leave family</button></details></section>`);
  Mods.add({
    init(){const f=$('title').querySelector('footer'),sm=f.querySelector('small');const w=document.createElement('button');w.className='alt fam';w.id='bWho';f.insertBefore(w,sm);
      const e=document.createElement('button');e.className='alt';e.id='endFam';$('end').append(e);
      tap('bWho',()=>goBoard('title'));tap('famB',()=>back==='end'?again():home());tap('whoOut',logout);tap('endFam',()=>goBoard('end'));
      $('whoL').addEventListener('click',e=>{const b=e.target.closest('button');if(b)login(b.dataset.id)});$('whoF').addEventListener('submit',e=>{e.preventDefault();$('whoN').blur();add($('whoN').value)});
      $('famT').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=+b.dataset.t;board();Snd.tick2()}});$('famF').addEventListener('submit',e=>{e.preventDefault();$('famN').blur();const m=useCode($('famN').value);$('famX').textContent=m;$('famN').value=''});
      $('famJ').addEventListener('submit',async e=>{e.preventDefault();$('famK').blur();$('famX').textContent='Joining';const m=await join($('famK').value);board();$('famX').textContent=m;if(fam)$('famK').value=''});
      tap('famU2',async()=>{try{await navigator.clipboard.writeText(link());$('famX').textContent='Copied. Send it to your family only. The code is '+pretty()+'.'}catch(e){$('famX').textContent=link()}});
      tap('famQ',()=>{const q=$('famQ');if(q.textContent==='Leave family'){q.textContent='Tap again to leave';setTimeout(()=>q.textContent='Leave family',4000);return}q.textContent='Leave family';leave();$('famX').textContent='This device left the family. Its own progress is still here.'});
      tap('famC',async()=>{const c=code();try{await navigator.clipboard.writeText(c);$('famX').textContent='Copied. Now send it.'}catch(e){$('famX').textContent=c}});
      tap('mvC',async()=>{const c=pack();try{await navigator.clipboard.writeText(c);$('mvX').textContent='Copied. Paste it on the other device.'}catch(e){$('mvN').value=c;$('mvN').focus();$('mvN').select();$('mvX').textContent='Copy the text in the box.'}});
      $('mvF').addEventListener('submit',e=>{e.preventDefault();$('mvN').blur();$('mvX').textContent=unpack($('mvN').value)});
      chip();connect();setInterval(()=>{if(isDirty&&G.mode!=='drive'&&G.mode!=='cam')push()},20000);document.addEventListener('visibilitychange',()=>{if(document.hidden)push()})},
    ended(){last={d:riskNow(),h:Math.round(G.hype)};post();endChip()},key(k,e,m){if(m==='fam'&&k==='Escape'){$('famB').click();return true}return false}});
  const endChip=()=>{const i=rows(1+riskNow()).findIndex(([id])=>id===P.cur);$('endFam').textContent=!P.cur?'Put this score on the family board':i<0?'Family board':`${cur().n} is ${['1st','2nd','3rd'][i]||i+1+'th'} in the family`};
  const again=()=>{G.mode='end';show('end');endChip()};
  return{useCloud,join,link,pretty,pulse,get family(){return fam},chip,dirty(){isDirty=true},login,add,logout,useCode,code,pack,unpack,goBoard,goWho,push,get state(){return state},get db(){return db}}})();
