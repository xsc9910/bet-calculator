const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,lotteryTargets};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
for(const [item,amount] of [['福123直0.5毛',0.5],['福123 456直组各0.5毛',2],['体123 456组0.5毛',1],['福123直0.5毛组1元',1.5],['福123直选5毛',0.5],['福123直选1毛',0.1],['体123直选0.50毛钱',0.5]]){
 const result=api.autoCalculateBet(item);assert.deepEqual([result.amount,result.confident],[amount,true],item);
}
const scan=(original,lottery,draw)=>api.scanEntryForDraw({id:'test',original,amount:600},lottery,draw);
assert.equal(scan('福123直0.5毛','福彩','123')[0].stake,0.5);
assert.equal(scan('福123 456直组各0.5毛','福彩','123').length,2);
for(const text of ['P3胆6一600','p3胆码6一600元','P 3独胆6一600米']){
 const p3=api.autoCalculateBet(text);assert.deepEqual([p3.amount,p3.confident],[600,true]);assert.deepEqual(api.lotteryTargets(text),['体彩']);
 assert.equal(scan(text,'体彩','163')[0].stake,600);assert.equal(scan(text,'福彩','163').length,0);
}
console.log('half mao and P3 aliases: 21 checks passed');
