const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福，
组选
339.399.569.389
639.629.                      1元
直选
339.939.659.839
639.629.                      1元`;
const result=api.autoCalculateBet(text);assert.equal(result.amount,12);assert.equal(result.confident,true);
for(const [original,amount] of [
 ['体\n直\n123 456\n789 各0.5米\n组\n112 223 两倍\n合计9.5',9.5],
 ['福体\n组选\n123 123 2元\n直选\n321 1元',10],
 ['福\n组选\n123\n456 1元\n直选\n789\n012 2元',6],
]){const r=api.autoCalculateBet(original);assert.equal(r.amount,amount,JSON.stringify({original,r}));assert.equal(r.confident,true);}
assert.equal(api.autoCalculateBet(text+'\n合计13').claimed,13);
assert.equal(api.autoCalculateBet('福\n组选\n123\n直选\n456 1元').confident,false);
const entry={id:'t',record:1,original:text,amount:12},wins=api.scanEntryForDraw(entry,'福彩','639');
assert.equal(wins.length,2,JSON.stringify(wins));assert.ok(wins.some(w=>w.match.includes('组选')||w.match.includes('组六')));assert.ok(wins.some(w=>w.match.includes('直选')));assert.ok(wins.every(w=>w.stake===1));
assert.equal(api.scanEntryForDraw(entry,'体彩','639').length,0);
const group=api.scanEntryForDraw(entry,'福彩','933');assert.equal(group.length,1,JSON.stringify(group));assert.equal(group[0].stake,1);
console.log('SEPARATE_DIRECT_GROUP_HEADERS passed');
