const fs=require('fs');
const assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},append(){},replaceChildren(){},querySelectorAll(){return []}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const cases=[
 ['福123 456一单一组',8],['福一单一组123 456',8],['福123 456单各一倍',4],['福123 456单选各一倍',4],['福单各一倍123 456',4],['福单选各一倍123 456',4],
 ['福123 456单一倍',4],['福单一倍123 456',4],['福123 456单选一倍',4],['福彩单选一倍\n123 456',4],
 ['福123单1米组2米',3],['福123 456单1元组2元',6],['福123单选1元组选2元',3],['福123 456单选各1元',2],
 ['福123一单一组456一单一组',8],['福123一单一组\n456一单一组',8],['福123一单一组\n体456二单一组',10],
 ['福123 456单各一倍\n体789 234单各两倍',12],['福体123 456一单一组',16],['福123 456单1元组2元\n体789单2元组1元',9],
 ['福233 456 237 899 333一单一组\n体232 344 343 444二单一组',44],
 ['福单一倍\n123 456\n体单一倍\n789 234',8],['福123单选2倍456单选一倍',6],
];
for(const [s,expected] of cases){const r=api.autoCalculateBet(s);assert.deepEqual([r.amount,r.confident],[expected,true],s);}
for(const lottery of ['福','体','福体'])for(const play of ['单','单选'])for(const rate of ['一倍','各一倍','2元','各2元'])for(const layout of [0,1,2]){
 const bet=layout===0?`${lottery} ${play}${rate}123 456`:layout===1?`${lottery}${play}${rate}\n123 456`:`${lottery}123 456${play}${rate}`;
 const result=api.autoCalculateBet(bet);assert.deepEqual([result.amount,result.confident],[lottery==='福体'?8:4,true],bet);
 const win=api.scanEntryForDraw({id:'t',original:bet,amount:result.amount},lottery==='体'?'体彩':'福彩','123');
 assert.ok(win.some(w=>w.stake===2),bet);
 assert.equal(api.scanEntryForDraw({id:'t',original:bet,amount:result.amount},lottery==='体'?'体彩':'福彩','132').length,0,bet);
}
for(const [bet,lottery,draw,stakes] of [
 ['福123单选1元组选2元','福彩','123',[1,2]],
 ['福123单选2倍456单选一倍','福彩','123',[4]],
 ['福123单选2倍456单选一倍','福彩','456',[2]],
 ['福单一倍\n123 456\n体单一倍\n789 234','体彩','789',[2]],
 ['福123一单一组\n体456二单一组','体彩','456',[4,2]],
]){const r=api.autoCalculateBet(bet);assert.deepEqual(api.scanEntryForDraw({id:'t',original:bet,amount:r.amount},lottery,draw).map(w=>w.stake),stakes,bet);}
assert.equal(api.scanEntryForDraw({id:'t',original:'福123一单一组\n体456二单一组',amount:10},'福彩','456').length,0);
console.log('PASS direct single aliases, positions, rates, lottery scopes and winnings');
