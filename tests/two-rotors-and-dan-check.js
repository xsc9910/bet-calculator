const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='体 245.154. 组六直一倍 24\n胆 4 五倍 50';
const result=api.autoCalculateBet(text);assert.equal(result.amount,74);assert.equal(result.confident,true);
for(const [original,amount] of [['福123 234组六直选2倍合计48',48],['体彩123.123.组六直各1元12',12],['福体123组六直1倍',24],['体123.456组六直5毛6',6]]){
 const x=api.autoCalculateBet(original);assert.equal(x.amount,amount,JSON.stringify({original,x}));assert.equal(x.confident,true);
}
const entry={id:'t',record:1,original:text,amount:74};const wins=api.scanEntryForDraw(entry,'体彩','425');
assert.equal(wins.length,2,JSON.stringify(wins));assert.ok(wins.some(w=>w.match.includes('转圈')&&w.stake===12&&w.prize===1900));assert.ok(wins.some(w=>w.match.includes('独胆')&&w.stake===50&&w.prize===175));
assert.equal(api.scanEntryForDraw(entry,'体彩','111').length,0);assert.equal(api.scanEntryForDraw(entry,'福彩','425').length,0);
const duplicate='体彩123.123.组六直各1元12';assert.equal(api.scanEntryForDraw({id:'dup',original:duplicate,amount:12},'体彩','321').length,2);
console.log('TWO_ROTORS_AND_DAN passed');
