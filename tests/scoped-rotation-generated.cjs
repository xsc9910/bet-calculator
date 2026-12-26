const fs=require('fs'), assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
let count=0;
for(const [first,second,lottery1,lottery2] of [['福','体','福彩','体彩'],['体','福','体彩','福彩']])for(const sep of [' ','.','-','、'])for(const rotate of ['旋转','转圈'])for(const times of [1,2,3,10])for(const stake of [1,5,20]){
  const rows=[`${first}：双飞 12${sep}13 各 ${stake} 米=${2*stake}`,`123${sep}456 ${rotate}${times}倍=${2*6*times*2}`,`${second}：双飞 45${sep}46 各 ${stake} 米=${2*stake}`,`45 两码组三 ${stake} 米=${stake}`,`789 ${rotate}${times}倍=${6*times*2}`];
  const expected=5*stake+36*times, text=rows.join('\n')+`\n合计：${expected}`;
  const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed,result.confident],[expected,expected,true],text);
  const entry={id:'t',original:text,amount:expected};
  assert.deepEqual(api.scanEntryForDraw(entry,lottery1,'123').map(w=>w.stake),[stake,stake,times*2],text);
  assert.deepEqual(api.scanEntryForDraw(entry,lottery2,'123').map(w=>w.stake),[],text);
  assert.deepEqual(api.scanEntryForDraw(entry,lottery2,'445').map(w=>w.stake),[stake,stake],text);
  assert.deepEqual(api.scanEntryForDraw(entry,lottery2,'789').map(w=>w.stake),[times*2],text);
  const mismatch=api.autoCalculateBet(text.replace(`米=${2*stake}`,`米=${2*stake+1}`));
  assert.ok(mismatch.reasons.some(r=>r.includes('不符')),text);
  count++;
}
console.log(`PASS scoped rotations ${count} cases`);
process.exit(0);
