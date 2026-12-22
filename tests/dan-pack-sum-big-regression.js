const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='福，2的胆，50\\\n福，7的胆，70\\\n福，9的胆，200\\\n福，组三，30\\\n福，和值大，100\\\n合计450';
let checks=0;
for(const [marker,factor,target] of [['福',1,'福彩'],['体',1,'体彩'],['福体',2,'福彩']])for(const [category,amount] of [['大',100],['小',80],['单',30],['双',20]]) {
 const total=(350+amount)*factor,input=`${marker}，2的胆，50\n${marker}，7的胆，70\n${marker}，9的胆，200\n${marker}，组三，30\n${marker}，和值${category}，${amount}\n合计${total}`;
 const result=api.autoCalculateBet(input);assert.deepEqual([result.amount,result.claimed,result.confident],[total,total,true],JSON.stringify({input,result}));
 assert.ok(result.reasons.some(reason=>reason.includes(`和值${category}`)),JSON.stringify(result));
 const wins=api.scanEntryForDraw({id:'x',original:input,amount:result.amount},target,'729');assert.deepEqual(wins.map(w=>w.stake),category==='大'||category==='双'?[50,70,200,amount]:[50,70,200]);checks++;
}
assert.deepEqual([api.autoCalculateBet(text).amount,api.autoCalculateBet(text).claimed],[450,450]);
console.log(`DAN_PACK_SUM_CATEGORY passed=${checks+1}`);
