const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`650
614
体直三米
体组一米

564
福组一米
福直三米
合计12米`;
const e={id:'t',record:1,original:text,amount:12};const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[12,12,true]);
for(const [original,expected] of [
 ['123\n体彩组选2元\n体彩直选1元\n456\n福彩直选3元\n福彩组选1元\n合计7',7],
 ['123 123\n福直1倍\n福组0.5元\n456\n体组选2元',7],
 ['123\n福体直1元\n456\n体组2元',4],
]) {const v=api.autoCalculateBet(original);assert.equal(v.amount,expected,JSON.stringify({original,v}));assert.equal(v.confident,true);}
for(const [lottery,draw] of [['体彩','650'],['体彩','614'],['福彩','564']]){
 const wins=api.scanEntryForDraw(e,lottery,draw);assert.equal(wins.length,2,JSON.stringify({lottery,draw,wins}));assert.deepEqual(wins.map(w=>w.stake).sort((a,b)=>a-b),[1,3]);
}
assert.equal(api.scanEntryForDraw(e,'福彩','650').length,0);assert.equal(api.scanEntryForDraw(e,'体彩','564').length,0);
assert.equal(api.autoCalculateBet(text.replace('合计12米','合计13米')).claimed,13);
const broken='123\n体直1元\n456\n福直';assert.equal(api.autoCalculateBet(broken).confident,false);
console.log('SCOPED_PLAY_HEADERS passed');
