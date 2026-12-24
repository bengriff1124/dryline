// Optional password-based backups for the public site. No credentials in local storage.
(()=>{
  const url='https://qhhswsumiapjnrittlgb.supabase.co', key='sb_publishable_8PoPpPKu_9ycUVNV6jURDw__b3tFXUM'; // Set only a public project URL and sb_publishable_ key.
  if(!url || !key.startsWith('sb_publishable_'))return;
  Mods.add({init(){
    Family.useCloud?.({url,key});
    $('mvH').insertAdjacentHTML('beforebegin',`
      <style>#cloudList{flex:1 0 100%;display:grid;gap:14px}#cloudList p{margin:0;white-space:pre-line;line-height:1.5}#cloudList .alt{display:inline-block;margin:6px 10px 0 0}</style>
      <fieldset id="cloudBox" style="display:grid;gap:10px;border:1px solid #ffffff55;border-radius:12px;padding:14px;min-width:0;margin:0 0 14px">
        <legend>Family link and backups</legend>
        <p>For grown-ups. Sign in to get your family link, or to save a private copy of this player’s progress. Sign out on shared devices.</p>
        <form class="famF" id="cloudLogin" method="post" style="display:grid;grid-template-columns:minmax(0,1fr);gap:8px">
          <input aria-label="Adult email" placeholder="Adult email" type="email" required autocomplete="username">
          <input aria-label="Dryline password" placeholder="Dryline password" type="password" required autocomplete="current-password">
          <button class="alt">Sign in</button>
        </form>
        <div id="cloudActions" hidden style="display:flex;flex-wrap:wrap;gap:10px">
          <button class="alt" id="cloudSave">Save now</button>
          <button class="alt" id="cloudFam">Get family link</button>
          <button class="alt" id="cloudRefresh">Refresh</button>
          <button class="alt" id="cloudExit">Sign out</button>
          <div id="cloudList"></div>
        </div>
        <p id="cloudStatus" role="status"></p>
      </fieldset>`);
    const box=$('cloudBox'),login=$('cloudLogin'),actions=$('cloudActions');
    const status=t=>$('cloudStatus').textContent=t;
    let generation=0,active=null;
    let token='',rows=[],ready=false;
    const table='/rest/v1/dryline_backups';
    function reset(){
      generation++;active?.abort();
      token='';rows=[];ready=false;
      login.reset();login.hidden=false;actions.hidden=true;
      $('cloudList').replaceChildren();status('Signed out on this device.');
    }
    function signOut(){
      // Invalidate pending reads and sign-in before changing local saves.
      const previous=token;
      reset();
      if(previous)fetch(url+'/auth/v1/logout?scope=local',{method:'POST',
        headers:{apikey:key,Authorization:'Bearer '+previous}}).catch(()=>{});
    }
    Mods.add({playerChanged:signOut});
    window.addEventListener('pagehide',signOut);
    window.addEventListener('storage',e=>{
      if(e.key===null||(e.key==='dryline.players'&&playerDiffers(e.newValue)))signOut();
    });
    function playerDiffers(raw){
      try{return JSON.parse(raw).cur!==PLAYERS.cur}catch{return true}
    }
    async function request(path,method='GET',body){
      const start=generation;
      const headers={apikey:key,'Content-Type':'application/json'};
      if(token)headers.Authorization='Bearer '+token;
      const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
      active=ctrl;
      try{
        const r=await fetch(url+path,{method,headers,cache:'no-store',redirect:'error',credentials:'omit',body:JSON.stringify(body),signal:ctrl.signal});
        if(start!==generation)throw Error('profile changed');
        if(!r.ok){
          if(r.status===401&&token){reset();status('Session expired. Sign in again.')}
          throw new Error(String(r.status));
        }
        if(method==='GET'||path.startsWith('/rest/v1/rpc/')||path==='/auth/v1/token?grant_type=password'){
          const data=await r.json();
          if(start!==generation)throw Error('profile changed');
          return data;
        }
      }finally{clearTimeout(timer);active=null}
    }
    async function run(fn){
      if(box.disabled)return;
      const start=generation;
      box.disabled=true;status('Working…');
      try{await fn()}catch(e){
        if(start!==generation)return;
        status(e.message==='409'?'Another device saved first. Refresh and try again.':
          token?'Could not confirm the change. Refresh to check your backups.':
          'Check your connection, email and password, then sign in again.');
      }finally{box.disabled=false}
    }
    async function refresh(){
      ready=false;
      rows=await request(table+'?select=id,slot,player,created_at&order=created_at.desc');
      const list=$('cloudList');list.replaceChildren();
      for(const row of rows){
        const label=row.player+' · '+new Date(row.created_at).toLocaleString();
        const line=document.createElement('p');line.textContent=label+'\n';
        const button=(name,fn)=>{
          const b=document.createElement('button');b.className='alt';b.textContent=name;
          b.onclick=()=>run(fn);line.append(b);
        };
        const path=table+'?id=eq.'+encodeURIComponent(row.id);
        button('Restore',async()=>{
          const [copy]=await request(path+'&select=payload');
          if(!copy){await refresh();return}
          if(G.mode!=='fam'||!confirm('Restore '+label+' on this device? Guest backups replace the current player. Named backups load under their saved nickname.')){status('Restore canceled.');return}
          const result=Family.unpack(copy.payload);
          status(result.replace('Tap Load again','Tap Restore again'));
        });
        button('Delete',async()=>{
          if(confirm('Permanently delete the cloud backup for '+label+'?'))await request(path,'DELETE');
          await refresh();
        });
        list.append(line);
      }
      ready=true;status(rows.length+' of 10 backups. '+(rows.length===10?'Delete one to free a slot.':'Choose Save now to back up this player.'));
    }
    for(const event of ['keydown','keyup'])login.addEventListener(event,e=>e.stopPropagation());
    login.onsubmit=e=>{e.preventDefault();run(async()=>{
      const email=login.elements[0].value.trim(),password=login.elements[1].value;
      login.elements[1].value='';
      const session=await request('/auth/v1/token?grant_type=password','POST',{email,password});
      if(!session.access_token)throw Error('login');
      token=session.access_token;login.reset();
      login.hidden=true;actions.hidden=false;await refresh();
    })};
    $('cloudSave').onclick=()=>run(async()=>{
      if(!ready){await refresh();return}
      const slot=Array.from({length:10},(_,i)=>i+1).find(i=>!rows.some(r=>r.slot===i));
      if(!slot){status('Delete a backup to free a slot.');return}
      const player=PLAYERS.list[PLAYERS.cur]?.n||'Guest',payload=Family.pack();
      if(payload.length>131072){status('Backup too large. Use Copy my progress to keep a local copy.');return}
      ready=false;
      await request(table,'POST',{player,payload,slot});
      await refresh();status('Backed up '+player+'.');
    });
    // the adult's family code: this device joins, and the link goes to the others
    $('cloudFam').onclick=()=>run(async()=>{
      let code;try{code=await request('/rest/v1/rpc/dryline_family_code','POST',{})}
      catch(e){if(e.message!=='404')throw e;status('The family board is not switched on in Supabase yet.');return}
      const said=await Family.join(code);
      if(Family.family!==code){status(said);return}
      const text=Family.link();let copied=false;
      try{await navigator.clipboard.writeText(text);copied=true}catch{}
      status((copied?'Family link copied. Send it to your family only. ':'Send this link to your family only: '+text+' ')+'Or tap Log in on the other device and type this family code: '+Family.pretty());
    });
    $('cloudRefresh').onclick=()=>run(refresh);
    $('cloudExit').onclick=()=>run(async()=>{
      try{await request('/auth/v1/logout?scope=local','POST')}catch{}finally{reset()}
    });
  }});
})();
