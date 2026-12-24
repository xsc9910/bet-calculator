const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
for(const [text,amount,claimed] of [['福459胆各30',90,''],['体1234胆各20元',80,''],['福123胆各2倍',60,''],['福豹子全包二倍合计40',40,40],['福豹子全包10米',10,''],['体豹子全包各1米',10,''],['体豹子全包3倍合计60',60,60]]){const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[amount,claimed,true],text);}
const scan=(original,lottery,draw)=>api.scanEntryForDraw({id:'test',original,amount:90},lottery,draw);
assert.deepEqual(scan('福459胆各30','福彩','459').map(x=>x.stake),[30,30,30]);
assert.equal(scan('福459胆各30','体彩','459').length,0);
assert.equal(scan('福豹子全包二倍合计40','福彩','555')[0].stake,40);
assert.equal(scan('福豹子全包二倍合计40','福彩','555')[0].prize,3200);
assert.equal(scan('福豹子全包二倍合计40','福彩','123').length,0);
console.log('shared dan and leopard pack: 11 checks passed');
