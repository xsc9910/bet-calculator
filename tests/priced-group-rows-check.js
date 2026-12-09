const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const original=`福彩3D

组190.192.194.196.198.390.392.394.396.398.计10注，各打3倍，计60米。

组190，390各打10组，计40米。

组650.651.652.653.654.690.691.692.693.694.670.671.672.673.674.计15注，各打5组，计150米。

组650.652.654.690.692.694.计6注，各打10组，计120米。

此单合计370米。`;
const result=api.autoCalculateBet(original);console.log(JSON.stringify(result));assert.deepEqual([result.amount,result.claimed,result.confident],[370,370,true]);
const entry={id:'test',original,amount:370},wins=api.scanEntryForDraw(entry,'福彩','190');
assert.deepEqual(wins.map(x=>x.stake),[6,20]);
assert.deepEqual(api.scanEntryForDraw(entry,'福彩','650').map(x=>x.stake),[10,20]);
assert.equal(api.scanEntryForDraw(entry,'体彩','190').length,0);
assert.equal(api.autoCalculateBet(original.replace('计10注','计11注')).confident,false);
const wrongSubtotal=api.autoCalculateBet(original.replace('计60米','计61米'));assert.equal(wrongSubtotal.amount,370);assert.ok(wrongSubtotal.reasons.some(x=>x.includes('不符')));
assert.equal(api.autoCalculateBet(original.replace('此单合计370米','此单合计360米')).claimed,360);
const variation='体彩\n组123、456各打2倍\n组选123各打3组\n合计14元';
assert.equal(api.autoCalculateBet(variation).amount,14);
assert.deepEqual(api.scanEntryForDraw({id:'test',original:variation,amount:14},'体彩','321').map(x=>x.stake),[4,6]);
console.log('priced group rows: 10 checks passed');
