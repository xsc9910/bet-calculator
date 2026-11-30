const fs = require('fs');
const assert = require('assert/strict');
const element = () => ({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api = Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,lotteryTargets,extractThreeDigitNumbers};')({getItem(){return null},setItem(){}},{getElementById:element,querySelectorAll(){return []},createElement:element},()=>false,{});
const text = `920.092.236.623.056.650.605.279.892.289.456.645.205.510.239
注15，福，单组0.5，一共15`;
const result = api.autoCalculateBet(text);
assert.equal(result.confident,true);
assert.equal(result.amount,15);
assert.equal(result.claimed,15);
assert.deepEqual(api.lotteryTargets(text),['福彩']);
for (const suffix of ['注15','注 15','注:15','15注']) {
  const sample = `123.456.789\n${suffix} 福 单组0.5 一共3`;
  assert.deepEqual(api.extractThreeDigitNumbers(sample), ['123','456','789'], suffix);
  const calculated = api.autoCalculateBet(sample);
  assert.equal(calculated.amount, 3, JSON.stringify({suffix, calculated}));
}
assert.deepEqual(api.extractThreeDigitNumbers('福123 456 2注 单组0.5 合计2'), ['123','456']);
assert.deepEqual(api.extractThreeDigitNumbers('福123.123.456\n注3 单组0.5 合计3'), ['123','123','456']);
console.log('COUNTED_DIRECT_GROUP_USER passed');
