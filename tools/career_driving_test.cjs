const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');
const play=source('50_play.js'),game=source('40_game.js');
const buttons=[0,1].map(drive=>({dataset:{drive},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}));
const dialog={dataset:{},querySelectorAll:()=>buttons,showModal(){this.open=true},close(){this.open=false},addEventListener(){}};
const clicks={},SAVE={},Career={on:false},G={mode:'title'};
let screen='title';
const context={SAVE,Career,G,$:id=>id==='driveChoice'?dialog:{getAttribute:()=> 'true'},tap:(id,f)=>clicks[id]=f,
  syncDriving(){},save(){},DriveHelp:{show(){}},goCrew(){screen='crew'},goHub(){screen='hub'},Touch:{resetCruise(){}},inp:{},P0:{}};
vm.runInNewContext(game.match(/const advancedDrive=.*;/)[0]+
  play.slice(play.indexOf('  const choice='),play.indexOf("  tap('bPause'"))+
  play.slice(play.indexOf("tap('bCareer'"),play.indexOf("tap('hubGo'")),context);
clicks.bCareer();assert(dialog.open);clicks.driveCancel();assert(!Career.on&&!dialog.open);
clicks.bCareer();buttons[1].onclick();assert.equal(screen,'crew');assert.equal(SAVE.careerDriving,1);
SAVE.career={cash:300};Career.on=false;clicks.bCareer();assert.equal(screen,'hub');assert(!dialog.open);
clicks.hubDriving();assert.equal(buttons[1]['aria-pressed'],'true');buttons[0].onclick();assert.equal(SAVE.careerDriving,0);
G.mode='pause';clicks.bDriving();buttons[1].onclick();assert.equal(SAVE.careerDriving,1);
assert.equal(SAVE.career.cash,300);assert.equal(SAVE.advancedDrive,undefined);
console.log('Career selection, cancel, resume, hub and pause passed');
