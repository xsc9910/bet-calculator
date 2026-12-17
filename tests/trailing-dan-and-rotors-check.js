const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const a='独胆4、100，独胆5，50福';
const b=`体 4569 组六直一倍 48
459 组六直一倍 12
25 组三直一倍 12
共72`;
const c=`福47-07-49组六组三各5米共30
&#x20;447 474-492-490 470-670-747 774一米直组共16
合计46`;
for(const [text,amount,claimed,confidence] of [[a,150,'',true],[b,72,72,true],[c,46,46,true]]){const r=api.autoCalculateBet(text);assert.deepEqual([r.amount,r.claimed,r.confident],[amount,claimed,confidence]);}
const scan=(text,lottery,draw)=>api.scanEntryForDraw({id:'test',original:text,amount:150},lottery,draw);
assert.deepEqual(scan(a,'福彩','445').map(x=>x.stake),[100,50]);assert.equal(scan(a,'体彩','445').length,0);
assert.deepEqual(scan(b,'体彩','459').map(x=>x.stake),[48,12]);assert.deepEqual(scan(b,'体彩','255').map(x=>x.stake),[12]);
assert.equal(scan(b,'福彩','459').length,0);assert.equal(api.autoCalculateBet(b.replace('25 组三直一倍 12','25 组三直 12')).confident,false);
assert.deepEqual(scan(c,'福彩','147').map(win=>[win.match,win.stake,win.prize]), [['双飞：47',5,85]]);
assert.deepEqual(scan(c,'福彩','447').map(win=>[win.match,win.stake,win.prize]), [
  ['双飞：47',5,85], ['两码组三：47',5,775], ['直选：447',1,950], ['组三单式：447',1,310], ['组三单式：474',1,310]
]);
assert.equal(scan(c,'体彩','447').length,0);
console.log('trailing dan and rotors: 12 checks passed');
