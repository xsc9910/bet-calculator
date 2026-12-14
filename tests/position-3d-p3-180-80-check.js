const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,lotteryTargets};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const a=`&#x20;三地大定位
06*- 30米
0*6- 30米
02*- 30米
0*2- 30米
04*- 30米
0*4- 30米`;
const b=`排三大定位
*93-20米
39*-20米
*92-20米
*90-20米`;
for(const [text,amount,lottery] of [[a,180,'福彩'],[b,80,'体彩'],[a.replace('三地','福彩三地'),180,'福彩'],[a.replace('三地','三弟'),180,'福彩'],[a.replaceAll('*','\\*'),180,'福彩'],[b.replaceAll('*','\\*'),80,'体彩']]){
 const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.confident],[amount,true]);assert.deepEqual(api.lotteryTargets(text),[lottery]);
}
const scan=(original,lottery,draw)=>api.scanEntryForDraw({id:'test',original,amount:180},lottery,draw);
assert.deepEqual(scan(a,'福彩','062').map(x=>x.stake),[30,30]);
assert.equal(scan(a,'体彩','062').length,0);
assert.deepEqual(scan(b,'体彩','393').map(x=>x.stake),[20,20]);
assert.equal(scan(b,'福彩','393').length,0);
assert.equal(api.autoCalculateBet(a.replace('04*- 30米','04*- 未写')).confident,false);
console.log('position 3d p3: 13 checks passed');
