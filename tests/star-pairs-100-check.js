const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`50星/20
60星/20
05星/20
65星/20
20星/20`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.confident],[100,true]);
const scan=(lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:100},lottery,draw);
assert.deepEqual(scan('福彩','501').map(x=>x.stake),[20]);
assert.deepEqual(scan('福彩','051').map(x=>x.stake),[20]);
assert.equal(scan('福彩','150').length,0);
assert.equal(scan('体彩','501').length,0);
const varied='体\n星50/10\n5星0/2倍\n合计30';assert.deepEqual([api.autoCalculateBet(varied).amount,api.autoCalculateBet(varied).claimed],[30,30]);
assert.equal(api.autoCalculateBet(text.replace('20星/20','20星/')).confident,false);
assert.equal(api.autoCalculateBet('福50星/20').amount,20);
console.log('star position rows: 7 checks passed');
