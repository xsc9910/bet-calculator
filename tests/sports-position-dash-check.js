const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`排三大定位
43*-20米
4*3-20米
49*-20米
4*9-20米`;
const result=api.autoCalculateBet(text);assert.equal(result.amount,80);assert.equal(result.confident,true);
for(const [original,amount] of [
 ['福彩两码定位\n*12:5元\n1*2—2倍\n12*-0.5米\n合计25.5',25.5],
 ['福体大定位\n12*-10\n1*2-20',60],
 ['大定位\n12X-1倍\nX12-5元',15],
 ['体二码定位\n43*-2元\n43*-3元',5],
]){const r=api.autoCalculateBet(original);assert.equal(r.amount,amount,JSON.stringify({original,r}));assert.equal(r.confident,true);}
const e={id:'test',record:1,original:text,amount:80};
const wins=api.scanEntryForDraw(e,'体彩','433');assert.equal(wins.length,2,JSON.stringify(wins));assert.ok(wins.every(win=>win.stake===20&&win.prize===1900));
assert.equal(api.scanEntryForDraw(e,'体彩','123').length,0);
assert.equal(api.scanEntryForDraw(e,'福彩','433').length,0);
const broken=api.autoCalculateBet('体彩大定位\n43*-20米\n49*-');assert.equal(broken.confident,false,JSON.stringify(broken));
assert.equal(api.autoCalculateBet(text+'\n合计81').claimed,81);
console.log('SPORTS_POSITION_DASH passed');
