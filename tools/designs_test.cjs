// node tools/designs_test.cjs — use the same pack/unpack calls as the cloud UI.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(__dirname+'/../src/49_'+name+'.js','utf8');
const nodes={},local=new Map();
let id='mudcat',approve=true;
const ctx={
  TextEncoder,TextDecoder,atob,btoa,
  $:name=>nodes[name]??={children:[],textContent:""},Mods:{html(){},add(){}},Snd:{tick2(){}},
  SAVE:{},G:{},Career:{},CREW:[{},{}],PLAYERS:{cur:'',list:{}},
  RigKit:{looks:{mudcat:{},hopper:{}},stock:()=>({plate:'',c:'#ffffff',fin:'gloss'}),dress(){}},
  crew:()=>({id}),confirm:()=>approve,
  localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},
  save(){local.set('save',JSON.stringify(ctx.SAVE))}
};
vm.createContext(ctx);
vm.runInContext(read('family')+'\n'+read('garage')+'\nthis.family=Family;',ctx);
ctx.setLook({c:'#1155ff',plate:'ROSS',fin:'satin',pat:5,size:.1,glow:'#fff4e0'});
ctx.changeDesign('save',0);
ctx.setLook({plate:'NEW'});
approve=false;ctx.changeDesign('save',0);
assert.equal(ctx.rigDesign(id,0).plate,'ROSS');
approve=true;ctx.changeDesign('save',1);
id='hopper';assert.equal(ctx.rigDesign(id,0),null);
ctx.setLook({c:'#ff0000'});ctx.changeDesign('save',0);
ctx.SAVE=JSON.parse(local.get('save'));
const payload=ctx.family.pack();
ctx.SAVE={looks:{mudcat:{plate:'LOCAL'}}};
assert.match(ctx.family.unpack(payload),/Tap Load again/);
assert.equal(ctx.SAVE.looks.mudcat.plate,'LOCAL');
assert.match(ctx.family.unpack(payload),/Done/);
assert.equal(ctx.rigDesign(id,0).c,'#ff0000');
id='mudcat';ctx.changeDesign('load',0);
assert.deepEqual(JSON.parse(JSON.stringify(ctx.SAVE.looks[id])),
  {plate:'ROSS',c:'#1155ff',fin:'satin',pat:5,size:.1,glow:'#fff4e0'});
ctx.changeDesign('delete',0);
assert.equal(ctx.rigDesign(id,0),null);
assert.equal(ctx.SAVE.looks[id].plate,'ROSS');
assert.equal(ctx.rigDesign(id,1).plate,'NEW');
console.log('Design save, restore, delete and rig isolation passed');

const before=JSON.stringify(ctx.SAVE);
for(const invalid of [{crew:99},{career:[]},{looks:{unknown:{}}},{designs:{mudcat:{3:{}}}},{hype:-1}]){
  const current=ctx.SAVE;
  ctx.SAVE=invalid;
  const code=ctx.family.pack();
  ctx.SAVE=current;
  assert.match(ctx.family.unpack(code),/does not look right/);
  assert.equal(JSON.stringify(ctx.SAVE),before);
}
assert.match(ctx.family.unpack(' '.repeat(200000)+payload),/does not look right/);
assert.equal(ctx.checkedRigLook('mudcat',{plate:'abc123456789',fin:'invalid'}).plate,'ABC12345');
assert.equal(ctx.checkedRigLook('mudcat',{fin:'invalid'}).fin,'gloss');
console.log('Invalid backups rejected without replacing player progress');

const legacy=vm.runInContext("Family.pack()",ctx);
const json=JSON.parse(Buffer.from(legacy.split(' ')[1].split('~')[0],'base64').toString());
delete json.version;
const raw=JSON.stringify(json);
let checksum=7;
for(const char of raw)checksum=(checksum*31+char.codePointAt(0))%99991;
const oldCode='DRYSAVE '+Buffer.from(raw).toString('base64')+'~'+checksum.toString(36);
ctx.SAVE={};
assert.match(ctx.family.unpack(oldCode),/Done/);
assert.equal(ctx.rigDesign('mudcat',1).plate,'NEW');
console.log('Legacy transfer accepted');
