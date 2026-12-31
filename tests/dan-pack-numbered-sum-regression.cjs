const assert=require('assert/strict'),fs=require('fs');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},append(){},replaceChildren(){},querySelectorAll(){return []}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const original='福，6的胆，30\\\n福，7的胆，70\\\n福，组三，30\\\n福，和值大，50\\\n福，和值22，20\\\n合计200';
let r=api.autoCalculateBet(original);assert.deepEqual([r.amount,r.claimed,r.confident],[200,200,true]);
const wins=(text,lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:200},lottery,draw);
assert.ok(wins(original,'福彩','859').some(w=>w.stake===20&&/和值/.test(w.playName)));
assert.ok(!wins(original,'福彩','858').some(w=>w.stake===20&&/和值/.test(w.playName)));
assert.equal(wins(original,'体彩','859').length,0);
for(const [row,amount] of [['和值22，20',200],['和值22点 20元',200],['和值22,2倍',200],['和值17：5米',185],['和值0，1倍',190],['和值27，0.5元',180.5]]){
 const input=original.replace('和值22，20',row).replace('合计200',`合计${amount}`);const v=api.autoCalculateBet(input);assert.deepEqual([v.amount,v.claimed,v.confident],[amount,amount,true],input);
}
const mixed='福，6的胆，30\n体，7的胆，70\n体，组三，30\n福，和值大，50\n体，和值22，20\n合计200';
assert.equal(api.autoCalculateBet(mixed).amount,200);assert.ok(wins(mixed,'体彩','859').some(w=>w.stake===20&&/和值/.test(w.playName)));assert.ok(!wins(mixed,'福彩','859').some(w=>w.stake===20&&/和值/.test(w.playName)));
const mismatch=api.autoCalculateBet(original.replace('合计200','合计205'));assert.deepEqual([mismatch.amount,mismatch.claimed],[200,205]);
console.log('PASS dan group pack and numeric sum combinations');
