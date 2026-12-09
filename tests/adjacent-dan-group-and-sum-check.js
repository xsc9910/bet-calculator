const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const entries=[['589-598-895-859-958-985福单1米组0.5合计9',9],['3D\n和值各2倍\n13\n14\n15\n16\n17合计100',100]];
let failures=0;for(const [text,amount] of entries){const r=api.autoCalculateBet(text);console.log(JSON.stringify({text,result:r}));try{assert.deepEqual([r.amount,r.claimed,r.confident],[amount,amount,true]);}catch(e){failures++;}}assert.equal(failures,0);
let wins=api.scanEntryForDraw({id:'a',record:1,original:entries[0][0],amount:9},'福彩','589');assert.equal(wins.length,7,JSON.stringify(wins));assert.equal(wins.filter(w=>w.stake===1).length,1);assert.equal(wins.filter(w=>w.stake===0.5).length,6);
wins=api.scanEntryForDraw({id:'b',record:1,original:entries[1][0],amount:100},'福彩','445');assert.equal(wins.length,1,JSON.stringify(wins));assert.equal(wins[0].stake,20);assert.equal(wins[0].prize,230);
