const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,extractClaimedAmount,findConcatenatedSingleNumbers};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
for(const [text,expected] of [['总的370',370],['总264',264],['总的：370元',370],['总的 1.5米',1.5],['总的三百七十元',370]])assert.equal(api.extractClaimedAmount(text),expected,text);
for(const [text,total] of [['福123 456一直 总的4',4],['福123 456一直 总的：5元',5],['福123 456一直 总的1234',1234]]){
 const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed,result.confident],[4,total,true],text);
}
assert.equal(api.findConcatenatedSingleNumbers('福123 456一直 总的1234').length,0);
assert.equal(api.findConcatenatedSingleNumbers('福123 456123一直 总的4').length,1);
assert.equal(api.extractClaimedAmount('福123一直 总的10注'),'');
console.log('total-de notation: 10 checks passed');
