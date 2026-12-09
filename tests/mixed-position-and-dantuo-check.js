const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const first=`福
百023469
十12478
个02479复试1米
体
百34678
十024569
个13479复试1米
合计300`;
const second=`福组0.5米10
500 511 522 533 544 566 577 588 599 550 551 552 553 554 556 557 558 559 258 935
4拖125组六组三5
福直组0.5=20
502 504 506 509 524 526 529 546 549 569 207 204 206 209 274 276 279 246 249 269
直组0.5=20
415 416 417 418 456 457 458 467 468 478 613 615 617 618 635 637 638 657 658 678
福473 478直组一米=4
0跨=5
福组一米=7
834 254 825 854 354 833 813
共计76`;
for(const [text,amount] of [[first,300],[second,76]]){const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[amount,amount,true]);}
const scan=(original,lottery,draw)=>api.scanEntryForDraw({id:'test',original,amount:300},lottery,draw);
assert.equal(scan(first,'福彩','012')[0].stake,1);
assert.equal(scan(first,'体彩','346').length,0);
assert.equal(scan(first,'体彩','304')[0].stake,1);
assert.equal(scan(first,'福彩','314')[0].stake,1);
assert.deepEqual(scan(second,'福彩','502').map(x=>x.stake),[0.5,0.5]);
assert.ok(scan(second,'福彩','412').some(x=>x.stake===5));
assert.ok(scan(second,'福彩','000').some(x=>x.stake===5));
assert.equal(scan(second,'体彩','502').length,0);
assert.equal(api.autoCalculateBet(second.replace('4拖125组六组三5','4拖125组六组三')).confident,false);
assert.equal(api.autoCalculateBet(first.replace('个13479复试1米','个13479')).confident,false);
console.log('mixed position and dantuo: 12 checks passed');
