const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const separator of ['', ' ','，','\n'])for(const [first,second] of [['2534组六100米','1456组三20米'],['2534组六10倍','1456组三2倍'],['1456组三20元','2534组六100元']]) {
 const text=`${marker}${first}${separator}${second}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.confident],[120*factor,true],JSON.stringify({text,result}));
 for(const [draw,count,stake] of [['253',1,100],['114',1,20],['145',0,0],['223',0,0]]){
  const wins=api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,draw);
  assert.equal(wins.length,count,JSON.stringify({text,draw,wins}));if(count)assert.equal(wins[0].stake,stake,JSON.stringify({text,draw,wins}));
 }checks++;
}
const bare=api.autoCalculateBet('福2534组六100 1456组三20');assert.equal(bare.amount,120,JSON.stringify(bare));
const mixed='福2534组六100米体1456组三20米合计120',result=api.autoCalculateBet(mixed);
assert.deepEqual([result.amount,result.claimed],[120,120],JSON.stringify(result));
for(const [lottery,draw,count] of [['福彩','253',1],['体彩','253',0],['体彩','114',1],['福彩','114',0]])assert.equal(api.scanEntryForDraw({id:'x',original:mixed,amount:120},lottery,draw).length,count);
console.log(`ADJACENT_GROUP_SCOPES passed=${checks+5}`);
