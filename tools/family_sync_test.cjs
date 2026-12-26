// The family board on the public site, against the real SQL in a real Postgres (PGlite) and several browsers.
// npm i --prefix /tmp/pg @electric-sql/pglite && NODE_PATH=$(npm root -g):/tmp/pg/node_modules node tools/family_sync_test.cjs [shots folder]
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),OUT=process.argv[2],DAD='11111111-1111-1111-1111-111111111111',EVE='22222222-2222-2222-2222-222222222222';
let bad=0,down=false;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'BAD ',n,c?'':JSON.stringify(x))},wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const db=new PGlite();
  await db.exec(`create role anon nologin;create role authenticated nologin;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${DAD}'),('${EVE}');
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;`);
  await db.exec(fs.readFileSync(ROOT+'/supabase/migrations/202612240002_dryline_family.sql','utf8'));
  // run something the way the web API does: as the visitor's role
  const as=(uid,sql,args=[])=>db.transaction(async t=>{await t.query("select set_config('test.uid',$1,true)",[uid||'']);await t.exec('set local role '+(uid?'authenticated':'anon'));return (await t.query(sql,args)).rows});
  const fails=async f=>{try{await f();return false}catch(e){return true}};
  const put=(c,id,n,best,star,save,rev)=>as('','select dryline_family_put($1,$2,$3,$4,$5,$6,$7) r',[c,id,n,best,star,save,rev]).then(r=>r[0].r);
  // --- the rules ---
  ok('a visitor cannot make a family',await fails(()=>as('','select dryline_family_code()')));
  const code=(await as(DAD,'select dryline_family_code() c'))[0].c;ok('an adult gets a 12 letter code',/^[A-Z2-9]{12}$/.test(code),code);
  ok('asking again gives the same code',(await as(DAD,'select dryline_family_code() c'))[0].c===code);
  const other=(await as(EVE,'select dryline_family_code() c'))[0].c;ok('another adult gets another family',other!==code);
  for(const who of['',EVE])for(const t of['dryline_families','dryline_family_players'])for(const q of[`select * from ${t}`,`delete from ${t}`,`update ${t} set id=id`])ok(`${who?'another adult':'a visitor'} cannot: ${q}`,await fails(()=>as(who,q)));
  ok('a wrong code finds nothing',(await as('',"select dryline_family_board('AAAAAAAAAAAA') r"))[0].r===null&&await put('AAAAAAAAAAAA','pabc1','X',[1,1,1,1],0,null,0)===null);
  await put(other,'peve1','Eve',[5,'0','0','0'],0,null,0);ok('families do not see each other',(await as('','select dryline_family_board($1) r',[code]))[0].r.length===0);
  ok('bad ids and names are refused',await fails(()=>put(other,"x'; --",'X',[0,0,0,0],0,null,0))&&await fails(()=>put(other,'pabcd','n'.repeat(13),[0,0,0,0],0,null,0)));
  ok('a huge career is refused',await fails(()=>put(other,'pabcd','Big',[0,0,0,0],0,'x'.repeat(200001),0)));
  let r=await put(other,'pabcd','Al',[900,-5,9e8,null].map(v=>v===9e8?900000000:v),7,'one',0);ok('scores are kept inside limits',r.best.join()==='900,0,500000,0'&&r.rev===1&&r.save===null,r);
  r=await put(other,'pabcd','Al',[100,0,0,0],1,'old copy',0);ok('an old copy cannot overwrite, and gets the newest back',r.save==='one'&&r.rev===1&&r.best[0]===900&&r.star===7,r);
  r=await put(other,'pabcd','Al',[0,0,0,0],0,'two',1);ok('the next copy is stored',r.rev===2&&r.save===null,r);
  let n=0;for(let i=0;i<25;i++)if(!await fails(()=>put(other,'pz'+(100+i),'P'+i,[0,0,0,0],0,null,0)))n++;ok('a family holds 20 players',n===18,n);

  // --- the game ---
  const srv=http.createServer((q,s)=>{const f=path.join(ROOT,'dist',decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{s.writeHead(e?404:200,{'content-type':f.endsWith('.html')?'text/html':'application/javascript'});s.end(b)})}).listen(0);
  const base=`http://localhost:${srv.address().port}/`;
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  async function api(route){const q=route.request(),u=new URL(q.url()),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
    if(down)return route.abort();if(q.method()==='OPTIONS')return route.fulfill({status:200,headers:H});
    const json=(d,s=200)=>route.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(d)}),uid=/Bearer dad/.test(q.headers().authorization||'')?DAD:'';
    if(u.pathname.endsWith('/token'))return json({access_token:'dad'});if(u.pathname.endsWith('/dryline_backups'))return json([]);
    const fn=u.pathname.split('/rpc/')[1];if(!fn)return json({});if(api.off)return json({},404);const a=q.postDataJSON()||{},k=Object.keys(a);
    try{return json((await as(uid,`select ${fn}(${k.map((x,i)=>`${x}=>$${i+1}`).join()}) r`,k.map(x=>a[x])))[0].r)}catch(e){return json({message:String(e.message)},400)}}
  async function dev(w,h,url=base){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,permissions:['clipboard-read','clipboard-write']}),g=await c.newPage();g.setDefaultTimeout(60000);g.on('pageerror',e=>ok('no page error',false,String(e)));
    await c.route('**/three.min.js',r=>r.fulfill({path:ROOT+'/tools/three.min.js',contentType:'application/javascript'}));await c.route('**fonts.g*/**',r=>r.abort());await c.route('**supabase.co/**',api);
    await c.addInitScript('window.dryStop=true');await g.goto(url);await wait(1200);
    g.show=(d,h)=>g.evaluate(([d,h])=>{const D=dryline;D.begin(d);for(let i=0;i<4;i++)D.step(.05);D.G.hype=h;D.finish()},[d,h]);g.board=async()=>{await g.evaluate("dryline.Family.goBoard('title')");await wait(500);return g.innerText('#whoL')};
    g.log=async n=>{await g.evaluate("dryline.Family.goWho('title')");await wait(200);const L=g.locator('#whoL button',{hasText:n});if(await L.count())await L.first().tap();else{await g.fill('#whoN',n);await g.tap('#whoF button')}await wait(700)};
    g.home=()=>g.evaluate("dryline.title()");g.cash=()=>g.evaluate('dryline.SAVE.career?dryline.SAVE.career.cash:null');g.sync=async()=>{await g.evaluate('dryline.Family.push()');await g.evaluate('dryline.Family.pulse()');await wait(500)};
    g.pic=async n=>{if(OUT){await g.evaluate('dryline.render()');await g.screenshot({path:`${OUT}/sync_${n}.png`})}};
    g.fit=async(n,q)=>{const o=await g.evaluate(q=>[...document.querySelectorAll(q)].filter(e=>e.offsetWidth).map(e=>[e.id||e.textContent,e.getBoundingClientRect()]).filter(([,r])=>r.left<0||r.right>innerWidth+1||r.height<43.5).map(([i,r])=>[i,r.left|0,r.right|0,r.height|0]).concat(document.documentElement.scrollWidth>innerWidth?['page too wide']:[]),q);ok(n+' fits',!o.length,o)};return g}
  // dad plays as a guest first, then as Ben, then makes the family
  const A=await dev(820,1180);await A.log('Ben');await A.show(0,9000);await A.evaluate('dryline.Career.s.cash=777;dryline.Family.dirty()');await A.home();
  await A.board();await A.fit('board before joining','#fam button,#fam input,#fam summary');await A.pic('before');ok('no score codes to copy',!await A.isVisible('#famC')&&!await A.isVisible('#famF')&&await A.isVisible('#famJ'));
  await A.tap('#grown summary');await wait(300);ok('the grown-up part opens',await A.evaluate("document.getElementById('cloudLogin').getBoundingClientRect().bottom<innerHeight"));await A.fill('#cloudLogin input[type=email]','a@example.invalid');await A.fill('#cloudLogin input[type=password]','x');await A.tap('#cloudLogin button');await wait(500);
  api.off=true;await A.tap('#cloudFam');await wait(400);ok('says so when the SQL has not been run',/not switched on/.test(await A.innerText('#cloudStatus')),await A.innerText('#cloudStatus'));api.off=false;
  await A.tap('#cloudFam');await wait(900);const link=await A.evaluate('dryline.Family.link()');ok('dad gets the link',link===base+'#family='+code&&/Family link copied/.test(await A.innerText('#cloudStatus')),[link,await A.innerText('#cloudStatus')]);await A.pic('link');
  ok('Ben is on the shared board',(await as('','select dryline_family_board($1) r',[code]))[0].r.some(p=>p.n==='Ben'&&p.best[0]===9000));
  // a son opens the link
  const B=await dev(393,852,link);await wait(800);ok('the link joins by itself and shows the board',/Ben/.test(await B.innerText('#whoL'))&&/in!/.test(await B.innerText('#famX')),await B.innerText('#fam'));ok('the code leaves the address bar',!B.url().includes('family'));await B.fit('joined board','#fam button,#fam input,#fam summary');await B.pic('joined');
  await B.log('Sam');await B.show(1,12000);await wait(500);A.evaluate('dryline.Family.pulse()');await wait(500);ok('dad sees the new score, nothing copied',/Sam/.test(await A.board()),await A.innerText('#whoL'));await A.pic('board');
  // a career moves between devices
  await B.log('Ben');ok('Ben’s career opens on the other device',await B.cash()===777,await B.cash());
  await B.show(0,15000);await B.evaluate('dryline.Career.s.cash=2000;dryline.Family.dirty()');await B.home();await B.sync();
  await A.home();await A.sync();ok('and the newer one comes back to the first',await A.cash()===2000,await A.cash());
  // spending without new hype must not be undone by an idle device
  await A.evaluate('dryline.Career.s.cash=1500;dryline.Family.dirty()');await A.sync();await B.evaluate('dryline.Family.pulse()');await wait(500);ok('spending reaches the idle device',await B.cash()===1500,await B.cash());
  // both change while one is offline: the one with more hype wins, and no career is swapped during a chase
  down=true;await A.show(2,30000);await A.evaluate('dryline.Career.s.cash=5555;dryline.Family.dirty()');await A.home();await A.evaluate('dryline.Family.push()');await wait(300);ok('offline is said plainly',/No connection/.test(await A.board().then(()=>A.innerText('#famS'))),await A.innerText('#famS'));down=false;
  await B.show(3,100);await B.evaluate('dryline.Career.s.cash=1;dryline.Family.dirty()');await B.home();await B.sync();
  await B.evaluate('dryline.begin(0)');await A.home();await A.sync();await A.sync();ok('the longer career wins after both changed',await A.cash()===5555,await A.cash());
  await B.evaluate('dryline.Family.pulse()');await wait(500);ok('no swap in the middle of a chase',await B.cash()===1&&await B.evaluate('dryline.G.mode')==='drive');await B.home();await B.sync();ok('then it catches up in the menu',await B.cash()===5555,await B.cash());
  ok('the best of both scores stays',(await as('','select dryline_family_board($1) r',[code]))[0].r.find(p=>p.n==='Ben').best.join()==='15000,0,30000,100',(await as('','select dryline_family_board($1) r',[code]))[0].r);
  // somebody who already had a career under the same nickname, joining by typing the code
  const E=await dev(320,568);await E.tap('#bWho');await wait(300);await E.fit('family screen with the code box','#fam button,#fam input,#fam summary');await E.pic('login');ok('the code box shows without scrolling',await E.evaluate("document.getElementById('famK').getBoundingClientRect().bottom<innerHeight"));
  await E.tap('#famK');await E.keyboard.type('nope');await E.keyboard.press('Enter');await wait(300);ok('login screen explains a short code',/12 letters/.test(await E.innerText('#famX')));
  await E.fill('#famK','');await E.tap('#famK');await E.keyboard.type(code.toLowerCase());await E.tap('#famJ button');await wait(1200);ok('a code typed on the login screen joins and lists the family',await E.evaluate('dryline.Family.family')===code&&/in!/.test(await E.innerText('#famX'))&&/Ben/.test(await E.innerText('#whoL'))&&!await E.isVisible('#famJ'),await E.innerText('#fam'));await E.pic('login_joined');
  await E.locator('#whoL button',{hasText:'Ben'}).first().tap();await wait(900);await E.tap('#bWho');await wait(300);ok('later the screen shows the code',(await E.innerText('#famS')).includes(code.slice(0,4)+'-'));await E.close();
  const C=await dev(320,568);await C.log('Sam');await C.show(3,20000);await C.home();await C.board();await C.fill('#famK','wrong');await C.tap('#famJ button');await wait(300);ok('a short code is explained',/12 letters/.test(await C.innerText('#famX')));
  await C.fill('#famK','AAAA-BBBB-CCCC');await C.tap('#famJ button');await wait(400);ok('a wrong code is explained',/No family/.test(await C.innerText('#famX')));
  await C.fill('#famK',code.toLowerCase().replace(/(.{4})(?=.)/g,'$1-'));await C.tap('#famJ button');await wait(1200);const L=(await as('','select dryline_family_board($1) r',[code]))[0].r;ok('a typed code joins, and one Sam stays one Sam',L.filter(p=>p.n==='Sam').length===1&&L.find(p=>p.n==='Sam').best.join()==='0,12000,0,20000',L);await C.fit('small phone board','#fam button,#fam input,#fam summary');await C.pic('small');
  await C.reload();await wait(1500);ok('still joined after a restart',await C.evaluate('dryline.Family.family')===code&&/Logged in as\s+Sam/.test(await C.innerText('#bWho')));
  // hostile text from the shared board
  await db.query('update dryline_family_players set name=$1,save=$2,rev=rev+1 where name=$3',['<img src=x>',JSON.stringify({hype:9e9,looks:{mudcat:{plate:'"><img src=x>'}}}),'Sam']);await C.sync();await C.board();await C.evaluate("dryline.goCrew();dryline.goGarage('crew');dryline.garageTab(5)");ok('hostile text stays text',await C.evaluate("document.querySelectorAll('img[src=x]').length")===0);
  // a new code shuts the old one out, and progress stays on the device
  await as(DAD,'select dryline_family_code(true)');await B.home();await B.sync();ok('an old code stops working, the career stays',await B.evaluate('dryline.Family.family')===''&&await B.cash()===5555,await B.cash());
  await b.close();srv.close();console.log(bad?bad+' PROBLEMS':'ALL GOOD');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
