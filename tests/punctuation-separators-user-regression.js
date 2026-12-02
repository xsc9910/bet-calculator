const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const cases=[];
for(const sep of ['...','、','，','/','+','|','；','—','～','·','…','（', '）','【','】','！','!','@','#','%','^','&','_','=','？','💠']) {
 cases.push([`福两码定位\n${['*45','*54','*46','*64','*49','*94'].join(sep)} 两倍\n${['48','46','45','69','47'].join(sep)} 飞一倍\n合计170`,170,sep]);
 cases.push([`福 ${['12','34','56'].join(sep)} 双飞各10元 合计30`,30,sep]);
 cases.push([`福 ${['123','456','789'].join(sep)} 直各1元 合计3`,3,sep]);
 cases.push([`福 ${['1234','5678'].join(sep)} 组六各10元 合计20`,20,sep]);
}
cases.push(['福123！234！234一直一组',12,'重复号码']);
cases.push(['福彩胆两倍1/8/9',60,'前置胆码倍数']);
cases.push(['1、2、各10米胆',20,'后置胆码金额']);
let failed=0;for(const [text,amount,sep] of cases){const r=api.autoCalculateBet(text);if(r.amount!==amount||!r.confident){failed++;console.log(JSON.stringify({sep,text,result:r}));}}
console.log(JSON.stringify({total:cases.length,failed}));assert.equal(failed,0);
for(const sep of ['！','|','+','·','…','💠']){
 const source=`福两码定位\n${['*45','*54','*46','*64','*49','*94'].join(sep)} 两倍\n${['48','46','45','69','47'].join(sep)} 飞一倍\n合计170`;
 const wins=api.scanEntryForDraw({id:'p',record:1,original:source,amount:170},'福彩','345');
 assert.deepEqual(wins.map(w=>w.stake).sort((a,b)=>a-b),[10,20],JSON.stringify({sep,wins}));
 const dup=`福123${sep}234${sep}234一直一组`;
 const duplicates=api.scanEntryForDraw({id:'d',record:1,original:dup,amount:12},'福彩','234');
 assert.equal(duplicates.length,4,JSON.stringify({sep,duplicates}));
}
for(const [original,draw,stake,count] of [['福彩胆两倍1/8/9','189',20,3],['1、2、各10米胆','121',10,2]]){
 const wins=api.scanEntryForDraw({id:'a',record:1,original,amount:60},'福彩',draw);
 assert.equal(wins.length,count,JSON.stringify({original,wins}));assert.ok(wins.every(win=>win.stake===stake),JSON.stringify(wins));
}
console.log('SEPARATOR_AND_DAN_WINNING passed');
