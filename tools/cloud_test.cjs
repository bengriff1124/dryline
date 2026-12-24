// Run with node tools/cloud_test.cjs. No network or credentials needed.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/49_zcloud.js'),'utf8');
const nodes={},element=()=>({children:[],elements:[{value:'123456'}],reset(){},insertAdjacentHTML(){},
  append(b){this.children.push(b)},replaceChildren(){this.children=[]}});
const $=id=>nodes[id]??=element();
let rows=[],restored='',conflict=false;
async function fetch(url,opts){
  const path=new URL(url).pathname,body=opts.body&&JSON.parse(opts.body);
  const ok=data=>({ok:true,json:async()=>data});
  if(path.endsWith('/otp')){assert.equal(body.create_user,false);return ok()}
  if(path.endsWith('/verify'))return ok({access_token:'test'});
  assert.equal(opts.headers.Authorization,'Bearer test');
  if(path.endsWith('/logout'))return ok();
  if(opts.method==='POST'){
    if(conflict)return {ok:false,status:409};
    rows.push({...body,id:'abc',created_at:new Date().toISOString()});
  }
  if(opts.method==='DELETE')rows=[];
  return ok(rows.slice());
}
const hooks={};
const ctx={Mods:{add:m=>{Object.assign(hooks,m);m.init?.()}},$,document:{createElement:element},fetch,confirm:()=>true,
  PLAYERS:{cur:'',list:{}},G:{mode:'who'},Family:{pack:()=> 'DRYSAVE QQ==~a',unpack:s=>{restored=s;return 'Done'}},
  AbortController,setTimeout,clearTimeout};
vm.runInNewContext(source.replace(/const url=.*?; \/\/ Set/,"const url='', key=''; // Set"),ctx);
assert.equal(Object.keys(nodes).length,0);
vm.runInNewContext(source.replace(/const url=.*?; \/\/ Set/,"const url='https://example.invalid',key='sb_publishable_test'; // Set"),ctx);
(async()=>{
  for(const form of ['cloudLogin','cloudVerify']){
    $(form).onsubmit({preventDefault(){}});
    await new Promise(resolve=>setImmediate(resolve));
  }
  await $('cloudSave').onclick();
  assert.equal(rows.length,1);
  await $('cloudList').children[0].children[0].onclick();
  assert.equal(restored,'DRYSAVE QQ==~a');
  conflict=true;await $('cloudSave').onclick();
  assert.match($('cloudStatus').textContent,/Another device/);
  await $('cloudRefresh').onclick();
  await $('cloudList').children[0].children[1].onclick();
  assert.equal(rows.length,0);
  await $('cloudExit').onclick();
  assert.equal($('cloudActions').hidden,true);
  const submit=id=>$(id).onsubmit({preventDefault(){}});
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  submit('cloudLogin');await tick();submit('cloudVerify');await tick();
  assert.equal($('cloudActions').hidden,false);
  hooks.playerChanged();
  assert.equal($('cloudActions').hidden,true);
  assert.equal($('cloudList').children.length,0);
  submit('cloudLogin');await tick();
  let finish;
  ctx.fetch=async()=>({ok:true,json:()=>new Promise(resolve=>{finish=resolve})});
  submit('cloudVerify');await tick();
  hooks.playerChanged();
  finish({access_token:'old'});await tick();
  assert.equal($('cloudActions').hidden,true);
  assert.equal($('cloudVerify').hidden,true);
  assert.equal($('cloudBox').disabled,false);
  console.log('Cloud UI simulation passed');
})();
