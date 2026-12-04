const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`体2倍
百023十68个14579
百023十14579个68
百68十023个14579
百68十14579个023
百14579十68个023
百14579十023个68`;
const result=api.autoCalculateBet(text);assert.equal(result.amount,720);assert.equal(result.confident,true);
for(const [original,amount] of [
 ['福1倍\n百12十34个56\n百34十56个12',32],
 ['体0.5元\n百01十23个45',4],
 ['福体2倍\n百01十23个45',64],
 ['体2倍\n百00十1个2\n百0十1个2',12],
]) {const r=api.autoCalculateBet(original);assert.equal(r.amount,amount,JSON.stringify({original,r}));assert.equal(r.confident,true);}
assert.equal(api.autoCalculateBet(text+'\n合计721').claimed,721);
const entry={id:'t',record:1,original:text,amount:720};
for(const draw of ['061','016','601','610','160','106']){
 const wins=api.scanEntryForDraw(entry,'体彩',draw);assert.equal(wins.length,1,JSON.stringify({draw,wins}));assert.equal(wins[0].stake,4);assert.equal(wins[0].prize,3800);
}
assert.equal(api.scanEntryForDraw(entry,'体彩','000').length,0);
assert.equal(api.scanEntryForDraw(entry,'福彩','061').length,0);
const dup='体2倍\n百00十1个2\n百0十1个2';
assert.equal(api.scanEntryForDraw({id:'dup',original:dup,amount:12},'体彩','012').length,3);
console.log('SIX_POSITION_PERMUTATIONS passed');
