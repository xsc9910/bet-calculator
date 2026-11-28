const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text='&#x20;福两码定位\\\n\\*45...\\*54....\\*46....\\*64....\\*49...\\*94....两倍\\\n48.46.45.69.47.飞一倍\\\n合计170';
let checks=0;
for(const [marker,target,factor] of [['福','福彩',1],['体','体彩',1],['福体','福彩',2]])for(const wildcard of ['*','\\*','X'])for(const [positionRate,flyRate,positionStake,flyStake] of [['两倍','一倍',20,10],['一倍','2倍',10,20],['5元','2元',5,2]]){
 const codes=['45','54','46','64','49','94'].map(x=>wildcard+x).join('...'),body=`${marker}两码定位\n${codes}....${positionRate}\n48.46.45.69.47.飞${flyRate}`;
 const total=(6*positionStake+5*flyStake)*factor,result=api.autoCalculateBet(body);
 assert.deepEqual([result.amount,result.confident],[total,true],JSON.stringify({body,result}));
 const wins=api.scanEntryForDraw({id:'x',original:body,amount:total},target,'345');assert.deepEqual(wins.map(w=>w.stake),[positionStake,flyStake],JSON.stringify({body,wins}));checks++;
}
const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed],[170,170]);
const wrong=api.autoCalculateBet(text.replace('合计170','合计180'));assert.deepEqual([wrong.amount,wrong.claimed],[170,180]);
console.log(`WILDCARD_FLY_SECTIONS passed=${checks+2}`);
