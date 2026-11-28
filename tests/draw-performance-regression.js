const fs=require('fs'),assert=require('assert/strict');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+`;return {setRows(rows){betEntries=rows;},batchRecordNumber,scanEntryForDraw};`)({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const count=2500,rows=Array.from({length:count},(_,i)=>({id:`perf-${i}`,batchId:i%2?'b':'a',record:i+1,original:'福123一直一组',amount:4}));
api.setRows(rows);
let sortCount=0;const originalSort=Array.prototype.sort;
try {Array.prototype.sort=function(...args){sortCount++;return originalSort.apply(this,args)};for(const row of rows)api.batchRecordNumber(row);} finally {Array.prototype.sort=originalSort;}
assert.ok(sortCount<=2,`expected one sort per batch, got ${sortCount}`);
const start=Date.now();let wins=0;
for(const row of rows){const result=api.scanEntryForDraw(row,'福彩','123');wins+=result.length;}
const elapsed=Date.now()-start;
assert.equal(wins,count*2);assert.equal(api.batchRecordNumber(rows[2498]),1250);
console.log(JSON.stringify({count,wins,elapsedMs:elapsed}));
