const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const label of ['1定码','一 定码'])for(const [position,draw,miss] of [['百位','312','132'],['十位','132','312'],['个位','123','132']])for(const [rate,stake] of [['5倍',50],['2倍',20],['5元',5]]) {
 const text=`${marker}\\\n${label}\\\n${position} 3各${rate}`,result=api.autoCalculateBet(text);
 assert.deepEqual([result.amount,result.confident],[stake*factor,true],JSON.stringify({text,result}));
 const wins=api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,draw);assert.deepEqual(wins.map(w=>w.stake),[stake],JSON.stringify({text,wins}));
 assert.equal(api.scanEntryForDraw({id:'x',original:text,amount:result.amount},target,miss).length,0);checks++;
}
const two=api.autoCalculateBet('福\n2定码\n百位8\n个位69 2倍');assert.equal(two.amount,40,JSON.stringify(two));
console.log(`SINGLE_POSITION_MULTILINE passed=${checks+1}`);
