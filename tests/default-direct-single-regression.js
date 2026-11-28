const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let checks=0;
for(const [marker,target,factor] of [['','福彩',1],['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const sep of [' ','、','\n','-'])for(const [rate,stake] of [['各一倍',2],['各2元',2],['各5米',5],['各0.5元',0.5]]){
 const text=`${marker}123${sep}456${rate}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.confident],[2*stake*factor,true],JSON.stringify({text,result}));
 const wins=api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'123');assert.deepEqual(wins.map(w=>[w.stake,w.prize]),[[stake,stake*950]],JSON.stringify({text,wins}));
 assert.equal(api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,'321').length,0);checks++;
}
assert.equal(api.autoCalculateBet('福123一倍').amount,2);
assert.equal(api.autoCalculateBet('福34569五米').amount,5);
assert.equal(api.scanEntryForDraw({id:'x',original:'福34569五米',amount:5},'福彩','345')[0].match.includes('组六'),true);
assert.equal(api.autoCalculateBet('福123').confident,false);
console.log(`DEFAULT_DIRECT_SINGLE passed=${checks+4}`);
