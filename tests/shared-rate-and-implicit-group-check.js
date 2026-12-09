const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const text=`体
689/3直2组
069
762
278
796
106
523
701
703

01367/50元
共140`;
const result=api.autoCalculateBet(text);assert.deepEqual([result.amount,result.claimed,result.confident],[140,140,true]);
assert.equal(api.scanEntryForDraw({id:'test',original:text,amount:140},'体彩','689').length,2);
assert.equal(api.scanEntryForDraw({id:'test',original:text,amount:140},'体彩','701').length,3);
assert.equal(api.scanEntryForDraw({id:'test',original:text,amount:140},'福彩','701').length,0);
const changed=text.replace('689/3直2组','689/3元直2元组').replace('共140','共95');
assert.deepEqual([api.autoCalculateBet(changed).amount,api.autoCalculateBet(changed).claimed],[95,95]);
assert.equal(api.autoCalculateBet(text.replace('01367/50元','01367/40元')).amount,130);
assert.equal(api.autoCalculateBet(text.replace('01367/50元','013670/50元')).confident,false);
assert.equal(api.autoCalculateBet(text.replace('703\n','703\n未知玩法\n')).confident,false);
console.log('shared rate and implicit group: 8 checks passed');
