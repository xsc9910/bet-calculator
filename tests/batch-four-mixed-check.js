const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const a='福组三组六02749，各买30元';
const b=Array.from({length:50},(_,i)=>String(i+51).padStart(3,'0')).join(' ')+'体组一倍50注100元';
const c=`福
百0345
十197
个1256
1倍合计96
412 316 315 176 496
5直5组合计100
911 611 211 311 992 292
2直3组合计60
共计256`;
const d='排三：2-4胆拖1357组六各10元';
for(const [text,amount,claimed] of [[a,60,''],[b,100,100],[c,256,256],[d,20,'']]){const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[amount,claimed,true],text);}
const scan=(original,lottery,draw)=>api.scanEntryForDraw({id:'test',original,amount:100},lottery,draw);
assert.deepEqual(scan(a,'福彩','027').map(x=>x.stake),[30]);
assert.deepEqual(scan(a,'福彩','002').map(x=>x.stake),[30]);
assert.deepEqual(scan(b,'体彩','055').map(x=>x.stake),[2]);
assert.deepEqual(scan(c,'福彩','412').map(x=>x.stake),[2,10,10]);
assert.deepEqual(scan(c,'福彩','911').map(x=>x.stake),[4,6]);
assert.deepEqual(scan(d,'体彩','235').map(x=>x.stake),[10]);
assert.deepEqual(scan(d,'体彩','435').map(x=>x.stake),[10]);
assert.equal(scan(d,'体彩','234').length,0);
assert.equal(api.autoCalculateBet(b.replace('50注','49注')).confident,false);
assert.equal(api.autoCalculateBet(c.replace('2直3组合计60','2直组合计60')).confident,false);
console.log('batch four mixed: 14 checks passed');
