const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='012467打排三。复试组六，五倍共100元';
const original=api.autoCalculateBet(text);assert.deepEqual([original.amount,original.claimed,original.confident],[100,100,true]);
const exampleWins=api.scanEntryForDraw({id:'x',original:text,amount:100},'体彩','012');assert.deepEqual(exampleWins.map(w=>[w.stake,w.prize]),[[50,215],[50,395]],JSON.stringify(exampleWins));
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const selection of ['0123','01234','012467','0123456','01234567','012345678'])for(const play of ['复式组六','组六和复试'])for(const [rate,stake] of [['一倍',10],['2倍',20],['各5元',5]]){
 const input=`${marker}${selection}${play}${rate}`,result=api.autoCalculateBet(input);
 assert.deepEqual([result.amount,result.confident],[2*stake*factor,true],JSON.stringify({input,result}));
 const distinct=api.scanEntryForDraw({id:'x',original:input,amount:result.amount},target,'012');assert.deepEqual(distinct.map(w=>w.stake),[stake,stake],JSON.stringify({input,distinct}));
 const repeated=api.scanEntryForDraw({id:'x',original:input,amount:result.amount},target,'001');assert.deepEqual(repeated.map(w=>w.stake),[stake],JSON.stringify({input,repeated}));
 assert.equal(api.scanEntryForDraw({id:'x',original:input,amount:result.amount},target,'999').length,0);checks++;
}
const mismatch=api.autoCalculateBet(text.replace('共100','共120'));assert.deepEqual([mismatch.amount,mismatch.claimed],[100,120]);
const ten=api.autoCalculateBet('福0123456789复式组六一倍');assert.equal(ten.amount,20);assert.equal(ten.confident,false);
console.log(`FUSHI_GROUP6_ORDER passed=${checks+4}`);
