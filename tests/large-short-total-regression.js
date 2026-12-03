const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,findConcatenatedSingleNumbers};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const nums=Array.from({length:45},(_,i)=>String(i).padStart(3,'0')).join(' ');
const cases=[
 [`福${nums}一直一组合3590`,180,3590],
 [`福${nums}一直一组\n合2345`,180,2345],
 [`体${nums}直各1元合3590元`,45,3590],
 ['福123 456 789一直一组合123456',12,123456],
 ['福123 456 789一直一组合345',12,345],
 ['福012345组六10元 123一直一组合3590',14,3590],
];
let fail=0;for(const [text,amount,claimed] of cases){const r=api.autoCalculateBet(text);if(r.amount!==amount||r.claimed!==claimed||!r.confident){fail++;console.log(JSON.stringify({text,result:r,expected:[amount,claimed]}));}}
console.log(JSON.stringify({count:cases.length,fail}));assert.equal(fail,0);
for(const [tail,claimed] of [['合3590',3590],['合：2345元',2345],['合123456',123456],['合345',345],['合3590福',3590]]){
 const text=`123 456 789一直一组${tail}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.claimed,result.confident],[12,claimed,true],JSON.stringify({text,result}));
 const wins=api.scanEntryForDraw({id:'t',record:1,original:text,amount:12},'福彩','123');
 assert.equal(wins.length,2,JSON.stringify({text,wins}));assert.ok(wins.every(w=>w.stake===2));
 assert.equal(api.scanEntryForDraw({id:'t',record:1,original:text,amount:12},'福彩','345').length,0);
}
const joined='福123 456 234567 789一直一组合3590';
assert.deepEqual(api.findConcatenatedSingleNumbers(joined).map(item=>item.value),['234567']);
assert.equal(api.autoCalculateBet(joined).confident,false);
console.log('LARGE_SHORT_TOTAL and winning passed');
