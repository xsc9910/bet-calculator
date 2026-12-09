const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福彩：复试1379-12379-13789各打200元。
组六1379打800元。
组六12379-13579-01379-13789-123789各打200元。
两码定位*31-*39-*71-*79各打100元。

体彩：两码定位9*3-9*4各打250元。
两码定位93*-94*-73*-74*各打100元。
两码定位9*2-4*3-9*5-9*0各打50元。
两码定位7*2-7*3-7*4-7*5各打50元。

组六03479打100元。`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[4200,'',true]);
const e={id:'t',record:1,original:text,amount:4200};
const welfare=api.scanEntryForDraw(e,'福彩','931'),sports=api.scanEntryForDraw(e,'体彩','931');
assert.equal(welfare.length,10,JSON.stringify(welfare));assert.equal(sports.length,1,JSON.stringify(sports));
assert.equal(welfare.filter(w=>w.match.includes('直选复式')).length,3);assert.equal(welfare.filter(w=>w.match.includes('组六')).length,6);assert.equal(welfare.filter(w=>w.match.includes('二码定位')).length,1);
assert.equal(sports[0].stake,100);assert.ok(sports[0].match.includes('93X'));
assert.equal(api.autoCalculateBet(text+'\n合计4201').claimed,4201);
assert.equal(api.autoCalculateBet(text+'\n独胆3').confident,false);
for(const [line,amount] of [['福两码定位*31-*39-*71-*79各打100元',400],['体彩：两码定位9*3-9*4各打250元。',500],['体两码定位93*-94*-73*-74*各打100元',400]]){
 const result=api.autoCalculateBet(line);assert.equal(result.amount,amount,JSON.stringify({line,result}));assert.equal(result.confident,true);
}
console.log('FU_SPORT_COMPLEX_4200 passed');
