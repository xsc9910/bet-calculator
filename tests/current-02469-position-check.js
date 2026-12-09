const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='福02469百十个各0.5米合计62.5';const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[62.5,62.5,true]);
for(const [original,amount] of [['体123百位十位个位各1元合计27',27],['福体012百十个各打2倍',216],['福02469百十个每注5毛',62.5],['福012百十个1倍',54]]){
 const x=api.autoCalculateBet(original);assert.equal(x.amount,amount,JSON.stringify({original,x}));assert.equal(x.confident,true);
}
const e={id:'t',record:1,original:text,amount:62.5};const wins=api.scanEntryForDraw(e,'福彩','024');assert.equal(wins.length,1,JSON.stringify(wins));assert.equal(wins[0].stake,0.5);assert.equal(wins[0].prize,475);
assert.equal(api.scanEntryForDraw(e,'福彩','025').length,0);assert.equal(api.scanEntryForDraw(e,'体彩','024').length,0);
assert.equal(api.autoCalculateBet(text.replace('62.5','63')).claimed,63);
console.log('CURRENT_02469_POSITION passed');
