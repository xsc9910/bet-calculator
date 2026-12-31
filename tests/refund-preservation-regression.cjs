const fs = require('fs');
const assert = require('assert/strict');
const source = fs.readFileSync('app.js', 'utf8');
const storage = new Map();
const localStorage = { getItem(key) { return storage.get(key) ?? null; }, setItem(key, value) { storage.set(key, String(value)); }, removeItem(key) { storage.delete(key); } };
function createApp() {
  const elements = new Map();
  let copied = '';
  const element = () => {
    let text = '';
    return { value: '', checked: false, options: [], style: {}, className: '', innerHTML: '', children: [],
      classList: { toggle() {}, add() {}, remove() {} }, closest() { return null; },
      get textContent() { return this.children.length ? this.children.map(child => child.textContent).join('') : text; },
      set textContent(value) { text = String(value); this.children = []; },
      replaceChildren() { this.children = []; text = ''; }, append(child) { this.children.push(child); },
      focus() {}, setAttribute() {}, showModal() {}, close() {}, click() {} };
  };
  const get = id => { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); };
  const document = { getElementById: get, querySelectorAll() { return []; }, createElement: element, createTextNode(text) { return {textContent:String(text)}; } };
  const app = Function('localStorage', 'document', 'confirm', 'navigator', `${source}; return {
    seed() { betBatches=[{id:'one',label:'一群'},{id:'two',label:'二群'}];activeBetBatchId='one';currentBetBatchFilter='active';saveBetBatches();localStorage.setItem(ACTIVE_BET_BATCH_KEY,'one');
      betEntries=[{id:'a',batchId:'one',record:1,original:'福123直20元',amount:20},{id:'b',batchId:'one',record:2,original:'福456直10元',amount:10},{id:'c',batchId:'one',record:3,original:'福789直30元',amount:30},{id:'d',batchId:'two',record:4,original:'福456直5元',amount:5}];saveBetEntries();
      saveWinningState([{id:'auto-win-b-福彩-0',sourceBetId:'b',batchId:'one',lottery:'福彩',prize:9500},{id:'auto-win-d-福彩-0',sourceBetId:'d',batchId:'two',lottery:'福彩',prize:4750}]);render(); },
    rows:()=>betEntries, wins:()=>entries, terms:filter=>betFormulaTerms(entriesForBetBatch(filter)), summary:batchSummary, scan:scanEntryForDraw, render,
    historicalRefund() { betEntries=betEntries.map(entry=>entry.id==='b'?{...entry,refunded:true}:entry);saveBetEntries();saveWinningState(entries.filter(entry=>entry.sourceBetId!=='b'));render(); },
    renderFormula(rows, target) { const terms=betFormulaTerms(rows); renderComparedFormula(target,terms,sumMoney(terms),new Set(),false,betFormulaRefundStarts(rows)); },
    labels:betFormulaWithRefundLabels, parse:parseStandaloneFormula
  };`)(localStorage, document, () => true, { clipboard: { writeText(value) { copied=value; return Promise.resolve(); } } });
  return { app, get, copied:()=>copied };
}
const oldTimeout = global.setTimeout; global.setTimeout = fn => { fn(); return 0; };
try {
  const first = createApp(); first.app.seed();
  first.app.historicalRefund();
  assert.deepEqual(first.app.rows().map(row=>row.id), ['a','b','c','d']);
  assert.deepEqual(first.app.rows().map(row=>row.record), [1,2,3,4]);
  assert.equal(first.app.rows()[1].refunded, true);
  assert.deepEqual(first.app.terms('one'), [20,10,-10,30]);
  assert.deepEqual(first.app.terms('two'), [5]);
  assert.deepEqual(first.app.summary('one'), {count:3,total:50});
  assert.deepEqual(first.app.summary('two'), {count:1,total:5});
  assert.deepEqual(first.app.wins().map(win=>win.sourceBetId), ['d']);
  assert.equal(first.app.scan(first.app.rows()[1], '福彩', '456').length, 0);
  assert.match(first.get('betPreviewList').innerHTML, /已退/);
  assert.match(first.get('betLedgerBody').innerHTML, /已退/);
  assert.equal(first.get('betFormulaText').textContent, '20+10-10+30=50');
  assert.equal(first.get('betFormulaText').children.filter(child=>child.className==='formula-refund').length, 1);
  first.get('copyBetFormula').onclick();
  assert.equal(first.get('dialogBetFormula').textContent, '20+10-10+30=50');
  assert.equal(first.get('dialogBetFormula').children.find(child=>child.className==='formula-refund').textContent, '+10-10');
  first.get('copyBetFormulaConfirm').onclick();
  assert.equal(first.copied(), '20+10-10退+30=50');
  const marked=first.app.parse(first.copied());
  assert.deepEqual(marked.terms, [20,10,-10,30]);
  assert.deepEqual(marked.refundStarts, [1]);
  assert.equal(marked.total,50);
  assert.equal(marked.raw.slice(marked.refundRanges[0].start,marked.refundRanges[0].end),'+10-10退');
  assert.deepEqual(first.app.parse('20+10-10【退单】+30=50').refundStarts,[1]);
  assert.deepEqual(first.app.parse('4-4退+7-7退+3=3').refundStarts,[0,2]);
  assert.deepEqual(first.app.parse('4-4【退单】+7-7【退单】+3=3').refundStarts,[0,2]);
  assert.ok(first.app.parse('20+10-9【退单】=21').error);
  assert.ok(first.app.parse('20【退单】=20').error);
  assert.ok(first.app.parse('20=20【退单】').error);
  assert.deepEqual(first.app.parse('20+10-10+30=50').refundStarts,[]);
  let seed=94121;
  const random=()=>{seed=(seed*48271)%2147483647;return seed;};
  for(let trial=0;trial<1000;trial++){
    const rows=Array.from({length:1+random()%20},()=>({amount:((random()%40001)-20000)/100,refunded:random()%3===0}));
    const copied=first.app.labels(rows),parsed=first.app.parse(copied),plain=first.app.parse(copied.replace(/退/g,''));
    const expected=rows.reduce((sum,row)=>sum+(row.refunded?0:Math.round(row.amount*100)),0)/100;
    assert.ok(!parsed.error,JSON.stringify({rows,copied,parsed}));
    assert.equal(parsed.total,expected,JSON.stringify({rows,copied,parsed}));
    assert.equal(parsed.declaredTotal,expected,JSON.stringify({rows,copied,parsed}));
    assert.equal(plain.total,expected,JSON.stringify({rows,copied,plain}));
    assert.equal(parsed.refundStarts.length,rows.filter(row=>row.refunded).length);
  }
  const longRows=Array.from({length:1000},(_,index)=>({amount:(index%997+1)/100,refunded:index%2===0}));
  const longCopy=first.app.labels(longRows),longParsed=first.app.parse(longCopy);
  assert.ok(!longParsed.error);
  assert.equal(longParsed.refundStarts.length,500);
  assert.equal(longParsed.total,longRows.reduce((sum,row)=>sum+(row.refunded?0:Math.round(row.amount*100)),0)/100);
  assert.equal(longParsed.declaredTotal,longParsed.total);
  first.get('externalBetFormula').value='20+10-10+30=50';
  first.get('compareBetFormula').onclick();
  assert.match(first.get('betCompareResult').textContent, /总金额一致/);
  assert.equal(first.get('dialogBetFormula').children.filter(child=>child.className==='formula-refund').length, 1);
  first.get('externalBetFormula').value=first.copied();
  first.get('compareBetFormula').onclick();
  assert.match(first.get('betCompareResult').textContent,/总金额一致/);
  assert.equal(first.get('externalFormulaPreview').children.filter(child=>child.className==='formula-refund').length,1);
  first.get('standaloneCurrentFormula').value=first.copied();
  first.get('standaloneExternalFormula').value='20+10-10+30=50';
  first.get('standaloneCurrentFormula').oninput({inputType:'insertFromPaste'});
  assert.equal(first.get('standaloneCurrentPreview').children.filter(child=>child.className==='refund-annotation').length,1);
  first.get('runStandaloneCompare').onclick();
  assert.match(first.get('standaloneCompareResult').textContent,/总金额一致/);
  assert.equal(first.get('standaloneCurrentPreview').children.filter(child=>child.className==='refund-annotation').length,1);
  const edge=first.get('edgeFormula');
  first.app.renderFormula([{amount:4,refunded:true},{amount:7,refunded:true},{amount:3}],edge);
  assert.equal(edge.textContent, '4-4+7-7+3=3');
  assert.deepEqual(edge.children.filter(child=>child.className==='formula-refund').map(child=>child.textContent), ['4-4','+7-7']);
  const reloaded=createApp(); reloaded.app.render();
  assert.deepEqual(reloaded.app.rows().map(row=>row.id),['a','c','d']);
  assert.deepEqual(reloaded.app.terms('one'), [20,30]);
  assert.equal(reloaded.get('betFormulaText').textContent, '20+30=50');
  const removed=createApp(); removed.app.seed();
  const choose=()=>removed.get('betPreviewList').onclick({target:{closest:selector=>selector==='.preview-refund'?{dataset:{id:'b',record:'2'}}:null}});
  choose();
  assert.deepEqual(removed.app.rows().map(row=>row.id),['a','c','d']);
  assert.deepEqual(removed.app.rows().map(row=>row.record),[1,2,3]);
  assert.deepEqual(removed.app.terms('one'),[20,30]);
  assert.deepEqual(removed.app.summary('one'),{count:2,total:50});
  assert.deepEqual(removed.app.summary('two'),{count:1,total:5});
  assert.deepEqual(removed.app.wins().map(win=>win.sourceBetId),['d']);
  assert.equal(removed.get('betFormulaText').textContent,'20+30=50');
  const removedReload=createApp(); removedReload.app.render();
  assert.deepEqual(removedReload.app.rows().map(row=>row.id),['a','c','d']);
  assert.deepEqual(removedReload.app.wins().map(win=>win.sourceBetId),['d']);
  console.log('PASS refund preserves order, batches, formula, winnings and reload');
} finally { global.setTimeout = oldTimeout; }
