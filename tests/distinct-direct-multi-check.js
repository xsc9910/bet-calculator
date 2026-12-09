const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const original='福\n单选组六复试（八个号）\n01235789\n各0.5元\n共168元';
for(const [text,expected,claim] of [[original,168,168],['体 01234 直选组六复式 各1元 共60',60,60],['福 单选组六复式(四码) 0123 各一倍 共48',48,48],['福\n单选组六复试（八个号）\n01235789\n各0.5元\n共160元',168,160]]){
 const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed,result.confident],[expected,claim,true],text);
}
for(const text of ['福单选组六复试（七个号）01235789各0.5元','福单选组六复试01235788各0.5元'])assert.equal(api.autoCalculateBet(text).confident,false);
const entry={id:'test',original,amount:168};
const win=api.scanEntryForDraw(entry,'福彩','012');assert.equal(win.length,1);assert.equal(win[0].stake,0.5);assert.equal(win[0].odds,950);
for(const [lottery,draw] of [['福彩','011'],['福彩','046'],['体彩','012']])assert.equal(api.scanEntryForDraw(entry,lottery,draw).length,0);
console.log('distinct direct multi: 12 checks passed');
