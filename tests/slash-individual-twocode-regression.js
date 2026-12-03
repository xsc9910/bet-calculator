const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='48/78/47个打20';const r=api.autoCalculateBet(text);assert.equal(r.amount,60);assert.equal(r.confident,true);
for(const [s,expected] of [['福彩43/23/24个打50',150],['体12！34！56各打5元',15],['福体12、34每个打2倍',80],['福12/12各打0.5米合计1',1]]){
 const x=api.autoCalculateBet(s);assert.equal(x.amount,expected,JSON.stringify({s,x}));assert.equal(x.confident,true);
}
assert.equal(api.autoCalculateBet('福12/34个打20合计41').claimed,41);
let wins=api.scanEntryForDraw({id:'one',record:1,original:text,amount:60},'福彩','478');assert.equal(wins.length,3,JSON.stringify(wins));assert.ok(wins.every(w=>w.stake===20&&w.prize===340),JSON.stringify(wins));
assert.equal(api.scanEntryForDraw({id:'one',record:1,original:text,amount:60},'体彩','478').length,0);
wins=api.scanEntryForDraw({id:'two',record:1,original:'福12/12各打0.5米',amount:1},'福彩','123');assert.equal(wins.length,2);assert.ok(wins.every(w=>w.stake===0.5));
console.log('SLASH_INDIVIDUAL_TWO_CODE passed');
