const fs = require('fs');
const assert = require('assert/strict');
const element = () => ({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api = Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:element,querySelectorAll(){return []},createElement:element},()=>false,{});
const text='福彩258组六组三复试各十米，30米';
const result=api.autoCalculateBet(text);
assert.equal(result.confident,true);
assert.equal(result.amount,30);
assert.equal(result.claimed,30);
for (const [sample,amount] of [['体彩1234复式组六组三各5元，15元',15],['福体139组三复试组六各2米，12米',12],['福彩258组三组六复式各十米，35米',30]]) {
 const r=api.autoCalculateBet(sample);assert.equal(r.amount,amount,JSON.stringify({sample,r}));assert.equal(r.confident,true);
}
const entry={id:'test',record:1,original:text,amount:30};
const group6=api.scanEntryForDraw(entry,'福彩','285');
assert.equal(group6.length,2,JSON.stringify(group6));
assert.ok(group6.every(win=>win.stake===10),JSON.stringify(group6));
const group3=api.scanEntryForDraw(entry,'福彩','225');
assert.equal(group3.length,1,JSON.stringify(group3));
assert.equal(group3[0].prize,530);
assert.equal(api.scanEntryForDraw(entry,'福彩','259').length,0);
assert.equal(api.scanEntryForDraw(entry,'体彩','285').length,0);
console.log('THREE_CODE_THREE_PLAYS passed');
