const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,normalizeShortClaimedTotals};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const separator of ['',' ','\n'])for(const [amount,unit] of [[345,''],[4,'元'],[123.5,'米'],[999,'块']]) {
 const text=`${marker}123一直一组${separator}合${amount}${unit}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.claimed,result.confident],[4*factor,amount,true],JSON.stringify({text,result}));
 assert.equal(api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'345').length,0,JSON.stringify({text}));
 const wins=api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'123');assert.deepEqual(wins.map(w=>w.stake),[2,2],JSON.stringify({text,wins}));checks++;
}
for(const text of ['合买345','福和值合345倍','合345号'])assert.equal(api.normalizeShortClaimedTotals(text),text);
const result=api.autoCalculateBet('福345一直一组合8');assert.deepEqual([result.amount,result.claimed],[4,8]);
assert.equal(api.scanEntryForDraw({id:'x',original:'福345一直一组合8',amount:4},'福彩','345').length,2);
for(const text of ['123一直一组合345福','&#x20;福123一直一组 合345']){const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed],[4,345],JSON.stringify({text,result}));}
console.log(`SHORT_TOTAL passed=${checks+5}`);
