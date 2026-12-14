const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const cases=[`福单飞
7二700元
9二500元
&#x20;
共计1200元`,`福单飞
0二200元
2二200元
&#x20;
共计400元`];
for(const [text,expected] of cases.map((t,i)=>[t,[1200,400][i]])){const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[expected,expected,true]);}
const scan=(text,lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:1200},lottery,draw);
assert.deepEqual(scan(cases[0],'福彩','779').map(x=>x.stake),[700,500]);
assert.deepEqual(scan(cases[1],'福彩','012').map(x=>x.stake),[200,200]);
assert.equal(scan(cases[0],'体彩','779').length,0);
assert.equal(api.autoCalculateBet(cases[0].replace('9二500元','9二')).confident,false);
assert.equal(api.autoCalculateBet('体单飞\n5=30\n8/40\n合计70').amount,70);
console.log('single fly rows: 7 checks passed');
