const fs=require('fs'),assert=require('assert/strict');const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,lotteryTargets};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const cases=['123一直一组','123 456直一倍','34569五米','43/23/24双飞各打50','和值\n26\n27\n各1倍','1定码\n十位3各5倍','定胆7打20元','3拖12456组六10元','012345组六2倍','跨1各10元'];
let checks=0;
for(const body of cases){
 const actual=api.autoCalculateBet(body),expected=api.autoCalculateBet(`福 ${body}`);
 assert.equal(expected.confident,true,JSON.stringify({body,expected}));
 assert.deepEqual([actual.amount,actual.confident],[expected.amount,expected.confident],JSON.stringify({body,actual,expected}));
 assert.deepEqual(api.lotteryTargets(body),['福彩']);
 for(const draw of ['123','345','432','713']) {
  const actualWins=api.scanEntryForDraw({id:'x',original:body,amount:actual.amount},'福彩',draw),expectedWins=api.scanEntryForDraw({id:'x',original:`福 ${body}`,amount:expected.amount},'福彩',draw);
  assert.deepEqual(actualWins.map(w=>[w.match,w.stake,w.prize]),expectedWins.map(w=>[w.match,w.stake,w.prize]),JSON.stringify({body,draw,actualWins,expectedWins}));
  assert.equal(api.scanEntryForDraw({id:'x',original:body,amount:actual.amount},'体彩',draw).length,0,JSON.stringify({body,draw}));
 }checks++;
}
console.log(`DEFAULT_WELFARE passed=${checks}`);
