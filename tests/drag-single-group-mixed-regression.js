const fs = require('fs');
const assert = require('assert/strict');
const element = () => ({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api = Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:element,querySelectorAll(){return []},createElement:element},()=>false,{});
const text = `体058一单一组
组六5胆拖06789一倍
组六0125679一倍🈴️24`;
const result = api.autoCalculateBet(text);
assert.equal(result.confident,true);
assert.equal(result.amount,24);
assert.equal(result.claimed,24);
for (const [sample, amount] of [
 ['福123一单一组\n组六7胆拖01234一倍\n组六0123456一倍合计24',24],
 ['体456一单一组\n组三3胆托12456两倍\n组六0123456一倍🈴️34',34],
 ['体456一单一组\n组六7胆拖01234一倍\n组六0123456一倍🈴25',24],
 ['福组六5胆拖06789一倍',10],
 ['福组六5拖06789一倍',10],
]) { const r=api.autoCalculateBet(sample); assert.equal(r.amount,amount,JSON.stringify({sample,r})); assert.equal(r.confident,true,JSON.stringify({sample,r})); }
const entry={id:'test',record:1,original:text,amount:24};
const dragWins=api.scanEntryForDraw(entry,'体彩','506');
assert.ok(dragWins.some(win=>win.match.includes('胆拖')),JSON.stringify(dragWins));
assert.ok(dragWins.some(win=>win.match.includes('七码')||win.match.includes('7码')),JSON.stringify(dragWins));
assert.equal(api.scanEntryForDraw(entry,'福彩','506').length,0);
const missDrag=api.scanEntryForDraw(entry,'体彩','012');
assert.ok(!missDrag.some(win=>win.match.includes('胆拖')),JSON.stringify(missDrag));
console.log('DRAG_SINGLE_GROUP_MIXED passed');
