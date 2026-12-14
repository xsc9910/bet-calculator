const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const separators=['!','！','|','｜',';','；',':','：','×','*','—','～','·','…','、','/','+','💠',' / ',' - ','#','%','@','^','&','_','（','）','【','】','？'];
const cases=[];
for(const sep of separators){
 cases.push([`福123${sep}456${sep}789直各1元合计3`,3,sep,'single']);
 cases.push([`福12${sep}34${sep}56双飞各10元合计30`,30,sep,'fly']);
 cases.push([`福1234${sep}5678组六各10元合计20`,20,sep,'group']);
 cases.push([`福两码定位\n*45${sep}*54${sep}*46两倍合计60`,60,sep,'position']);
 cases.push([`福直选各1元 ${['123','456','789'].join(sep)} 合计3`,3,sep,'single-prefix']);
 cases.push([`体组六 ${['1234','5678'].join(sep)} 各10元合计20`,20,sep,'group-prefix']);
}
const failures=[];
for(const [text,amount,sep,type] of cases){const r=api.autoCalculateBet(text);if(r.amount!==amount||!r.confident)failures.push({sep,type,amount:r.amount,confident:r.confident,reasons:r.reasons});}
console.log(JSON.stringify({count:cases.length,failures}));if(process.argv.includes('--assert'))assert.equal(failures.length,0);
for(const [original,lottery,draw,expected] of [
 ['福12*34*56双飞各10元合计30','福彩','123',[10]],
 ['福两码定位\n*45**54**46两倍合计60','福彩','345',[20]],
 ['福两码定位\n*45 - *54 - *46两倍合计60','福彩','345',[20]],
 ['福123*234*234一直一组','福彩','234',[2,2,2,2]]
]){const wins=api.scanEntryForDraw({id:'test',original,amount:60},lottery,draw);assert.deepEqual(wins.map(x=>x.stake),expected,original);}
for(const [text,amount] of [['福123直0.5元组1元',1.5],['福123直1元组2元合计1+2=3',3],['福123+456直各1元合计2',2]]){
 const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.confident],[amount,true],text);
}
console.log('separator winning and arithmetic checks passed');
