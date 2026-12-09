const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福彩
两码25双，飞50元
两码27双，飞50元，
百位7  五十元
胆码7  五十元
十位2  五十元
胆码2  五十元
四码0257组六五十元
体彩
个位3  五十元
两码23  五十元双飞
共计450元`;
const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed,result.confident],[450,450,true]);
const record={id:'test',record:1,original:text,amount:450};
assert.equal(api.scanEntryForDraw(record,'福彩','725').length,7);
assert.equal(api.scanEntryForDraw(record,'体彩','123').length,2);
assert.equal(api.scanEntryForDraw(record,'体彩','456').length,0);
for(const variant of [text.replace(/五十元/g,'50元'),text.replace('双，飞','双飞').replace('五十元双飞','双飞五十元'),text.replace('共计450元','共计440元')]){
  const actual=api.autoCalculateBet(variant);assert.equal(actual.amount,450);assert.equal(actual.confident,true);
}
assert.equal(api.autoCalculateBet(text.replace('两码23  五十元双飞','两码23 未写金额双飞')).confident,false);
console.log('mixed lottery priced items: 8 checks passed');
