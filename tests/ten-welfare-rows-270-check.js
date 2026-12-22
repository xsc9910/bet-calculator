const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,parseRepeatedBasicBlocks,normalizeAuditNotation};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`福
010 011 050 055 060 066 090 099 454 455 755 757
直 1米组2米合计12*3=36
福
090 099
直 1米组2米合计6
福
121 122 131 133 522 525 533 535 722 727 733 737 822 828 833 838 922 929 933 939
直组5毛合计20
福
131 133  933 939
直1米组2米合计12
福
131 133 533 535 733 737 822 828 833 838 922 929 933 939
直1米组1米合计14*2=28
福
&#x20;533 535 733 737  833 838 922 929 933 939
直1米组1米合计20
福
027 028 037 038 427 428 437 438
直1米组2米合计24
福
027 037 038 427 437 438

&#x20;922 929 933 939

直1米组2米合计30
福
121 122 123 125 126 128 129 132 138 139 621 625  921 925  931 935
直组1米合计16*2=32
福
207 247 307 308
直1米组2米合计12
合计12+32+18+32+30+24+20+28+12+20+6+36=270`;
const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[220,270,true]);assert.equal(r.reasons.filter(reason => /^第\d+段/.test(reason)).length,10);assert.match(r.reasons.at(-1),/多列了 18元、32元/);
const wins=api.scanEntryForDraw({id:'test',original:text,amount:220},'福彩','131');
assert.deepEqual(wins.map(x=>x.stake),[0.5,0.5,1,2,1,1]);
assert.equal(api.scanEntryForDraw({id:'test',original:text,amount:220},'体彩','131').length,0);
assert.equal(api.autoCalculateBet(text.replace('合计12+32+18+32+30+24+20+28+12+20+6+36=270','合计220')).claimed,220);
assert.equal(api.autoCalculateBet(text.replace('直组5毛合计20','未写玩法合计20')).confident,false);
console.log('ten welfare rows: 6 checks passed');
