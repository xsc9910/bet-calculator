const {spawnSync}=require('child_process'),fs=require('fs'),assert=require('assert/strict');
if(process.argv[2]==='child'){
 const s=Buffer.from(process.argv[3],'base64').toString();const el=()=>({value:'',checked:false,options:[],style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},append(){},replaceChildren(){},querySelectorAll(){return []}});
 const source=fs.readFileSync('app.js','utf8');
 const api=Function('localStorage','document','confirm','navigator',source+';return {autoCalculateBet,calculateActualNoteCount};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
 let start=Date.now();api.calculateActualNoteCount(s);const result=api.autoCalculateBet(s);process.stdout.write(process.env.SHOW_RESULT?JSON.stringify(result):String(Date.now()-start));process.exit(0);
}
const reported='福组三    440   441    442    443   444    445    446    447    448   449    1倍    20';
const full=spawnSync(process.execPath,[__filename,'child',Buffer.from(reported).toString('base64')],{encoding:'utf8',timeout:1800,env:{...process.env,SHOW_RESULT:'1'}});assert.equal(full.status,0);const calculated=JSON.parse(full.stdout);assert.equal(calculated.amount,20);assert.equal(calculated.confident,true);
const examples=process.argv[2]==='reported'?[reported]:['福单选各一倍123 456','福123一单一组456一单一组','福123单选1元组选2元','福123 456单各一倍','福单一倍\n123 456\n体单一倍\n789 234'];
for(const s of examples)for(let i=1;i<=s.length;i++){
 const value=s.slice(0,i),r=spawnSync(process.execPath,[__filename,'child',Buffer.from(value).toString('base64')],{encoding:'utf8',timeout:1800});
 if(r.status!==0){console.log(JSON.stringify({value,error:r.error?.code,status:r.status,stderr:r.stderr}));process.exit(1);}
}
console.log('PASS partial typing');
