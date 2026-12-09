const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福：943 463 265 295 293
&#x20;       275 274 286 380 625
&#x20;       715 716 702 708 704
&#x20;       523 445 564 554 594
&#x20;       970 806
各一直一组
01567组六10
03479 组六组三各10
飞39 49各10

体：294 295 495 573 436
&#x20;       493 296 291 298 290
&#x20;       293 292 396 398 297
&#x20;       806 194 256 257 260
各一直一组
24579组六组三各10
01458组六10
飞07 29各10
总264`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[268,264,true]);assert.equal(r.reasons.length,10);
const scan=(lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:268},lottery,draw);
assert.equal(scan('福彩','943').length,5);assert.equal(scan('体彩','943').length,1);
assert.equal(scan('体彩','292').length,4);assert.equal(scan('福彩','292').length,0);
assert.equal(api.autoCalculateBet(text.replace('总264','总268')).claimed,268);
assert.equal(api.autoCalculateBet(text.replace('飞07 29各10','飞07 29')).confident,false);
console.log('fu sports scoped basic group fly: 8 checks passed');
for(const [input,amount] of [['福组六012456789/500',500],['体组三12345/50元',50],['福组六1234/2倍',20]]){const extra=api.autoCalculateBet(input);assert.deepEqual([extra.amount,extra.confident],[amount,true],input);}
const nine={id:'nine',original:'福组六012456789/500',amount:500};
assert.equal(api.scanEntryForDraw(nine,'福彩','012')[0].stake,500);
assert.equal(api.scanEntryForDraw(nine,'福彩','033').length,0);
assert.equal(api.scanEntryForDraw(nine,'体彩','012').length,0);
