const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福
641+345+245+342+745
927+732+372+279+729
246+426+756+542+575
595+024+420+934+981
128
直组1米42
744+747
3直3组24
总共计66`;
const r=api.autoCalculateBet(text);console.log(JSON.stringify({amount:r.amount,claimed:r.claimed,confident:r.confident,reasons:r.reasons}));assert.deepEqual([r.amount,r.claimed,r.confident],[66,66,true]);
const scan=(lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:66},lottery,draw);
assert.deepEqual(scan('福彩','744').map(x=>x.stake),[6,6]);
assert.deepEqual(scan('福彩','641').map(x=>x.stake),[1,1]);
assert.equal(scan('体彩','744').length,0);
assert.equal(api.autoCalculateBet(text.replace('总共计66','总共计60')).claimed,60);
assert.equal(api.autoCalculateBet(text.replace('3直3组24','3直组24')).confident,false);
assert.equal(api.autoCalculateBet(text.replace('3直3组24','玩法不详')).confident,false);
console.log('plus rate blocks: 6 checks passed');
