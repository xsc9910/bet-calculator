const fs=require('fs');const assert=require('assert/strict');
const element=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:element,querySelectorAll(){return []},createElement:element},()=>false,{});
const text='001 004 007 013 016 019 034 037 046 049 067 079 133 136 139 166 169 199 334 337 346 349 367 379 466 469 499 667 679 799体彩一元组30米';
const result=api.autoCalculateBet(text);assert.equal(result.amount,30);assert.equal(result.claimed,30);assert.equal(result.confident,true);
for(const [sample,amount,claimed] of [['福彩123 456 789两元组6米',6,6],['123.456.456体5毛直1.5元',1.5,1.5],['福体123 456 1元组8元',4,8],['体123,456一元组9米',2,9]]){
 const r=api.autoCalculateBet(sample);assert.equal(r.amount,amount,JSON.stringify({sample,r}));assert.equal(r.claimed,claimed,JSON.stringify({sample,r}));
}
const e={id:'test',record:1,original:text,amount:30};
let wins=api.scanEntryForDraw(e,'体彩','010');assert.equal(wins.length,1,JSON.stringify(wins));assert.equal(wins[0].stake,1);assert.equal(wins[0].prize,310);
wins=api.scanEntryForDraw(e,'体彩','631');assert.equal(wins.length,1,JSON.stringify(wins));assert.equal(wins[0].stake,1);assert.equal(wins[0].prize,155);
assert.equal(api.scanEntryForDraw(e,'福彩','631').length,0);
const duplicate='123.123.456福一元组3米';wins=api.scanEntryForDraw({id:'d',record:1,original:duplicate,amount:3},'福彩','321');assert.equal(wins.length,2);assert.ok(wins.every(w=>w.stake===1));
console.log('GROUP_RATE_TOTAL_THIRTY passed');
