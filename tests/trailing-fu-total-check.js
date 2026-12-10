const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福
502+532+562+592+512
542+582+572+552+522
一直一组福40`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[40,40,true]);
const entry={id:'test',original:text,amount:40};assert.deepEqual(api.scanEntryForDraw(entry,'福彩','502').map(x=>x.stake),[2,2]);
assert.equal(api.scanEntryForDraw(entry,'体彩','502').length,0);
assert.equal(api.autoCalculateBet(text.replace('福40','福44')).claimed,44);
assert.equal(api.autoCalculateBet(text.replace('福40','体40')).confident,false);
assert.equal(api.autoCalculateBet(text.replace('532','532123')).confident,false);
assert.equal(api.autoCalculateBet(text.replace(/\+/g,'，').replace('一直一组','一组一直')).amount,40);
console.log('trailing lottery total: 7 checks passed');
