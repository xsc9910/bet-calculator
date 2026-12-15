const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`百位0135789
十位 1236789
个位 2345679
合171.5，福直0.5倍

百：0235689
十：1234589
个：0234679
合171.5，体直0.5倍

福体023479组六各50
合计443`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[786,443,true]);assert.ok(r.reasons[0].includes('不符'));
const scan=(lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:786},lottery,draw);
assert.deepEqual(scan('福彩','023').map(x=>x.stake),[1,50]);assert.deepEqual(scan('体彩','023').map(x=>x.stake),[1,50]);
assert.deepEqual(scan('福彩','123').map(x=>x.stake),[1]);assert.equal(scan('体彩','123').length,0);
const asMoney=text.replaceAll('0.5倍','0.5元');const x=api.autoCalculateBet(asMoney);assert.deepEqual([x.amount,x.claimed],[443,443]);
assert.equal(api.autoCalculateBet(text.replace('体直0.5倍','体直')).confident,false);
console.log('half multiplier position: 8 checks passed');
