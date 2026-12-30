const assert = require('node:assert/strict');
const fs = require('fs');

const source = fs.readFileSync('app.js', 'utf8');
const elements = new Map();
const element = () => ({
  value: '', checked: false, options: [], style: {}, className: '', textContent: '', innerHTML: '',
  classList: { toggle() {}, add() {}, remove() {} }, closest() { return null; }, replaceChildren() {},
  append() {}, focus() {}, setAttribute() {}, showModal() {}, close() {}, click() {}
});
const get = id => {
  if (!elements.has(id)) elements.set(id, element());
  return elements.get(id);
};
const documentMock = {
  getElementById: get,
  querySelectorAll() { return []; },
  createElement() { return element(); }
};
const localStorageMock = { getItem() { return null; }, setItem() {} };
const originalSetTimeout = global.setTimeout;
global.setTimeout = callback => { callback(); return 0; };

try {
  let confirmRefund = false;
  const app = Function('localStorage', 'document', 'confirm', 'navigator',
    `${source}; return { entries: () => betEntries, preview: () => multiPreview, split: splitMultiBetMessages, switchTab, createBetBatch, submitCurrentBetFromCtrl, betFormulaTerms, scanEntryForDraw, batchSummary };`
  )(localStorageMock, documentMock, () => confirmRefund, { clipboard: { writeText() {} } });

  assert.deepEqual(app.split('福111直1元\n体222直2元\n福333直3元').map(row=>row.body), ['福111直1元','体222直2元','福333直3元']);
  assert.equal(app.split('福\n123\n直1元').length, 1);
  const sharedPlay = '福\n122 344 345 345 678 567\n一直一组';
  for (const lineMode of [false, true]) {
    assert.deepEqual(app.split(sharedPlay, lineMode).map(row => row.body), [sharedPlay]);
  }
  assert.deepEqual(app.split(`福111直1元\n${sharedPlay}\n体222直2元`, true).map(row => row.body),
    ['福111直1元', sharedPlay, '体222直2元']);
  const text = '福123 456直组各一倍';
  get('autoMode').checked = false;
  get('rawBetText').value = text;
  get('rawBetText').onpaste();
  if (get('calculatedBetAmount').value !== 8 || app.entries().length !== 0) {
    throw new Error('关闭自动计算后，粘贴应仅试算，不应自动记录');
  }

  get('autoCalculate').onclick();
  if (app.entries().length !== 1 || app.entries()[0].amount !== 8) {
    throw new Error('点击计算并记录后，应写入试算金额');
  }
  const previewSearch = get('betPreviewSearchInput');
  const clearPreviewSearch = get('clearBetPreviewSearch');
  previewSearch.value = '无匹配记录';
  previewSearch.oninput();
  assert.equal(clearPreviewSearch.disabled, false);
  assert.ok(!get('betPreviewList').innerHTML.includes(text));
  clearPreviewSearch.onclick();
  assert.equal(previewSearch.value, '');
  assert.equal(clearPreviewSearch.disabled, true);
  assert.match(get('betPreviewList').innerHTML, /福123 456直组各一倍/);
  assert.equal(app.entries().length, 1);
  console.log('PASS 关闭自动计算后仅试算，点击后记录');
  get('multiEntryTab').onclick();
  const multiInput = get('multiBetText');
  multiInput.value = '福111直1元\n\n体222直2元\n\n福333直3元';
  multiInput.oninput();
  assert.equal(get('multiBetSummary').textContent, '尚未拆分');
  get('parseMultiBets').onclick();
  assert.match(get('multiBetSummary').textContent, /拆出3条/);
  const verifyOrder = () => {
    const preview = get('betPreviewList').innerHTML;
    assert.match(preview, /第3条[\s\S]*福333直3元[\s\S]*第2条[\s\S]*体222直2元[\s\S]*第1条[\s\S]*福111直1元/);
    assert.ok(preview.indexOf('福333直3元') < preview.indexOf(text), '最新试算放在旧记录上方');
    assert.equal(preview.match(/福111直1元/g).length, 1);
    assert.equal(preview.match(/体222直2元/g).length, 1);
    return preview;
  };
  assert.match(verifyOrder(), /待记录/);
  assert.equal(app.entries().length, 1);
  assert.equal(multiInput.value, '');
  app.preview()[1].selected = false;
  get('recordMultiBets').onclick();
  assert.deepEqual(app.entries().slice(1).map(entry => entry.original), ['福111直1元', '福333直3元']);
  app.preview()[1].selected = true;
  get('recordMultiBets').onclick();
  assert.deepEqual(app.entries().slice(1).map(entry => [entry.record, entry.original]), [
    [2, '福111直1元'], [3, '体222直2元'], [4, '福333直3元']
  ]);
  assert.match(verifyOrder(), /已记录/);
  get('multiAutoMode').checked = false;
  get('multiAutoMode').onchange();
  multiInput.value = '福444直1元';
  multiInput.oninput();
  assert.equal(get('multiBetSummary').textContent, '尚未拆分');
  get('parseMultiBets').onclick();
  assert.equal(multiInput.value, '');
  assert.match(get('betPreviewList').innerHTML, /福444直1元/);
  assert.equal(app.entries().length, 4);
  assert.equal(get('autoMode').checked, false);
  get('recordMultiBets').onclick();
  get('autoEntryTab').onclick();
  assert.match(get('betPreviewList').innerHTML, /福444直1元[\s\S]*福333直3元[\s\S]*体222直2元[\s\S]*福111直1元/);
  assert.equal(new Set(app.entries().slice(1, 4).map(entry => entry.multiGroupId)).size, 1);
  assert.notEqual(app.entries()[4].multiGroupId, app.entries()[3].multiGroupId);
  get('multiEntryTab').onclick();
  get('multiAutoMode').checked = true;
  get('multiAutoMode').onchange();
  const pasted = '福555直1元\n\n体666直2元合计9元\n\n福直不详\n\n福777直3元';
  multiInput.value = pasted;
  multiInput.oninput({inputType:'insertFromPaste'});
  assert.equal(multiInput.value, '体666直2元合计9元\n\n福直不详');
  assert.deepEqual(app.entries().slice(5).map(entry => entry.original), ['福555直1元','福777直3元']);
  assert.deepEqual(app.preview().map(item => item.recorded), [true,false,false,true]);
  assert.match(get('betPreviewList').innerHTML, /福777直3元[\s\S]*福直不详[\s\S]*体666直2元合计9元[\s\S]*福555直1元/);
  multiInput.value = '体666直2元合计2元\n\n福776直1元';
  multiInput.oninput({inputType:'insertText'});
  get('parseMultiBets').onclick();
  assert.deepEqual(app.entries().slice(5).map(entry => entry.original), ['福555直1元','体666直2元合计2元','福776直1元','福777直3元']);
  multiInput.value = '福888直1元';
  multiInput.oninput({inputType:'insertText'});
  assert.equal(app.entries().length, 9, '键入时只试算');
  multiInput.value = '福901直1元\n\n体902直2元合计9元\n\n福903直3元';
  multiInput.oninput({inputType:'insertFromPaste'});
  multiInput.value = '体902直2元合计2元';
  get('parseMultiBets').onclick();
  assert.deepEqual(app.entries().slice(-3).map(entry => entry.original), ['福901直1元','体902直2元合计2元','福903直3元']);
  assert.match(get('betPreviewList').innerHTML, /福903直3元[\s\S]*体902直2元合计2元[\s\S]*福901直1元/);
  let clearPreview;
  global.setTimeout = (callback, delay) => {
    if (delay === 300) clearPreview = callback;
    else callback();
    return 0;
  };
  multiInput.value = '福889直1元';
  get('parseMultiBets').onclick();
  assert.equal(multiInput.value, '福889直1元');
  multiInput.value = '福890直1元';
  clearPreview();
  assert.equal(multiInput.value, '福890直1元');
  get('parseMultiBets').onclick();
  clearPreview();
  assert.equal(multiInput.value, '');
  const beforeRefund = app.entries().slice();
  const target = beforeRefund[1];
  confirmRefund = true;
  get('betPreviewList').onclick({ target: { closest: selector => selector === '.preview-refund' ? {dataset: {id: target.id, record: target.record}} : null } });
  assert.equal(app.entries().length, beforeRefund.length);
  assert.deepEqual(app.entries().map(entry => entry.id), beforeRefund.map(entry => entry.id));
  assert.equal(app.entries()[1].refunded, true);
  assert.equal(app.entries()[1].record, target.record);
  assert.ok(app.entries()[1].refundedAt);
  assert.deepEqual(app.scanEntryForDraw(app.entries()[1], '福彩', '111'), []);
  assert.deepEqual(app.betFormulaTerms([beforeRefund[0], app.entries()[1], beforeRefund[2]]), [beforeRefund[0].amount, target.amount, -target.amount, beforeRefund[2].amount]);
  assert.match(get('betPreviewList').innerHTML, /已退/);
  assert.match(get('betLedgerBody').innerHTML, /已退/);
  assert.ok(app.entries().some(entry => entry.id === beforeRefund[0].id));
  get('multiLineMode').checked = true;
  multiInput.value = sharedPlay;
  multiInput.oninput({inputType:'insertFromPaste'});
  assert.equal(app.preview().length, 1);
  assert.equal(app.entries().at(-1).original, sharedPlay);
  assert.equal(app.entries().at(-1).amount, 24);
  const sharedPlayWithTotal = '福\n502+532+562+592+512\n542+582+572+552+522\n一直一组福40';
  multiInput.value = sharedPlayWithTotal;
  multiInput.oninput({inputType: 'insertFromPaste'});
  assert.equal(app.preview().length, 1);
  assert.equal(app.entries().at(-1).original, sharedPlayWithTotal);
  assert.equal(app.entries().at(-1).amount, 40);
  assert.equal(app.preview()[0].result.claimed, 40);
  get('autoEntryTab').onclick();
  get('autoMode').checked = true;
  const singleInput = get('rawBetText');
  const pasteSingle = text => {
    singleInput.onpaste();
    singleInput.value += text;
    singleInput.oninput({inputType: 'insertFromPaste'});
    calculatePaste();
  };
  let calculatePaste;
  global.setTimeout = (callback, delay) => {
    if (delay === 120) calculatePaste = callback;
    return 0;
  };
  get('clearBetInput').onclick();
  pasteSingle('福111直1元');
  assert.equal(singleInput.value, '福111直1元');
  pasteSingle('福111直1元');
  pasteSingle('体222直2元');
  assert.deepEqual(app.entries().slice(-3).map(entry => entry.original),
    ['福111直1元', '福111直1元', '体222直2元']);
  pasteSingle('福333直3元合计9元');
  const countBeforeMismatch = app.entries().length;
  pasteSingle('\n备注');
  assert.equal(singleInput.value, '福333直3元合计9元\n备注');
  assert.equal(app.entries().length, countBeforeMismatch);
  get('clearBetInput').onclick();
  pasteSingle('福直不详，合计20元');
  const manualOverride = get('autoManualBetAmount');
  const countBeforeManual = app.entries().length;
  for (const [pasted, cleaned] of [['合计20.4', '20.4'], [' 共 ２０ 元。 ', '20'], ['¥1,200.50', '1200.50'], [' 12. ', '12.']]) {
    manualOverride.value = pasted;
    manualOverride.oninput({ inputType: 'insertFromPaste' });
    assert.equal(manualOverride.value, cleaned);
  }
  manualOverride.value = '直20组15';
  manualOverride.oninput({ inputType: 'insertFromPaste' });
  get('autoManualRecordBet').onclick();
  assert.equal(app.entries().length, countBeforeManual);
  manualOverride.value = '-1';
  get('autoManualRecordBet').onclick();
  assert.equal(app.entries().length, countBeforeManual);
  manualOverride.value = '合计 12.5 元';
  app.submitCurrentBetFromCtrl();
  app.submitCurrentBetFromCtrl();
  assert.equal(app.entries().length, countBeforeManual + 1);
  const manualEntry = app.entries().at(-1);
  assert.deepEqual([manualEntry.original, manualEntry.amount, manualEntry.claimed, manualEntry.manual],
    ['福直不详，合计20元', 12.5, 20, true]);
  pasteSingle('福555直2元');
  assert.equal(app.entries().at(-1).original, '福555直2元');
  assert.equal(manualOverride.value, '');
  get('manualEntryTab').onclick();
  singleInput.value = '人工原文';
  get('manualBetAmount').value = '共 9 米';
  get('manualRecordBet').onclick();
  assert.deepEqual([app.entries().at(-1).amount, app.entries().at(-1).manual], [9, true]);
  const readSummary = () => ['betCount', 'betTotal', 'anomalyCount'].map(id => Number(get(id).textContent));
  const activeSummary = readSummary();
  const otherBatch = app.createBetBatch('回归批次');
  app.entries().push(
    { id: 'history-1', batchId: otherBatch.id, record: 1, original: '福111直1元', amount: 1, claimed: '' },
    { id: 'history-2', batchId: otherBatch.id, record: 2, original: '福222直2元', amount: 2, claimed: 3 }
  );
  app.switchTab('betLedger');
  get('batchFilter').onchange({ target: { value: otherBatch.id } });
  assert.deepEqual(readSummary(), [2, 3, 1]);
  get('batchFilter').onchange({ target: { value: 'all' } });
  assert.deepEqual(readSummary(), [activeSummary[0] + 2, activeSummary[1] + 3, activeSummary[2] + 1]);
  app.switchTab('ledger');
  assert.deepEqual(readSummary(), activeSummary);
  get('winBatchFilter').onchange({ target: { value: otherBatch.id } });
  assert.deepEqual(readSummary(), [2, 3, 1]);
  app.switchTab('betLedger');
  assert.deepEqual(readSummary(), [activeSummary[0] + 2, activeSummary[1] + 3, activeSummary[2] + 1]);
  app.switchTab('intake');
  assert.deepEqual(readSummary(), activeSummary);
  console.log('PASS 退单保留原位并扣除');
  console.log('PASS 多条自动试算开关、右侧原文顺序、确认记录及手动试算');
} finally {
  global.setTimeout = originalSetTimeout;
}
