const fs=require('fs'),assert=require('assert/strict');
const elements=new Map();
const el=()=>({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const get=id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id);};
const storage=new Map([['lottery-bet-batches-v1',JSON.stringify([{id:'a',label:'第一批'},{id:'b',label:'第二批'}])],['lottery-active-batch-v1','a']]);let failStorage=false;
const localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>{if(failStorage&&key==='lottery-checker-v1')throw new Error('simulated storage failure');storage.set(key,value)}};
const app=Function('localStorage','document','confirm','navigator','setTimeout',fs.readFileSync('app.js','utf8')+`;return {
  setRows(rows){betEntries=rows;},setWins(rows){entries=rows;},wins(){return entries;},async:rebuildWinningEntriesResponsive,scan:scanEntryForDraw,
  draws:()=>batchDraws,shared:()=>sharedDraws,load:loadWinningState,select(id){winningBatchFilter=id;render();},
  record:batchRecordNumber,save:saveBetEntries
};`)(localStorage,{getElementById:get,querySelectorAll(){return []},createElement:el},()=>false,{},setTimeout);
async function main(){
 const samples=['福123一直一组','体123一直一组','福体345直2元组1元','福胆码1 10元','福12345组六10元'];
 const rows=Array.from({length:350},(_,i)=>({id:`p-${i}`,batchId:i%2?'b':'a',record:i+1,original:samples[i%samples.length],amount:10}));
 const manual={id:'manual-keep',batchId:'a',lottery:'福彩',match:'手动',stake:1,prize:2};
 app.setRows(rows);get('welfareDraw').value='123';get('sportsDraw').value='123';
 const draws={福彩:'123',体彩:'123'};
 const previousBatchWin={id:'auto-win-old-b',batchId:'b',lottery:'体彩',match:'另一批',stake:1,prize:7};
 const initial=[manual,previousBatchWin];
 const expectedWins=rows.filter(row=>row.batchId==='a').flatMap(row=>['福彩','体彩'].flatMap(lottery=>app.scan(row,lottery,draws[lottery])));
 const expectedCount=expectedWins.length,expected=JSON.stringify([...initial,...expectedWins]);
 app.setWins(initial);let yielded=false;setTimeout(()=>{yielded=true},0);const progress=[];
 const actualCount=await app.async({福彩:'123',体彩:'123'},(n,total)=>progress.push([n,total]));
 assert.equal(actualCount,expectedCount);assert.equal(JSON.stringify(app.wins()),expected);assert.ok(yielded);assert.ok(progress.length>1);assert.equal(app.wins()[0].id,'manual-keep');
 const repeated=await app.async({福彩:'123',体彩:'123'});assert.equal(repeated,expectedCount);assert.equal(JSON.stringify(app.wins()),expected);
 assert.ok(progress.every(([,total])=>total===175));
 assert.deepEqual(app.draws().a,draws);
 app.select('b');
 assert.equal(get('formulaText').textContent,'7=7');
 assert.equal(get('welfareDraw').value,'123');
 assert.equal(get('sportsDraw').value,'123');
 get('welfareDraw').value='345';
 get('sportsDraw').value='';
 const countB=await app.async({福彩:'345',体彩:''});
 assert.ok(countB>0);
 const batchBWins=app.wins().filter(win=>win.batchId==='b');
 assert.ok(batchBWins.includes(previousBatchWin));
 app.select('a');
 assert.equal(get('welfareDraw').value,'345');
 assert.equal(get('sportsDraw').value,'');
 assert.deepEqual(app.load().sharedDraws,{福彩:'345',体彩:''});
 assert.deepEqual(app.draws().a,draws);
 get('welfareDraw').value='234';get('sportsDraw').value='';
 await app.async({福彩:'234',体彩:''});
 assert.deepEqual(app.draws().a,{福彩:'234',体彩:'123'});
 assert.deepEqual(app.wins().filter(win=>win.batchId==='b'),batchBWins);
 assert.deepEqual(app.wins().filter(win=>win.batchId==='a'&&win.lottery==='体彩'),expectedWins.filter(win=>win.lottery==='体彩'));
 get('welfareDraw').value='123';
 get('sportsDraw').value='123';app.setWins(JSON.parse(expected));
 const previous=JSON.stringify(app.wins()),persisted=new Map(storage);let changed=false;
 const aborted=await app.async({福彩:'123',体彩:'123'},()=>{if(!changed){changed=true;setTimeout(()=>app.setRows(rows.slice(1)),0);}});
 assert.equal(aborted,null);assert.equal(JSON.stringify(app.wins()),previous);assert.deepEqual([...storage],[...persisted]);
 app.setRows(rows);changed=false;
 const changedDraw=await app.async({福彩:'123',体彩:'123'},()=>{if(!changed){changed=true;setTimeout(()=>{get('welfareDraw').value='234'},0);}});
 assert.equal(changedDraw,null);assert.equal(JSON.stringify(app.wins()),previous);assert.deepEqual([...storage],[...persisted]);
 get('welfareDraw').value='123';changed=false;
 const changedBatch=await app.async({福彩:'123',体彩:'123'},()=>{if(!changed){changed=true;setTimeout(()=>app.select('b'),0);}});
 assert.equal(changedBatch,null);assert.equal(JSON.stringify(app.wins()),previous);assert.deepEqual([...storage],[...persisted]);
 app.select('a');
 get('welfareDraw').value='123';failStorage=true;
 await assert.rejects(app.async({福彩:'123',体彩:'123'}),/simulated storage failure/);
 assert.equal(JSON.stringify(app.wins()),previous);assert.deepEqual([...storage],[...persisted]);failStorage=false;
 app.setRows(rows);assert.equal(app.record(rows[4]),3);app.setRows(rows.slice(4));assert.equal(app.record(rows[4]),1);
 console.log(`RESPONSIVE_DRAW passed rows=${rows.length} wins=${actualCount}`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
