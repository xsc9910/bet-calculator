const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const label of ['定位2第','定位2定','定位二第','定位两定'])for(const [rate,stake] of [['10元',10],['2倍',20]]){
 const text=`${marker}，${label}，百位5，十位7，打${rate}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.confident],[stake*factor,true],JSON.stringify({text,result}));
 const wins=api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'570');
 assert.deepEqual(wins.map(w=>w.stake),[stake],JSON.stringify({text,wins}));
 assert.equal(api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'580').length,0);checks++;
}
const text='781\\\n187\\\n福排二直二组\\\n共32',result=api.autoCalculateBet(text);
assert.deepEqual([result.amount,result.claimed,result.confident],[32,32,true],JSON.stringify(result));
for(const lottery of ['福彩','体彩']){
 const wins=api.scanEntryForDraw({id:'x',original:text,amount:32},lottery,'781');assert.deepEqual(wins.map(w=>w.stake),[4,4,4],JSON.stringify({lottery,wins}));
}console.log(`POSITION_FUPAI_DOUBLE passed=${checks+3}`);
