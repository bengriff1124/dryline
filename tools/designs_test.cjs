// node tools/designs_test.cjs — use the same pack/unpack calls as the cloud UI.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(__dirname+'/../src/49_'+name+'.js','utf8');
const nodes={},local=new Map();
let id='mudcat',approve=true;
const ctx={
  TextEncoder,TextDecoder,atob,btoa,
  $:name=>nodes[name]??={},Mods:{html(){},add(){}},Snd:{tick2(){}},
  SAVE:{},G:{},Career:{},CREW:[{},{}],PLAYERS:{cur:'',list:{}},
  RigKit:{stock:()=>({plate:'',c:'#ffffff',fin:'gloss'}),dress(){}},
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
