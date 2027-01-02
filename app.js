const ENTRY_CLEAR_DELAY_MS = 300;
const STORAGE_KEY = 'lottery-checker-v1';
const BET_STORAGE_KEY = 'lottery-bet-ledger-v1';
const BET_BATCH_STORAGE_KEY = 'lottery-bet-batches-v1';
const ACTIVE_BET_BATCH_KEY = 'lottery-active-batch-v1';

const seedBetAmounts = [14,8,344,52,44,16,24,120,50,32,8,8,4,6,4,10,20,8,8,36,24,10,10,626,436,60,60,40,20,76,40,24,32,20,84,60,200,70,196,6,24,26,38,40,48,25,92.4,20,150.9,800,24,50,20,32,24,48,60,20,10,36,48,50,16,32,75,100,26,20,10,76,10,4,12,70,8,50,48,48,36,2,62.5,100,118,60,66,10,10,60,20,20,16,10,6,38,4,10,18,200,12,10,108.4,34,10,20,4,10,7.2,10,16,8,12,62,16,15,56,36,28,12,4,40,41,31,12,145,12,30,38,60,40,44,20,10,198,22,36,10,14,30,8,4,20,10.8,5.4,4.5,119.5,5.6,32,4,10,2,30,32,8,56,6,12,12,2,40,50,48,50,2,176,30,22,20,20,15,32,6,5.6,21,80,30,8,20,12,360,52,82,271,8,20,10,43.8,54,3.5,110,44,200,100,10,18,4,16,100,12,28,5,4,30,6,40,48,66,60,10,10,40,20,2,200,36,30,8,44,66,474,22,24,10,2,32,100,16,4,128,15,162,20,20,12,14,16,120,6,24,128,20,100,62,6,72,18,90,10,76,164,271.5,31,2,20,108,54,48,20,30,24,10,6,8,38,100,28,280,87.5,144,36,32,6,120,20,248,20,738,60,6,2,34,12,4,20,16,8,50,12,12,20,38,20,3,30,30,54,60,48,50,20,4,6,30,18,20,50,44,20,38,20,6,24,20,20,8,4,10,120,40,16,12,20,12,4,58,40,4,8,14,4,138.6,78,5.4,10,3.6,60,24,22,46.2,202,70,40,26,20,218,3,20,40,24,4];
const seedAnomalies = {20:['多',2],24:['多',20],49:['多',0.6],115:['少',24],116:['多',24],145:['多',0.5],186:['少',0.6],219:['少',9],330:['多',0.3],345:['多',0.6]};
const makeSeedBets = () => seedBetAmounts.map((amount, i) => {
  const record = i + 1;
  const anomaly = seedAnomalies[record];
  const claimed = anomaly ? Number((anomaly[0] === '多' ? amount - anomaly[1] : amount + anomaly[1]).toFixed(2)) : amount;
  return { id: `bet-${record}`, record, original: '', amount, claimed };
});

const seedEntries = [
  ['24','福彩','850直选1元',950], ['25','福彩','850直选1元',950],
  ['28','福彩','805组选2元',310], ['44','福彩','012589六码组六10元',79],
  ['49','福彩','850直选0.3元',285], ['61','福彩','850直选2倍',3800],
  ['66','福彩','05双飞2倍',340], ['168','福彩','805组选1元',155],
  ['177','福彩','805组选1元（重复记录照算）',155], ['180','福彩','058组选1元',155],
  ['182','福彩','850直选1元',950], ['189','福彩','0124589七码组六10元',45],
  ['197','福彩','023589六码组六10倍',790], ['210','福彩','独胆5，20元',70],
  ['230','福彩','035678与023568组六各40元',632], ['236','福彩','01568五码组六30元',465],
  ['241','福彩','独胆5，50元',175], ['242','福彩','850直选0.5元',475],
  ['249','福彩','粘边赖组六胆58，胆5和胆8各中一次',600], ['276','福彩','850直选1元',950],
  ['277','福彩','独胆8，20元',70], ['290','福彩','02568五码组六20元',310],
  ['293','福彩','05789五码组六及045789六码组六',234],
  ['101','体彩','069直选0.2元',190], ['173','体彩','690组选0.3元',46.5],
  ['186','体彩','690组选0.2元',31], ['330','体彩','069直选0.3元',285],
  ['338','体彩','069直选0.1元',95], ['339','体彩','069直选1元；069、096组选各1元',1260]
].map(([record, lottery, match, prize], i) => ({ id: `seed-${i}`, record, lottery, match, prize }));

const plays = {
  direct: { name: '直选', base: 2, prize: 1900 },
  group6: { name: '组六单式', base: 2, prize: 310 },
  group3: { name: '组三单式', base: 2, prize: 620 },
  group6Multi: { name: '组六复式', base: 10, prizeBySize: {4:380,5:155,6:79,7:45,8:28,9:19,10:13} },
  group3Multi: { name: '组三复式', base: 10, prizeBySize: {2:1550,3:530,4:260,5:155,6:105,7:75,8:55,9:43,10:35} },
  directMulti: { name: '直选复式', base: 10, prizeBySize: {3:350,4:145,5:75,6:43,7:25,8:18,9:12} },
  leopardPack: { name: '豹子全包', base: 10, prize: 800 },
  singleDigit: { name: '独胆', base: 10, prize: 35 },
  doubleFly: { name: '双飞', base: 10, prize: 170 },
  pair: { name: '对子', base: 10, prize: 320 },
  pos1: { name: '一码定位', base: 10, prize: 95 },
  pos2: { name: '二码定位', base: 10, prize: 950 },
  sum: { name: '和值', base: 10, prizes: {0:8000,1:3100,2:1580,3:940,4:610,5:420,6:320,7:250,8:200,9:160,10:140,11:130,12:120,13:115,14:115,15:120,16:130,17:140,18:160,19:200,20:250,21:320,22:420,23:610,24:940,25:1580,26:3100,27:8000} },
  sumCategory: { name: '和值大小／单双', base: 100, prize: 190 },
  span: { name: '跨度', base: 10, prizes: {0:800,1:175,2:98,3:75,4:65,5:63,6:65,7:75,8:98,9:175} },
  circle6: { name: '转圈组六', prize: 1900, baseBySize: {3:12,4:48,5:120,6:240,7:420,8:672,9:1008,10:1440} },
  circle3: { name: '转圈组三', prize: 1900, baseBySize: {2:12,3:36,4:72,5:120,6:180,7:252,8:336,9:432,10:540} },
  group6Dan: { name: '组六胆拖', base: 10, prizeBySize: {2:1550,3:510,4:258,5:155,6:103,7:73,8:55,9:43} },
  group3Dan: { name: '组三胆拖', base: 10, prizeBySize: {2:770,3:515,4:385,5:310,6:258,7:215,8:190,9:170} },
  sticky6: { name: '粘边赖组六', prize: 300, baseByCount: {1:72,2:128,3:170,4:200,5:220,6:232,7:238} },
  sticky3: { name: '粘边赖组三', prize: 600, baseByCount: {1:36,2:68,3:96,4:120,5:140,6:156,7:168} },
  group3Pack: { name: '组三全包 / 打包组三', base: 180, prize: 600 },
  custom: { name: '自定义赔率' }
};

const winningState = loadWinningState();
let entries = winningState.entries;
let batchDraws = winningState.batchDraws;
let betEntries = loadBetEntries();
let betBatches = loadBetBatches();
let activeBetBatchId = loadActiveBetBatchId();
let activePanel = 'intake';
let currentBetBatchFilter = 'active';
let winningBatchFilter = 'active';
let sharedDraws = winningState.sharedDraws || batchDraws[activeBetBatchId] || Object.values(batchDraws).at(-1) || {};
let currentFilter = 'all';

const $ = (id) => document.getElementById(id);
const money = (value) => Number(value.toFixed(2)).toString();
const sumMoney = values => values.reduce((sum, value) => sum + Math.round((Number(value) || 0) * 100), 0) / 100;
const signedMoneyFormula = values => values.map((value, index) => `${index && Number(value) >= 0 ? '+' : ''}${money(Number(value) || 0)}`).join('');
const normalize3 = (value) => String(value).replace(/\D/g, '').slice(0, 3).padStart(3, '0');
const tokens = (value) => value.split(/[\s,，.。+\-\/\\*;；:：]+/).map(v => v.trim()).filter(Boolean);

function loadWinningState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const rows = Array.isArray(saved) ? saved : saved?.entries;
    return {
      entries: Array.isArray(rows) ? rows.filter(entry => !String(entry.id || '').startsWith('seed-')) : [],
      batchDraws: saved?.batchDraws || {},
      sharedDraws: saved?.sharedDraws
    };
  } catch { return { entries: [], batchDraws: {} }; }
}
function saveWinningState(nextEntries, nextDraws = batchDraws, nextSharedDraws = sharedDraws) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries: nextEntries, batchDraws: nextDraws, sharedDraws: nextSharedDraws }));
  entries = nextEntries;
  batchDraws = nextDraws;
  sharedDraws = nextSharedDraws;
}
function saveEntries() { saveWinningState(entries); }
function loadBetEntries() {
  try {
    const raw = localStorage.getItem(BET_STORAGE_KEY);
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) return [];
    // 只清理明确标记为布尔值 true 的历史退单；先保存完整原始备份。
    if (!saved.some(entry => entry && entry.refunded === true)) return saved;
    try {
      const backupKey = `${BET_STORAGE_KEY}-refunded-backups`;
      const previous = localStorage.getItem(backupKey);
      const backups = previous === null ? [] : JSON.parse(previous);
      if (!Array.isArray(backups)) return saved;
      backups.push({ createdAt: new Date().toISOString(), data: raw });
      localStorage.setItem(backupKey, JSON.stringify(backups));
      if (localStorage.getItem(BET_STORAGE_KEY) !== raw) return saved;
      const kept = saved.filter(entry => !entry || entry.refunded !== true);
      localStorage.setItem(BET_STORAGE_KEY, JSON.stringify(kept));
      return kept;
    } catch { return saved; }
  } catch { return []; }
}
let betRecordIndexCache = null;
let betEntriesRevision = 0;
function saveBetEntries() { betRecordIndexCache = null; betEntriesRevision++; localStorage.setItem(BET_STORAGE_KEY, JSON.stringify(betEntries)); }
function loadBetBatches() {
  try {
    const saved = JSON.parse(localStorage.getItem(BET_BATCH_STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveBetBatches() { localStorage.setItem(BET_BATCH_STORAGE_KEY, JSON.stringify(betBatches)); }
function createBetBatch(label = '') {
  const batch = {
    id: `batch-${Date.now()}-${betBatches.length + 1}`,
    label: label || `第${betBatches.length + 1}批`,
    startedAt: new Date().toISOString(),
    endedAt: null
  };
  betBatches.push(batch);
  saveBetBatches();
  return batch;
}
function loadActiveBetBatchId() {
  const saved = localStorage.getItem(ACTIVE_BET_BATCH_KEY);
  const active = betBatches.find(batch => batch.id === saved);
  if (active) return active.id;
  const existing = betBatches[0];
  if (existing) {
    localStorage.setItem(ACTIVE_BET_BATCH_KEY, existing.id);
    return existing.id;
  }
  const created = createBetBatch();
  localStorage.setItem(ACTIVE_BET_BATCH_KEY, created.id);
  return created.id;
}
function activeBetBatch() {
  return betBatches.find(batch => batch.id === activeBetBatchId) || null;
}
function entryBatchId(entry) { return entry.batchId || activeBetBatchId; }
function betRecordIndex() {
  if (betRecordIndexCache && betRecordIndexCache.rows === betEntries && betRecordIndexCache.length === betEntries.length && betRecordIndexCache.activeBatchId === activeBetBatchId) return betRecordIndexCache;
  const groups=new Map(),byId=new Map();
  for(const row of betEntries){const batchId=entryBatchId(row);if(!groups.has(batchId))groups.set(batchId,[]);groups.get(batchId).push(row);if(!byId.has(row.id))byId.set(row.id,row);}
  const numbers=new Map();
  for(const [batchId,rows] of groups){
    rows.sort((a,b)=>Number(a.record)-Number(b.record)||String(a.id||'').localeCompare(String(b.id||'')));
    const positions=new Map();rows.forEach((row,index)=>{if(!positions.has(row.id))positions.set(row.id,index+1);});numbers.set(batchId,positions);
  }
  betRecordIndexCache={rows:betEntries,length:betEntries.length,activeBatchId:activeBetBatchId,numbers,byId};return betRecordIndexCache;
}
function batchRecordNumber(entry) {
  return betRecordIndex().numbers.get(entryBatchId(entry))?.get(entry.id) || Number(entry.record) || 1;
}
function sourceBetForWinningEntry(entry) {
  if(entry.sourceBetId){const source=betRecordIndex().byId.get(entry.sourceBetId);if(source)return source;}
  const id = String(entry.id || '');
  if (!id.startsWith('auto-win-')) return null;
  return betEntries.find(candidate => id.startsWith(`auto-win-${candidate.id}-`)) || null;
}
function winningEntryBatchId(entry) {
  return entry.batchId || sourceBetForWinningEntry(entry)?.batchId || activeBetBatchId;
}
function winningEntryOriginal(entry) {
  return entry.original || sourceBetForWinningEntry(entry)?.original || '';
}
function renderWinningContent(entry) {
  const original = winningEntryOriginal(entry);
  const [play, ...details] = String(entry.match || '').split('：');
  const hit = entry.hit ?? details.join('：');
  if (!hit) return escapeHtml(original || entry.match || '');
  const normalize = value => value.toUpperCase().replace(/\\?\*|×/g, 'X');
  const code = normalize(String(hit));
  const canHighlight = /^[\dX]+$/.test(code) && /\d/.test(code);
  let previous = 0;
  let marked = '';
  if (canHighlight) {
    for (const token of original.matchAll(/(?<![\da-zA-Z*×])(?:[\dXx×]|\\?\*)+(?![\da-zA-Z*×])/g)) {
      const end = token.index + token[0].length;
      if (normalize(token[0]) !== code || /^\s*(?:元|米|块|毛|角|倍|注|期)/.test(original.slice(end))) continue;
      marked += escapeHtml(original.slice(previous, token.index)) + `<mark class="win-hit">${escapeHtml(token[0])}</mark>`;
      previous = end;
    }
  }
  const source = original ? `<div class="win-original">${marked}${escapeHtml(original.slice(previous))}</div>` : '';
  if (marked) return source;
  return `${source}<div class="win-match">${escapeHtml(entry.playName || (details.length ? play : '命中'))} <mark class="win-hit">${escapeHtml(hit)}</mark></div>`;
}
function winningEntryRecordNumber(entry) {
  const source = sourceBetForWinningEntry(entry);
  return source ? batchRecordNumber(source) : Number(entry.batchRecord) || Number(entry.record) || 1;
}
function selectedWinningBatchId() {
  return winningBatchFilter === 'active' ? activeBetBatchId : winningBatchFilter;
}
function entriesForBetBatch(filter = currentBetBatchFilter) {
  if (filter === 'all') return betEntries;
  const batchId = filter === 'active' ? activeBetBatchId : filter;
  return betEntries.filter(entry => entryBatchId(entry) === batchId);
}
function betFormulaTerms(rows) {
  return rows.flatMap(entry => {
    const amount = Number(entry.amount) || 0;
    return entry.refunded ? [amount, -amount] : [amount];
  });
}
function betFormulaRefundStarts(rows) {
  const starts = new Set();
  let index = 0;
  for (const entry of rows) {
    if (entry.refunded) starts.add(index);
    index += entry.refunded ? 2 : 1;
  }
  return starts;
}
function betFormulaWithRefundLabels(rows) {
  const terms = betFormulaTerms(rows), starts = betFormulaRefundStarts(rows);
  const expression = terms.map((value, index) => `${index && Number(value) >= 0 ? '+' : ''}${money(Number(value) || 0)}${starts.has(index - 1) ? '退' : ''}`).join('');
  return `${expression || '0'}=${money(sumMoney(terms))}`;
}
function loadSharedDrawInputs() {
  $('welfareDraw').value = sharedDraws.福彩 || '';
  $('sportsDraw').value = sharedDraws.体彩 || '';
  $('drawNumber').value = sharedDraws[$('lottery').value] || '';
}
function removeBatchWins(batchId, { deleteBatch = false, automaticOnly = false } = {}) {
  const nextEntries = entries.filter(entry => winningEntryBatchId(entry) !== batchId
    || (automaticOnly && !String(entry.id || '').startsWith('auto-win-')));
  const nextDraws = { ...batchDraws };
  if (deleteBatch) delete nextDraws[batchId];
  saveWinningState(nextEntries, nextDraws);
}
function batchSummary(batchId) {
  const rows = betEntries.filter(entry => entryBatchId(entry) === batchId);
  return { count: rows.length, total: sumMoney(betFormulaTerms(rows)) };
}
function batchLabel(batchId) {
  const batch = betBatches.find(item => item.id === batchId);
  return batch ? batch.label : '当前统计';
}
function assignLegacyWinsToBatches() {
  if (entries.some(entry => !entry.batchId)) {
    saveWinningState(entries.map(entry => entry.batchId ? entry : { ...entry, batchId: winningEntryBatchId(entry) }));
  }
}
function assignLegacyEntriesToActiveBatch() {
  let changed = false;
  betEntries.forEach(entry => {
    if (!entry.batchId) { entry.batchId = activeBetBatchId; changed = true; }
  });
  return changed;
}

function renderBetSummary() {
  const filter = activePanel === 'betLedger' ? currentBetBatchFilter
    : activePanel === 'ledger' ? selectedWinningBatchId() : 'active';
  const rows = entriesForBetBatch(filter);
  $('betCount').textContent = rows.length;
  $('betTotal').textContent = money(sumMoney(betFormulaTerms(rows)));
  $('anomalyCount').textContent = rows.filter(entry => anomalyFor(entry)).length;
}

function render() {
  const q = $('searchInput').value.trim().toLowerCase();
  const winBatchFilter = $('winBatchFilter');
  if (winningBatchFilter !== 'active' && !betBatches.some(batch => batch.id === winningBatchFilter)) winningBatchFilter = 'active';
  if (winBatchFilter) {
    winBatchFilter.innerHTML = [
      `<option value="active">当前批次（${escapeHtml(activeBetBatch()?.label || '未命名')}）</option>`,
      ...betBatches.map(batch => `<option value="${escapeHtml(batch.id)}">${escapeHtml(batch.label)}</option>`)
    ].join('');
    winBatchFilter.value = winningBatchFilter;
  }
  const batchId = selectedWinningBatchId();
  const visible = entries.filter(e => winningEntryBatchId(e) === batchId && (currentFilter === 'all' || e.lottery === currentFilter) &&
    (!q || `${winningEntryRecordNumber(e)} ${e.lottery} ${e.match} ${winningEntryOriginal(e)}`.toLowerCase().includes(q)));
  $('ledgerBody').innerHTML = visible.length ? visible.map(e => `
    <tr>
      <td>第${escapeHtml(winningEntryRecordNumber(e))}条</td>
      <td><span class="tag ${e.lottery === '福彩' ? 'welfare' : 'sports'}">${e.lottery}</span></td>
      <td class="win-content">${renderWinningContent(e)}</td>
      <td class="win-number">${money(Number(e.stake) || 0)}</td>
      <td class="win-number">${money(Number(e.odds) || 0)}</td>
      <td class="win-number">${money(Number(e.prize) || 0)}</td>
      <td><button class="icon-btn delete" data-id="${e.id}" title="删除" aria-label="删除">×</button></td>
    </tr>`).join('') : '<tr><td colspan="7" class="empty-row">没有符合条件的记录</td></tr>';

  const formulaEntries = visible;
  const values = formulaEntries.map(e => money(Number(e.prize) || 0));
  const total = sumMoney(formulaEntries.map(entry => entry.prize));
  $('formulaText').textContent = `${values.length ? values.join('+') : '0'}=${money(total)}`;
  renderBetLedger();
  renderBetSummary();
  renderBetPreview();
}

function anomalyFor(entry) {
  if (entry.claimed === '' || entry.claimed == null || Number.isNaN(Number(entry.claimed))) return '';
  const diff = Number((Number(entry.claimed) - Number(entry.amount)).toFixed(2));
  if (!diff) return '';
  return `${diff > 0 ? '多' : '少'}${money(Math.abs(diff))}`;
}

function renderBetLedger() {
  if (currentBetBatchFilter !== 'active' && currentBetBatchFilter !== 'all'
    && !betBatches.some(batch => batch.id === currentBetBatchFilter)) currentBetBatchFilter = 'active';
  const selectedEntries = entriesForBetBatch();
  const batchSelect = $('batchFilter');
  const entryBatchSelect = $('entryBatchFilter');
  if (batchSelect) {
    batchSelect.innerHTML = [
      `<option value="active">当前统计（${activeBetBatch()?.label || '未命名'}）</option>`,
      '<option value="all">全部统计</option>',
      ...betBatches.map(batch => {
        const summary = batchSummary(batch.id);
        return `<option value="${batch.id}">${batch.label}（${summary.count}条 / ${money(summary.total)}）</option>`;
      })
    ].join('');
    batchSelect.value = currentBetBatchFilter;
  }
  if (entryBatchSelect) {
    entryBatchSelect.innerHTML = betBatches.map(batch => {
      return `<option value="${batch.id}">${batch.label}</option>`;
    }).join('');
    entryBatchSelect.value = activeBetBatchId;
  }
  const q = $('betSearchInput').value.trim().toLowerCase();
  const anomalyOnly = $('onlyAnomalies').checked;
  const visible = selectedEntries.filter(e => {
    const anomaly = anomalyFor(e);
    return (!anomalyOnly || anomaly) && (!q || `${e.record} ${batchRecordNumber(e)} ${e.original || ''} ${e.sender || ''} ${e.messageTime || ''} ${anomaly}`.toLowerCase().includes(q));
  }).sort((a, b) => Number(b.record) - Number(a.record));
  $('betLedgerBody').innerHTML = visible.length ? visible.map(e => {
    const anomaly = anomalyFor(e);
    const targets = entryLotteryTargets(e);
    const batchNumber = batchRecordNumber(e);
    const noteCount = betNoteCount(e);
    const displayNumber = currentBetBatchFilter === 'all'
      ? `${batchLabel(entryBatchId(e))}-${batchNumber}`
      : String(batchNumber);
    return `<tr${e.refunded ? ' class="refunded-entry"' : ''}>
      <td>第${displayNumber}条${e.refunded ? ' <span class="refund-tag">已退</span>' : ''}</td>
      <td><span class="tag ${targets.length > 1 ? 'mixed' : targets[0] === '体彩' ? 'sports' : 'welfare'}">${targets.length > 1 ? '福+体' : targets[0]}</span></td>
      <td>${e.sender || e.messageTime ? `<small class="chat-source">${escapeHtml([e.sender, e.messageTime].filter(Boolean).join(' · '))}</small>` : ''}${e.original ? escapeHtml(e.original) : '<span class="muted">历史金额记录</span>'}</td>
      <td><span class="readonly-amount">${money(Number(e.amount) || 0)}</span>${e.refunded ? ` <span class="refund-tag">已扣${money(Number(e.amount) || 0)}</span>` : ''}</td>
      <td><span class="readonly-amount ${noteCount == null ? 'muted' : ''}">${noteCount == null ? '--' : noteCount}</span></td>
      <td><span class="readonly-amount ${e.claimed === '' || e.claimed == null ? 'muted' : ''}">${e.claimed === '' || e.claimed == null ? '--' : money(Number(e.claimed))}</span></td>
      <td class="${anomaly ? 'anomaly' : 'matched'}">${anomaly || '相符'}</td>
      <td><button class="icon-btn delete-bet" data-id="${e.id}" title="删除" aria-label="删除">×</button></td>
    </tr>`;
  }).join('') : '<tr><td colspan="8" class="empty-row">没有符合条件的记录</td></tr>';
  const terms = betFormulaTerms(selectedEntries);
  const total = sumMoney(terms);
  if (terms.length) renderComparedFormula($('betFormulaText'), terms, total, new Set(), false, betFormulaRefundStarts(selectedEntries));
  else $('betFormulaText').textContent = '0=0';
}

function sequenceDifference(currentTerms, externalTerms) {
  const current = currentTerms.map(value => money(Number(value) || 0));
  const external = externalTerms.map(value => money(Number(value) || 0));
  const table = Array.from({ length: current.length + 1 }, () => Array(external.length + 1).fill(0));

  for (let i = current.length - 1; i >= 0; i -= 1) {
    for (let j = external.length - 1; j >= 0; j -= 1) {
      table[i][j] = current[i] === external[j]
        ? table[i + 1][j + 1] + 1
        : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const currentFlags = new Set();
  const externalFlags = new Set();
  let i = 0;
  let j = 0;
  while (i < current.length && j < external.length) {
    if (current[i] === external[j]) {
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      currentFlags.add(i);
      i += 1;
    } else {
      externalFlags.add(j);
      j += 1;
    }
  }
  while (i < current.length) currentFlags.add(i++);
  while (j < external.length) externalFlags.add(j++);
  return { currentFlags, externalFlags };
}

function renderComparedFormula(element, terms, total, flaggedIndexes = new Set(), totalMismatch = false, refundStarts = new Set()) {
  element.replaceChildren();
  let refundGroup = null;
  terms.forEach((value, index) => {
    if (refundStarts.has(index)) {
      refundGroup = document.createElement('span');
      refundGroup.className = 'formula-refund';
      refundGroup.setAttribute('title', '退单：原金额及对应扣减');
      refundGroup.setAttribute('aria-label', `退单 ${money(Number(value) || 0)} 扣减 ${money(Math.abs(Number(terms[index + 1]) || 0))}`);
      element.append(refundGroup);
    }
    const parent = refundGroup || element;
    if (index) {
      const operator = document.createElement('span');
      operator.className = 'formula-operator';
      operator.textContent = Number(value) < 0 ? '-' : '+';
      parent.append(operator);
    }
    const term = document.createElement('span');
    term.className = `formula-term${flaggedIndexes.has(index) ? ' diff' : ''}`;
    term.textContent = money(index ? Math.abs(Number(value) || 0) : Number(value) || 0);
    parent.append(term);
    if (refundGroup && !refundStarts.has(index)) refundGroup = null;
  });
  const equals = document.createElement('span');
  equals.className = 'formula-operator';
  equals.textContent = terms.length ? '=' : '';
  element.append(equals);
  const totalElement = document.createElement('span');
  totalElement.className = `formula-total${totalMismatch ? ' diff' : ''}`;
  totalElement.textContent = money(Number(total) || 0);
  element.append(totalElement);
}

function resetFormulaComparison() {
  $('dialogExternalTotal').textContent = '--';
  $('externalFormulaPreview').className = 'dialog-formula muted';
  $('externalFormulaPreview').textContent = '等待输入';
  $('currentTotalBox').classList.remove('diff');
  $('externalTotalBox').classList.remove('diff');
}

function formulaComparison() {
  const input = $('externalBetFormula').value.trim();
  const result = $('betCompareResult');
  const selectedEntries = entriesForBetBatch();
  const currentTerms = betFormulaTerms(selectedEntries);
  const refundStarts = betFormulaRefundStarts(selectedEntries);
  const currentTotal = sumMoney(currentTerms);
  if (!input) {
    resetFormulaComparison();
    renderComparedFormula($('dialogBetFormula'), currentTerms, currentTotal, new Set(), false, refundStarts);
    result.className = 'compare-result neutral';
    result.textContent = '请粘贴其他金额合计后再对比';
    return;
  }

  const parsed = parseStandaloneFormula(input);
  if (!parsed || parsed.error) {
    resetFormulaComparison();
    renderComparedFormula($('dialogBetFormula'), currentTerms, currentTotal, new Set(), false, refundStarts);
    result.className = 'compare-result warn';
    result.textContent = parsed?.error || '没有识别到可比较的金额';
    return;
  }
  const externalTerms = parsed.terms;
  const externalTotal = parsed.total;
  const declaredTotal = parsed.declaredTotal;
  const hasTermList = externalTerms.length > 0;

  const lines = [`当前合计：${money(currentTotal)}　外部合计：${money(externalTotal)}`];
  const totalDiff = Number((externalTotal - currentTotal).toFixed(2));
  const totalsDiffer = totalDiff !== 0;
  const declaredMismatch = declaredTotal != null && Number((declaredTotal - externalTotal).toFixed(2)) !== 0;
  $('dialogExternalTotal').textContent = money(externalTotal);
  $('currentTotalBox').classList.toggle('diff', totalsDiffer);
  $('externalTotalBox').classList.toggle('diff', totalsDiffer);
  lines.push(totalDiff === 0 ? (declaredMismatch ? '逐项金额一致，但等号后标注不一致' : '总金额一致')
    : `外部合计${totalDiff > 0 ? '多' : '少'}${money(Math.abs(totalDiff))}`);

  let termMismatch = false;
  if (hasTermList) {
    const { currentFlags, externalFlags } = sequenceDifference(currentTerms, externalTerms);
    renderComparedFormula($('dialogBetFormula'), currentTerms, currentTotal, currentFlags, totalsDiffer, refundStarts);
    $('externalFormulaPreview').className = 'dialog-formula';
    renderComparedFormula($('externalFormulaPreview'), externalTerms, externalTotal, externalFlags, totalsDiffer, new Set(parsed.refundStarts || []));
    const counts = values => values.reduce((map, value) => {
      const key = money(value);
      map.set(key, (map.get(key) || 0) + 1);
      return map;
    }, new Map());
    const currentCounts = counts(currentTerms);
    const externalCounts = counts(externalTerms);
    const missing = [];
    const extra = [];
    for (const [value, count] of currentCounts) {
      const difference = count - (externalCounts.get(value) || 0);
      if (difference > 0) missing.push(`${value}${difference > 1 ? `×${difference}` : ''}`);
    }
    for (const [value, count] of externalCounts) {
      const difference = count - (currentCounts.get(value) || 0);
      if (difference > 0) extra.push(`${value}${difference > 1 ? `×${difference}` : ''}`);
    }
    termMismatch = missing.length > 0 || extra.length > 0;
    lines.push(missing.length ? `外部缺少：${missing.join('、')}` : '外部没有缺少加数');
    lines.push(extra.length ? `外部多出：${extra.join('、')}` : '外部没有多出加数');
  } else {
    renderComparedFormula($('dialogBetFormula'), currentTerms, currentTotal, new Set(), totalsDiffer, refundStarts);
    $('externalFormulaPreview').className = 'dialog-formula';
    renderComparedFormula($('externalFormulaPreview'), [], externalTotal, new Set(), totalsDiffer);
  }
  if (declaredMismatch) {
    termMismatch = true;
    lines.push(`外部算式自身不一致：逐项计算${money(externalTotal)}，等号后为${money(declaredTotal)}`);
  }

  result.className = `compare-result ${totalDiff === 0 && !termMismatch ? 'ok' : 'warn'}`;
  result.textContent = lines.join('\n');
}

function parseStandaloneFormula(value) {
  const raw = String(value || '');
  const symbols = raw.replace(/＋/g, '+').replace(/[－−–—]/g, '-').replace(/＝/g, '=');
  const refundMarkers = [...symbols.matchAll(/【退单】|退/g)].map(match => ({ start: match.index, end: match.index + match[0].length }));
  const normalized = symbols.replace(/【退单】|退/g, marker => ' '.repeat(marker.length));
  if (!normalized.trim()) return null;
  const equalsAt = normalized.indexOf('=');
  const left = equalsAt < 0 ? normalized : normalized.slice(0, equalsAt);
  const right = equalsAt < 0 ? '' : normalized.slice(equalsAt + 1);
  const matches = [...left.matchAll(/\d{1,3}(?:[,，]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)];
  const invalid = (message, start, end) => ({ error: message, ranges: [{ start, end: Math.max(start + 1, end) }] });
  if (!matches.length) return invalid('没有识别到金额数字，请输入加减算式或单个金额。', 0, raw.length);

  const terms = [];
  const termRanges = [];
  let previousEnd = 0;
  for (const [index, match] of matches.entries()) {
    const gap = left.slice(previousEnd, match.index);
    const compact = gap.replace(/\s/g, '');
    if (index === 0) {
      if (compact && !/^[+-]$/.test(compact)) return invalid(`首项前有无法识别的内容“${gap.trim()}”。`, previousEnd, match.index);
    } else if (!/^[+-]$/.test(compact)) {
      return invalid(compact ? `第${index + 1}项前的“${gap.trim()}”不是加号或减号。` : `第${index + 1}项前缺少加号或减号。`, previousEnd, match.index);
    }
    const decimals = match[0].split('.')[1] || '';
    if (decimals.length > 2) return invalid(`金额“${match[0]}”超过两位小数，请先确认。`, match.index, match.index + match[0].length);
    const sign = compact === '-' ? -1 : 1;
    terms.push(sign * Number(match[0].replace(/[,，]/g, '')));
    termRanges.push({ start: match.index, end: match.index + match[0].length });
    previousEnd = match.index + match[0].length;
  }
  const tail = left.slice(previousEnd);
  if (tail.trim()) return invalid(`算式末尾的“${tail.trim()}”没有对应金额。`, previousEnd, left.length);
  const refundStarts = [], refundRanges = [];
  for (const marker of refundMarkers) {
    if (marker.start >= left.length) return invalid('退单标记应放在算式中的扣减金额后。', marker.start, marker.end);
    const index = termRanges.findIndex(range => range.end <= marker.start && !left.slice(range.end, marker.start).trim());
    if (index < 1 || refundStarts.includes(index - 1) || refundStarts.includes(index - 2)
      || Math.round((terms[index - 1] + terms[index]) * 100) !== 0) {
      return invalid('退单标记前须有一组金额相同、方向相反的原金额和扣减金额。', marker.start, marker.end);
    }
    const first = index - 1;
    let start = termRanges[first].start;
    if (first > 0) {
      const before = termRanges[first - 1].end, operator = left.slice(before, start).search(/[+-]/);
      if (operator >= 0) start = before + operator;
    }
    refundStarts.push(first);
    refundRanges.push({ start, end: marker.end });
  }
  if (normalized.indexOf('=', equalsAt + 1) >= 0) return invalid('只能有一个等号，请检查合计。', equalsAt + 1, raw.length);
  let declaredTotal = null;
  let declaredRange = null;
  if (equalsAt >= 0) {
    const declared = right.match(/^\s*([+-]?(?:\d{1,3}(?:[,，]\d{3})+|\d+)(?:\.\d+)?)\s*(?:元|米|块)?\s*$/);
    if (!declared) return invalid('等号后应只有一个金额；请删除多余文字或数字。', equalsAt + 1, raw.length);
    if ((declared[1].split('.')[1] || '').length > 2) return invalid('等号后的金额超过两位小数，请先确认。', equalsAt + 1, raw.length);
    declaredTotal = Number(declared[1].replace(/[,，]/g, ''));
    const offset = right.indexOf(declared[1]);
    declaredRange = { start: equalsAt + 1 + offset, end: equalsAt + 1 + offset + declared[1].length };
  }
  const totalCents = terms.reduce((sum, term) => sum + Math.round(term * 100), 0);
  return { raw, terms: terms.length > 1 ? terms : [], total: totalCents / 100, declaredTotal, declaredRange, termRanges, refundStarts, refundRanges };
}

function limitedStandaloneDifferenceFlags(values, otherCounts, preferredIndexes) {
  const ownCounts = values.reduce((counts, value) => {
    const key = money(value);
    counts.set(key, (counts.get(key) || 0) + 1);
    return counts;
  }, new Map());
  const remaining = new Map([...ownCounts].map(([key, count]) => [key, Math.max(0, count - (otherCounts.get(key) || 0))]));
  const selected = new Set();
  const choose = index => {
    const key = money(values[index]);
    if (!remaining.get(key)) return;
    selected.add(index);
    remaining.set(key, remaining.get(key) - 1);
  };
  [...preferredIndexes].forEach(choose);
  values.forEach((_, index) => { if (!selected.has(index)) choose(index); });
  return selected;
}

function renderStandaloneMarkedText(id, raw, ranges, refundRanges = []) {
  const editor = $(`standalone${id}Editor`);
  const highlight = $(`standalone${id}Highlight`);
  const preview = $(`standalone${id}Preview`);
  const sorted = ranges.slice().sort((a, b) => a.start - b.start || a.end - b.end);
  const refunds = refundRanges.slice().sort((a, b) => a.start - b.start || a.end - b.end);
  const fill = target => {
    target.replaceChildren();
    const appendRegion = (parent, start, end) => {
      let offset = start;
      for (const range of sorted) {
        const from = Math.max(start, range.start), to = Math.min(end, range.end);
        if (from < offset || from >= to) continue;
        parent.append(document.createTextNode(raw.slice(offset, from)));
        const marked = document.createElement('span'); marked.className = 'diff';
        marked.textContent = raw.slice(from, to); parent.append(marked); offset = to;
      }
      parent.append(document.createTextNode(raw.slice(offset, end)));
    };
    let offset = 0;
    for (const refund of refunds) {
      if (refund.start < offset || refund.end > raw.length) continue;
      appendRegion(target, offset, refund.start);
      const marked = document.createElement('span'); marked.className = 'refund-annotation';
      marked.setAttribute('title', '退单：原金额及对应扣减');
      const label = raw.slice(refund.start, refund.end).match(/(?:【退单】|退)$/);
      const markerStart = label ? refund.end - label[0].length : refund.end;
      appendRegion(marked, refund.start, markerStart);
      if (label) {
        const marker = document.createElement('span'); marker.className = 'refund-marker';
        const small = document.createElement('span'); small.textContent = label[0]; marker.append(small); marked.append(marker);
      }
      target.append(marked); offset = refund.end;
    }
    appendRegion(target, offset, raw.length);
  };
  fill(highlight);
  fill(preview);
  editor.classList.toggle('has-highlights', Boolean(raw));
  preview.classList.toggle('muted', !raw);
  if (!raw) preview.textContent = '等待输入';
}

let standaloneComparisonStarted = false;
function runStandaloneFormulaComparison() {
  standaloneComparisonStarted = true;
  const current = parseStandaloneFormula($('standaloneCurrentFormula').value);
  const external = parseStandaloneFormula($('standaloneExternalFormula').value);
  const result = $('standaloneCompareResult');
  const currentRaw = $('standaloneCurrentFormula').value;
  const externalRaw = $('standaloneExternalFormula').value;
  if (!current || !external || current.error || external.error) {
    result.className = 'compare-result warn';
    result.textContent = [!currentRaw.trim() ? '请填写当前合计。' : current?.error ? `当前合计：${current.error}` : '',
      !externalRaw.trim() ? '请填写对比合计。' : external?.error ? `对比合计：${external.error}` : ''].filter(Boolean).join('\n');
    $('standaloneCurrentTotal').textContent = current && !current.error ? money(current.total) : '--';
    $('standaloneExternalTotal').textContent = external && !external.error ? money(external.total) : '--';
    $('standaloneCurrentTotalBox').classList.remove('diff');
    $('standaloneExternalTotalBox').classList.remove('diff');
    renderStandaloneMarkedText('Current', currentRaw, current?.ranges || [], current?.refundRanges || []);
    renderStandaloneMarkedText('External', externalRaw, external?.ranges || [], external?.refundRanges || []);
    return;
  }
  const totalDiff = Number((external.total - current.total).toFixed(2));
  const totalsDiffer = totalDiff !== 0;
  $('standaloneCurrentTotal').textContent = money(current.total);
  $('standaloneExternalTotal').textContent = money(external.total);
  $('standaloneCurrentTotalBox').classList.toggle('diff', totalsDiffer);
  $('standaloneExternalTotalBox').classList.toggle('diff', totalsDiffer);
  let currentFlags = new Set();
  let externalFlags = new Set();
  const lines = [`当前合计：${money(current.total)}（${current.terms.length || 1}项）　对比合计：${money(external.total)}（${external.terms.length || 1}项）`];
  let mismatch = totalsDiffer;
  if (totalsDiffer) {
    if (!current.terms.length) currentFlags.add(0);
    if (!external.terms.length) externalFlags.add(0);
  }
  const currentDeclaredMismatch = current.declaredTotal != null && Number((current.declaredTotal - current.total).toFixed(2)) !== 0;
  const externalDeclaredMismatch = external.declaredTotal != null && Number((external.declaredTotal - external.total).toFixed(2)) !== 0;
  if (currentDeclaredMismatch) {
    mismatch = true; lines.push(`当前算式自身不一致：逐项计算${money(current.total)}，等号后填写${money(current.declaredTotal)}，相差${money(Math.abs(current.total - current.declaredTotal))}`);
  }
  if (externalDeclaredMismatch) {
    mismatch = true; lines.push(`对比算式自身不一致：逐项计算${money(external.total)}，等号后填写${money(external.declaredTotal)}，相差${money(Math.abs(external.total - external.declaredTotal))}`);
  }
  if (current.terms.length && external.terms.length) {
    const preferred = sequenceDifference(current.terms, external.terms);
    const counts = values => values.reduce((map, value) => {
      const key = money(value); map.set(key, (map.get(key) || 0) + 1); return map;
    }, new Map());
    const currentCounts = counts(current.terms); const externalCounts = counts(external.terms);
    currentFlags = limitedStandaloneDifferenceFlags(current.terms, externalCounts, preferred.currentFlags);
    externalFlags = limitedStandaloneDifferenceFlags(external.terms, currentCounts, preferred.externalFlags);
    const missing = []; const extra = [];
    for (const [value, count] of currentCounts) {
      const difference = count - (externalCounts.get(value) || 0);
      if (difference > 0) missing.push(`${value}${difference > 1 ? `×${difference}` : ''}`);
    }
    for (const [value, count] of externalCounts) {
      const difference = count - (currentCounts.get(value) || 0);
      if (difference > 0) extra.push(`${value}${difference > 1 ? `×${difference}` : ''}`);
    }
    if (missing.length) { mismatch = true; lines.push(`对比合计缺少：${missing.join('、')}`); }
    else lines.push('对比合计没有缺少加数');
    if (extra.length) { mismatch = true; lines.push(`对比合计多出：${extra.join('、')}`); }
    else lines.push('对比合计没有多出加数');
  } else {
    lines.push('两侧至少有一侧是单个金额，仅比较总额');
  }
  const markedRanges = (parsed, flags) => [
    ...[...flags].map(index => parsed.termRanges[index]),
    ...(parsed.declaredTotal != null && Number((parsed.declaredTotal - parsed.total).toFixed(2)) !== 0 ? [parsed.declaredRange] : [])
  ].filter(Boolean);
  renderStandaloneMarkedText('Current', currentRaw, markedRanges(current, currentFlags), current.refundRanges || []);
  renderStandaloneMarkedText('External', externalRaw, markedRanges(external, externalFlags), external.refundRanges || []);
  lines.push(totalDiff === 0 ? (currentDeclaredMismatch || externalDeclaredMismatch ? '逐项金额一致，但等号后标注不一致' : '总金额一致')
    : `对比合计${totalDiff > 0 ? '多' : '少'}${money(Math.abs(totalDiff))}`);
  result.className = `compare-result ${mismatch ? 'warn' : 'ok'}`;
  result.textContent = lines.join('\n');
}

function resizeStandaloneFormulaInputs() {
  document.querySelectorAll('#standaloneCurrentFormula, #standaloneExternalFormula').forEach(textarea => {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(150, textarea.scrollHeight)}px`;
  });
}

function stripPastedFormulaThousands(field, event) {
  const clean = value => value.replace(/【退单】/g, '退').replace(/(?<![\d,，])\d+(?:[,，]\d{3})+(?:\.\d+)?(?![\d,，])/g, amount => amount.replace(/[,，]/g, ''));
  const raw=field.value, start=field.selectionStart, end=field.selectionEnd, next=clean(raw);
  if(next===raw)return;
  field.value=next;
  if(Number.isInteger(start)&&Number.isInteger(end))field.setSelectionRange(clean(raw.slice(0,start)).length,clean(raw.slice(0,end)).length);
}

['standaloneCurrentFormula', 'standaloneExternalFormula'].forEach(id => {
  if ($(id)) $(id).oninput = event => {
    stripPastedFormulaThousands($(id), event);
    resizeStandaloneFormulaInputs();
    if (standaloneComparisonStarted) runStandaloneFormulaComparison();
    else {
      const parsed = parseStandaloneFormula($(id).value);
      const hasRefund = Boolean(parsed?.refundRanges?.length);
      renderStandaloneMarkedText(id === 'standaloneCurrentFormula' ? 'Current' : 'External', hasRefund ? $(id).value : '', [], parsed?.refundRanges || []);
    }
  };
});

if ($('runStandaloneCompare')) $('runStandaloneCompare').onclick = runStandaloneFormulaComparison;
if ($('clearStandaloneCompare')) $('clearStandaloneCompare').onclick = () => {
  standaloneComparisonStarted = false;
  $('standaloneCurrentFormula').value = '';
  $('standaloneExternalFormula').value = '';
  $('standaloneCurrentTotal').textContent = '--';
  $('standaloneExternalTotal').textContent = '--';
  $('standaloneCurrentTotalBox').classList.remove('diff');
  $('standaloneExternalTotalBox').classList.remove('diff');
  $('standaloneCurrentPreview').className = 'dialog-formula muted'; $('standaloneCurrentPreview').textContent = '等待输入';
  $('standaloneExternalPreview').className = 'dialog-formula muted'; $('standaloneExternalPreview').textContent = '等待输入';
  $('standaloneCompareResult').className = 'compare-result neutral'; $('standaloneCompareResult').textContent = '请输入两份金额合计后开始对比';
  renderStandaloneMarkedText('Current', '', []);
  renderStandaloneMarkedText('External', '', []);
  resizeStandaloneFormulaInputs();
};
resizeStandaloneFormulaInputs();

function formatBetTime(value) {
  if (!value) return '历史记录';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '历史记录';
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function renderBetPreview() {
  // 投注内容只显示当前统计；结束统计后此处会自然清空，历史记录仍保留在金额总表。
  const search = $('betPreviewSearchInput');
  $('clearBetPreviewSearch').disabled = search.value === '';
  const query = search.value.trim().toLowerCase();
  const records = entriesForBetBatch('active');
  const isMulti = currentEntryMode === 'multi';
  const items = isMulti && multiPreviewBatchId === activeBetBatchId ? multiPreview : [];
  const recordsById = new Map(records.map(entry => [entry.id, entry]));
  const currentIds = new Set(items.map(item => item.recordId).filter(Boolean));
  const priorGroups = new Map();
  for (const entry of records) {
    if (currentIds.has(entry.id)) continue;
    const groupId = entry.multiGroupId || entry.id;
    if (!priorGroups.has(groupId)) priorGroups.set(groupId, []);
    priorGroups.get(groupId).push(entry);
  }
  const prior = [...priorGroups.values()].reverse().flatMap(group => group.reverse());
  const current = items.flatMap((item, index) => {
    const record = recordsById.get(item.recordId);
    if (item.recorded && !record) return [];
    const entry = record || {
      original: item.body,
      amount: item.result.amount,
      claimed: item.result.claimed,
      lotteries: item.lotteries,
      sender: item.sender,
      messageTime: item.time
    };
    return [{ ...entry, previewIndex: index + 1, pending: !record, blocked: !item.result.confident }];
  });
  const recent = [...current.reverse(), ...prior].filter(entry => entry.original && entry.original.toLowerCase().includes(query));
  $('betPreviewList').innerHTML = recent.length ? recent.map(entry => {
    const anomaly = anomalyFor(entry);
    const targets = entryLotteryTargets(entry);
    return `<article class="bet-preview-item${entry.refunded ? ' refunded-entry' : ''}">
      <div class="bet-preview-meta">
        ${entry.previewIndex ? `<span>第${entry.previewIndex}条</span>` : `<time>时间：${formatBetTime(entry.createdAt)}</time>`}
        <span class="batch-tag">${escapeHtml(batchLabel(entryBatchId(entry)))}</span>
        ${entry.refunded ? '<span class="refund-tag">已退</span>' : ''}
        <span class="tag ${targets.length > 1 ? 'mixed' : targets[0] === '体彩' ? 'sports' : 'welfare'}">${targets.length > 1 ? '福+体' : targets[0]}</span>
      </div>
      <div class="bet-preview-copy">${entry.sender || entry.messageTime ? `<small class="chat-source">${escapeHtml([entry.sender, entry.messageTime].filter(Boolean).join(' · '))}</small>` : ''}${escapeHtml(entry.original)}</div>
      <div class="bet-preview-result">
        <strong>${entry.amount === '' ? '--' : money(Number(entry.amount) || 0)}</strong>
        ${entry.pending
          ? `<span class="${entry.blocked || anomaly ? 'preview-anomaly' : ''}">${entry.blocked ? '需人工处理' : anomaly ? `待记录 · ${anomaly}` : '待记录'}</span>`
          : `<span class="${entry.refunded || anomaly ? 'preview-anomaly' : 'preview-ok'}">${entry.refunded ? '已退 · 已扣除' : anomaly || (entry.previewIndex ? '已记录' : '金额相符')}</span>
             <button class="preview-detail" data-record="${entry.record}" type="button">详</button>
             ${entry.refunded ? '' : `<button class="preview-refund" data-id="${entry.id}" data-record="${entry.record}" type="button">退</button>`}`}
      </div>
    </article>`;
  }).join('') : `<div class="bet-preview-empty">${query ? '当前统计中没有匹配的下注原文。' : isMulti ? '试算后，投注内容会从最新一条开始显示。' : '计算并记录后，投注内容会显示在这里。'}</div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

function switchTab(name) {
  activePanel = name;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === name));
  renderBetSummary();
}

function populatePlays() {
  $('playType').innerHTML = Object.entries(plays).map(([key, p]) => `<option value="${key}">${p.name}</option>`).join('');
}

function calculate({ lottery, playKey, draw, pickText, stake, customBase, customPrize, customHits }) {
  const play = plays[playKey];
  const drawDigits = draw.split('');
  const drawSet = new Set(drawDigits);
  const distinct = drawSet.size === 3;
  const items = tokens(pickText);
  let hits = [];
  let prize = 0;

  const scaled = (basePrize, amount = stake, base = play.base) => basePrize * amount / base;
  if (playKey === 'direct') {
    hits = items.filter(v => normalize3(v) === draw);
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'group6') {
    if (distinct) hits = items.filter(v => [...normalize3(v)].sort().join('') === [...draw].sort().join(''));
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'group3') {
    if (drawSet.size === 2) hits = items.filter(v => [...normalize3(v)].sort().join('') === [...draw].sort().join(''));
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'group6Multi') {
    for (const item of items) {
      const ds = [...new Set(item.replace(/\D/g, ''))];
      if (distinct && drawDigits.every(d => ds.includes(d)) && play.prizeBySize[ds.length]) {
        hits.push(item);
        prize += scaled(play.prizeBySize[ds.length]);
      }
    }
  } else if (playKey === 'group3Multi') {
    for (const item of items) {
      const ds = [...new Set(item.replace(/\D/g, ''))];
      if (drawSet.size === 2 && drawDigits.every(d => ds.includes(d)) && play.prizeBySize[ds.length]) {
        hits.push(item);
        prize += scaled(play.prizeBySize[ds.length]);
      }
    }
  } else if (playKey === 'directMulti') {
    for (const item of items) {
      const ds = [...new Set(item.replace(/\D/g, ''))];
      if (drawDigits.every(d => ds.includes(d)) && play.prizeBySize[ds.length]) {
        hits.push(item);
        prize += scaled(play.prizeBySize[ds.length]);
      }
    }
  } else if (playKey === 'leopardPack') {
    hits = drawSet.size === 1 ? ['豹子全包'] : [];
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'singleDigit') {
    const ds = pickText.replace(/\D/g, '').split('');
    hits = ds.filter(d => drawDigits.includes(d));
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'doubleFly') {
    hits = items.filter(item => {
      const ds = item.replace(/\D/g, '').split('');
      return ds.length >= 2 && ds.slice(0,2).every(d => drawDigits.includes(d));
    });
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'pair') {
    const repeated = drawDigits.find((d, i) => drawDigits.indexOf(d) !== i);
    hits = repeated ? items.filter(v => v.includes(repeated)) : [];
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'pos1' || playKey === 'pos2') {
    const pos = {百:0, 十:1, 个:2};
    hits = items.filter(item => {
      const checks = [...item.matchAll(/([百十个])(?:位)?(\d)/g)];
      const need = playKey === 'pos1' ? 1 : 2;
      return checks.length === need && checks.every(m => drawDigits[pos[m[1]]] === m[2]);
    });
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'span') {
    const actual = Math.max(...drawDigits.map(Number)) - Math.min(...drawDigits.map(Number));
    hits = items.filter(v => Number(v) === actual);
    prize = hits.length * scaled(play.prizes[actual]);
  } else if (playKey === 'sumCategory') {
    hits = items.map(item => item.replace(/^和值/, '')).filter(category => hitsSumCategory(draw, category));
    prize = hits.length * scaled(play.prize);
  } else if (playKey === 'sum') {
    const actual = drawDigits.map(Number).reduce((total, value) => total + value, 0);
    hits = items.filter(v => Number(v) === actual);
    prize = hits.length * scaled(play.prizes[actual]);
  } else if (playKey === 'circle6' || playKey === 'circle3') {
    for (const item of items) {
      const ds = [...new Set(item.replace(/\D/g, ''))];
      const correctType = playKey === 'circle6' ? drawSet.size === 3 : drawSet.size === 2;
      if (correctType && drawDigits.every(d => ds.includes(d)) && play.baseBySize[ds.length]) {
        hits.push(item);
        prize += play.prize * stake / play.baseBySize[ds.length];
      }
    }
  } else if (playKey === 'group6Dan' || playKey === 'group3Dan') {
    for (const item of items) {
      const ds = [...new Set(item.replace(/\D/g, ''))];
      const explicitDan = item.match(/(?:胆)?(\d+)\s*[拖托]\s*(\d+)/);
      const dan = explicitDan ? [...new Set(explicitDan[1])] : ds.slice(0, 1);
      const correctType = playKey === 'group6Dan' ? drawSet.size === 3 : drawSet.size === 2;
      if (correctType && dan.every(d => drawDigits.includes(d)) && drawDigits.every(d => ds.includes(d)) && play.prizeBySize[ds.length]) {
        hits.push(item);
        prize += scaled(play.prizeBySize[ds.length]);
      }
    }
  } else if (playKey === 'sticky6' || playKey === 'sticky3') {
    const ds = pickText.replace(/\D/g, '').split('');
    const correctType = playKey === 'sticky6' ? drawSet.size === 3 : drawSet.size === 2;
    hits = correctType ? ds.filter(d => drawDigits.includes(d)) : [];
    const stickyBase = play.baseByCount[ds.length];
    prize = stickyBase ? hits.length * play.prize * stake / stickyBase : 0;
  } else if (playKey === 'group3Pack') {
    hits = drawSet.size === 2 ? ['组三全包'] : [];
    prize = hits.length * (lottery === '福彩' ? plays.group3Multi.prizeBySize[10] * stake / plays.group3Multi.base : scaled(play.prize));
  } else {
    hits = Array.from({length: Number(customHits) || 0}, (_, i) => `命中${i + 1}`);
    prize = hits.length * (Number(customPrize) || 0) * stake / (Number(customBase) || 1);
  }
  return { hits, prize: Number(prize.toFixed(2)), playName: play.name };
}

function showResult(result, values) {
  const batchId = selectedWinningBatchId();
  const box = $('calcResult');
  box.classList.remove('empty');
  box.innerHTML = result.hits.length ? `
    <div>中奖金额</div><strong>${money(result.prize)}</strong>
    <div class="result-detail">${escapeHtml(result.playName)} · 命中${result.hits.length}项：${escapeHtml(result.hits.join('、'))}</div>
    <div class="calc-actions"><button id="addResult" class="primary">加入中奖清单</button></div>` :
    `<strong>未中奖</strong><div class="result-detail">${escapeHtml(result.playName)}没有匹配开奖号码${values.draw}</div>`;
  if (result.hits.length) $('addResult').onclick = () => {
    const record = values.note.match(/第?(\d+)条?/)?.[1] || `新${entries.length + 1}`;
    const purchaseAmount = result.hits.length * values.stake;
    entries.push({ id: `custom-${Date.now()}`, record, batchId, lottery: values.lottery,
      original: values.note || values.pickText, playName: result.playName, hit: result.hits.join('、'),
      match: values.note || `${result.playName}：${result.hits.join('、')}`,
      stake: purchaseAmount, odds: purchaseAmount ? Number((result.prize / purchaseAmount).toFixed(4)) : 0,
      prize: result.prize });
    winningBatchFilter = batchId;
    saveEntries(); render(); switchTab('ledger'); toast('已加入中奖清单');
  };
}

function normalizeStatedArithmeticTotals(text) {
  return text.replace(/(?:合计|总计|共计|一共|共)(?:\s*(?:合计|总计|共计|一共|共))*\s*[:：]?\s*(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)/g, '合计$1')
    .replace(/((?:合计|总计|共计|一共|共)\s*[：:]?\s*)\d+(?:\.\d+)?\s*\\?[*×xX]\s*\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)/g, '$1$2')
    .replace(/(^|\n|(?<=[元米块毛角]))[ \t]*(?:\d+(?:\.\d+)?\s*\\?[*×xX+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)(?=\s*(?:元|米|块|毛|角)?\s*(?:$|\n|[）)]))/g, '$1 合计$2');
}

function normalizeShortClaimedTotals(text) {
  return String(text).replace(/(?:总的|(?<![合总])总(?!计|的))(?=\s*[:：]?\s*(?:\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千万]+)\s*(?:元|米|块)?\s*(?:$|[！!；;。\r\n]))/g,'合计').replace(/(?<![总合])合(?!计)\s*[:：]?\s*(\d+(?:\.\d+)?)(\s*(?:元|米|块)?)(?=\s*(?:(?:福彩|福体|福彩体彩|福|体彩|体|排列三|排三|排|3\s*[Dd])\s*)?(?:$|[！!；;。\r\n]))/gi, '合计$1$2');
}

function normalizeChineseClaimedTotals(text) {
  return normalizeShortClaimedTotals(text).replace(/((?:总合计|合计|总计|共计|一共|共)(?:款)?\s*[:：]?\s*)([零〇一二两三四五六七八九十百]+)(?=\s*(?:元|米|块|[！!；;。\r\n]|$))/g,
    (match, prefix, amount) => `${prefix}${chineseAmount(amount)}`);
}

function extractClaimedAmount(text) {
  const clean = normalizeStatedArithmeticTotals(normalizeChineseClaimedTotals(text).replace(/&#x20;|&nbsp;/gi, ' ').replace(/🈴/g, '合计'))
    .replace(/(?:共|合计|总计|共计)?\s*\d+\s*注/g, ' ');
  const arithmeticTotal = [...clean.matchAll(/(?:^|\n)\s*(?:合计|总计|共计)?\s*(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*(?=$|\n)/g)];
  if (arithmeticTotal.length) {
    const last = arithmeticTotal[arithmeticTotal.length - 1];
    return Number(last[1]) * (['毛', '角'].includes(last[2]) ? 0.1 : 1);
  }
  const claimedLines = clean.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const hasStandaloneTotal = claimedLines.some(line => /^(?:总合计|合计|总计|共计|一共|共)(?:款)?\s*[，,:：]?\s*\d/.test(line));
  if (!hasStandaloneTotal) {
    const inlineSubtotals = claimedLines.flatMap(line => [...line.matchAll(/(?:合计|总计|共计)\s*[，,:：]?\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g)]);
    if (inlineSubtotals.length >= 2) return Number(inlineSubtotals.reduce((sum, match) =>
      sum + Number(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1), 0).toFixed(2));
  }
  const patterns = [
    /(?:合计|总计|共计|一共|共)(?:款)?\s*[，,:：]?\s*(\d+(?:\.\d+)?)\s*(?:元|米)?/g,
    /(?:计)\s*[，,:：]?\s*(\d+(?:\.\d+)?)\s*(?:元|米)/g
  ];
  let found = null;
  for (const pattern of patterns) {
    for (const match of clean.matchAll(pattern)) {
      if (!found || match.index >= found.index) found = { index: match.index, amount: Number(match[1]) };
    }
  }
  return found ? found.amount : '';
}

function normalizeDotDelimitedMultiplier(text) {
  // 三位号码用点号分隔，尾号后紧跟“点号+倍率+玩法”时，
  // 该点号不是小数点；金额计算和实际注数应采用同一解释。
  return text.replace(/(?<!\d)(\d{3})[.。](\d{1,2})\s*倍(?=\s*(?:直组|单组|组直|直|单|组))/g, '$1 $2倍');
}

function normalizeWelfare3DMarker(text) {
  return String(text || '').replace(/(?:福(?:彩)?[ \t]*)?(?<![A-Za-z])(?:3|３|三)[ \t]*[DdＤｄ](?![A-Za-z])/g, '福彩');
}

function normalizedSingleBetNumberSource(text) {
  // Metadata is never a pick; preserve longer selections without splitting them.
  const withoutTotals = normalizeStatedArithmeticTotals(normalizeDotDelimitedMultiplier(normalizeBasicMultipliers(normalizeWelfare3DMarker(text))))
    .replace(/(福彩|[福褔]|体彩|[体體])\s*家\s*\d+(?=\s*(?:直选|直|组选|组|单))/g, '$1 ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[：:]?\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块|注)?/g, ' ')
    // “注15”是注数说明，先移除它，避免上一行末尾号码被误当成“239注”。
    .replace(/(?<!\d)注\s*[:：=＝]?\s*\d+/g, ' ')
    .replace(/(?<!\d)\d+\s*注/g, ' ')
    .replace(/(?:注数|总注数)\s*[:：=＝]?\s*\d+/g, ' ')
    .replace(/(?<!\d)\d+\s*期/g, ' ')
    .replace(/定位(?=\s*\d+\s*注\s*(?:直选|直))/g, '')
    .replace(/(?<!\d)\d+(?:\.\d+)?\s*倍/g, ' ')
    // Short parenthetical numbers are commonly subtotals/annotations; longer
    // parenthetical digit strings can be complete复式 selections (e.g. 03578).
    .replace(/[（(]\s*\d{1,3}(?:\.\d+)?\s*[）)]/g, ' ')
    .replace(/(?<!\d)\d+(?:\.\d+)?\s*(?:毛|角|元|米|块)/g, ' ');
  return withoutTotals;
}

function extractThreeDigitNumbers(text) {
  return normalizedSingleBetNumberSource(text).match(/(?<!\d)\d{3}(?!\d)/g) || [];
}

function normalizeEachStakeWording(text) {
  return text.replace(/(?:各\s*(?:个|注)|每\s*(?:个|注)|个个)\s*(?:打\s*)?(?=[零〇一二两三四五六七八九十百\d])/g, '各');
}

function rateFromText(text) {
  text = normalizeEachStakeWording(text);
  // 玩法或“各/打”后的小数明确表示每项金额；只有写“倍”才按倍率。
  text = text.replace(/(直组|单组|直选|组选|双飞|定位|独胆|每注|直|单|组|飞|胆|各(?:打)?|打)(\s*)(\d+\.\d+|\.\d+)(?![\d.]|\s*(?:倍|毛|角|元|米|块))/g, '$1$2$3元');
  const digit = text.match(/(?:各(?:打)?|打)\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (digit) return Number(digit[1]) * (['毛', '角'].includes(digit[2]) ? 0.1 : 1);
  const unitlessDecimal = text.match(/(?:每注|各(?:打)?|打)\s*(0?\.\d+)(?!\d)\s*(?:元|米|块)?/);
  if (unitlessDecimal) return Number(unitlessDecimal[1]);
  const cn = text.match(/(?:各(?:打)?|打)\s*([零〇一二两三四五六七八九十百]+)\s*(毛|角|元|米|块)/);
  if (!cn) return null;
  return chineseAmount(cn[1]) * (['毛', '角'].includes(cn[2]) ? 0.1 : 1);
}

function calculateFlyingBet(text, claimed, lotteryFactor = 1) {
  if (!/双?飞/.test(text)) return null;

  const multiPairClause = text.match(/((?:\d{2}[\s,，、.。/\-]+)+\d{2})\s*双?飞\s*(?:各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)(?:钱)?/);
  if (multiPairClause) {
    const pairs = multiPairClause[1].match(/(?<!\d)\d{2}(?!\d)/g) || [];
    const stake = chineseAmount(multiPairClause[2]) * (['毛', '角'].includes(multiPairClause[3]) ? 0.1 : 1);
    const amount = pairs.length * stake * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${pairs.length}组双飞（${pairs.join('、')}） × 每组${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }

  const explicitClauses = [...text.matchAll(/(?<!\d)(\d{2})(?!\d)\s*双?飞\s*(?:各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)(?:钱)?/g)];
  if (explicitClauses.length) {
    const details = explicitClauses.map(match => {
      const stake = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
      return { pair: match[1], stake };
    });
    const amount = details.reduce((sum, item) => sum + item.stake, 0) * lotteryFactor;
    return {
      amount: Number(amount.toFixed(2)),
      claimed,
      confident: true,
      reasons: [`飞号逐项计算：${details.map(item => `${item.pair}飞${money(item.stake)}元`).join(' + ')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`]
    };
  }

  const unitlessClauses = [...text.matchAll(/(?<!\d)(\d{2})(?!\d)\s*双?飞\s*(?:各(?:打)?|打)?\s*(\d+(?:\.\d+)?)(?![\d.]|\s*(?:倍|毛|角|元|米|块))/g)];
  if (unitlessClauses.length) {
    const details = unitlessClauses.map(match => ({ pair: match[1], stake: Number(match[2]) }));
    const amount = details.reduce((sum, item) => sum + item.stake, 0) * lotteryFactor;
    return {
      amount: Number(amount.toFixed(2)),
      claimed,
      confident: true,
      reasons: [`飞号逐项固定金额：${details.map(item => `${item.pair}飞${money(item.stake)}元`).join(' + ')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`]
    };
  }

  const withoutMetadata = text
    .replace(/\d{4}年\d{1,2}月\d{1,2}日\s+\d{1,2}:\d{2}/g, ' ')
    .replace(/(?:合计|总计|共计|一共|共)\s*[：:]?\s*\d+(?:\.\d+)?\s*(?:元|米)?/g, ' ')
    .replace(/[（(]\s*\d+(?:\.\d+)?\s*[）)]/g, ' ')
    .replace(/(?:各(?:打)?|打)?\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十]+)\s*(?:倍|元|米|块|毛|角)/g, ' ');
  const pairs = withoutMetadata.match(/(?<!\d)\d{2}(?!\d)/g) || [];
  if (!pairs.length) return null;

  let rate = rateFromText(text);
  if (rate == null) {
    const times = text.match(/(?:各(?:打)?|打)?\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
    if (times) rate = numericValue(times[1]) * 10;
  }
  if (rate == null) {
    const leadingFlyMoney = text.match(/双?飞\s*\d{2}\s+([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
    if (leadingFlyMoney) rate = chineseAmount(leadingFlyMoney[1]) * (['毛', '角'].includes(leadingFlyMoney[2]) ? 0.1 : 1);
  }
  if (rate == null) {
    const flyMoney = text.match(/双?飞\D{0,6}(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
    if (flyMoney) rate = Number(flyMoney[1]) * (['毛', '角'].includes(flyMoney[2]) ? 0.1 : 1);
  }
  if (rate == null) {
    // 双飞“各二十”是常用的每组明确金额；写“倍”时才走倍数规则。
    const bareChineseMoney = text.match(/(?:各(?:打)?|打)\s*([零〇一二两三四五六七八九十百]+)(?!\s*倍)/);
    if (bareChineseMoney) rate = chineseAmount(bareChineseMoney[1]);
  }
  if (rate == null) return null;

  return {
    amount: Number((pairs.length * rate * lotteryFactor).toFixed(2)),
    claimed,
    confident: true,
    reasons: [`${pairs.length}组飞号（${pairs.join('、')}） × 每组${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`]
  };
}

function calculateTieredFlyingBet(text, claimed, lotteryFactor) {
  // 一个“双飞/飞”标题后可连续写不同价位，后续两位号码仍继承双飞玩法。
  // 必须逐段消费，不能把第二段的金额（如“47打20”的20）当飞号。
  const body = text.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const heading = body.match(/^(?:(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd])\s*[:：]?\s*)?(?:双飞|飞)\s*/i);
  if (!heading) return null;
  let remainder = body.slice(heading[0].length);
  let currentLotteryFactor = heading[1] ? (/福体|福彩体彩/.test(heading[1]) ? 2 : 1) : lotteryFactor;
  const tiers = [];
  const pattern = /^((?:\d{2}[\s/、，,。.\-]+)*\d{2})\s*(?:个打|各(?:打)?|打)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?/;
  while (remainder) {
    remainder = remainder.replace(/^[\s，,、。.;；/\-]+/, '');
    if (!remainder) break;
    const repeatedHeading = remainder.match(/^(?:(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd])\s*[:：]?\s*)?(?:双飞|飞)\s*/i);
    if (repeatedHeading) {
      if (repeatedHeading[1]) currentLotteryFactor = /福体|福彩体彩/.test(repeatedHeading[1]) ? 2 : 1;
      remainder = remainder.slice(repeatedHeading[0].length).replace(/^[\s，,、。.;；/\-]+/, '');
    }
    const match = remainder.match(pattern);
    if (!match) return null;
    const pairs = match[1].match(/\d{2}/g) || [];
    const value = chineseAmount(match[2]);
    if (!match[3] && value < 10) return { amount: '', claimed, confident: false,
      reasons: [`飞号${pairs.join('、')}后“打${match[2]}”没有金额单位或“倍”，不能确定单组投注额。`],
      needs: [`请把“打${match[2]}”补成“${match[2]}元”或“${match[2]}倍”。`] };
    const stake = value * (match[3] === '倍' ? 10 : ['毛', '角'].includes(match[3]) ? 0.1 : 1);
    tiers.push({ pairs, stake, lotteryFactor: currentLotteryFactor });
    remainder = remainder.slice(match[0].length);
  }
  if (tiers.length < 2) return null;
  const amount = tiers.reduce((sum, tier) => sum + tier.pairs.length * tier.stake * tier.lotteryFactor, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`双飞分档计算：${tiers.map(tier => `${tier.pairs.join('、')}共${tier.pairs.length}组 × 各${tier.stake}元${tier.lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`).join('；')}`] };
}

function chineseAmount(value) {
  if (/^\d+(?:\.\d+)?$/.test(value)) return Number(value);
  const digits = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  let total = 0;
  let rest = value;
  if (rest.includes('百')) {
    const [left, right = ''] = rest.split('百');
    total += (digits[left] || 1) * 100;
    rest = right;
  }
  if (rest.includes('十')) {
    const [left, right = ''] = rest.split('十');
    total += (digits[left] || 1) * 10 + (digits[right] || 0);
  } else if (rest) {
    total += digits[rest] || 0;
  }
  return total;
}

function multiplierStake(text, base) {
  const match = text.match(/([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
  return match ? numericValue(match[1]) * base : null;
}

function explicitMoney(text) {
  const matches = [...text.matchAll(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g)];
  if (!matches.length) return null;
  const match = matches[0];
  const value = chineseAmount(match[1]);
  return value * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
}

function threePositionPermutations(digits) {
  const selections = new Set();
  for (let first = 0; first < digits.length; first++) {
    for (let second = 0; second < digits.length; second++) {
      for (let third = 0; third < digits.length; third++) {
        if (first !== second && first !== third && second !== third) selections.add(digits[first] + digits[second] + digits[third]);
      }
    }
  }
  return selections;
}

function calculateImplicitRotorDirectBet(text, claimed, lotteryFactor) {
  // “0958 组六直一倍 48”是全倒/转圈直选的常用简写：0958 的全部排列共 24 注。
  // 仅接受完整的“六码（组六）直”行，避免把普通组六复式误作转圈。
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trim()).filter(Boolean);
  if (!lines.length) return null;
  let currentFactor = lotteryFactor;
  let currentTargets = lotteryTargets(text);
  const parts = [];
  for (const sourceLine of lines) {
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/.test(sourceLine)) continue;
    let line = sourceLine;
    const marker = line.match(/福体|福彩体彩|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/i);
    if (marker) {
      currentTargets = lotteryTargets(marker[0]);
      currentFactor = currentTargets.length;
      line = line.replace(marker[0], ' ').trim();
    }
    if (!line) continue;
    const match = line.match(/^(\d{3,10}(?:[\s、，,.。/\-]+\d{3,10})*)[\s.。]*组六\s*(?:直选|直)\s*([一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍(?:\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?$/);
    if (!match) return null;
    const selections = match[1].match(/\d{3,10}/g);
    const rotorParts = selections.map(digits => ({ digits, permutations: threePositionPermutations(digits).size }));
    const permutations = rotorParts.reduce((sum, part) => sum + part.permutations, 0);
    const times = chineseAmount(match[2]);
    const amount = permutations * times * 2 * currentFactor;
    const stated = match[3] === undefined ? null : Number(match[3]);
    if (stated != null && Math.abs(amount - stated) > 0.000001) {
      return { amount: '', claimed, confident: false,
        reasons: [`全倒直选“${match[1]}”按${permutations}种排列应为${money(amount)}元，但本行写${money(stated)}元。`],
        needs: ['请核对该行的全倒号码、倍率或金额。'] };
    }
    for (const part of rotorParts) {
      parts.push({ ...part, times, amount: part.permutations * times * 2 * currentFactor, factor: currentFactor, targets: currentTargets });
    }
  }
  if (!parts.length) return null;
  const amount = Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2));
  return { amount, claimed, confident: true, rotorParts: parts,
    reasons: [`全倒（组六直）按全部排列直选：${parts.map(part => `${part.digits}共${part.permutations}种排列 × ${part.times}倍 × 2元${part.factor === 2 ? ' × 福彩体彩两边' : ''} = ${money(part.amount)}元`).join('；')}`] };
}

function parseSharedSingleAndGroup3(text) {
  const lotteries = text.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (lotteries.length > 1) return null;
  const source = normalizeChineseClaimedTotals(normalizeBetAliases(text.replace(/组([36])(?=\s*(?:毛|角|元|米|块))/g, '组选$1')))
    .replace(/(?:直选组选|组选直选|直组|单组|组直|组单)\s*(?:各打|各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g, '直$1$2组$1$2')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ');
  const termPattern = /((?:三码\s*)?组三|组选|组六|组(?![三六])|直选|直)\s*(?:各打|各记|各买|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g;
  const terms = [...source.matchAll(termPattern)];
  const group3 = terms.filter(term => /组三/.test(term[1]));
  const direct = terms.filter(term => /直/.test(term[1]));
  const group = terms.filter(term => !/组三|直/.test(term[1]));
  if (group3.length !== 1 || group.length !== 1 || direct.length > 1 || terms.length !== 2 + direct.length) return null;
  const numberSource = source.replace(termPattern, match => ' '.repeat(match.length));
  const numberMatches = [...numberSource.matchAll(/(?<!\d)\d{3}(?!\d)/g)];
  if (!numberMatches.length || /[^\s、，,.。\/\-:：!！]/.test(numberSource.replace(/(?<!\d)\d{3}(?!\d)/g, ''))) return null;
  if (!(numberMatches[numberMatches.length - 1].index + 3 <= terms[0].index
    || numberMatches[0].index >= terms[terms.length - 1].index + terms[terms.length - 1][0].length)) return null;
  const numbers = numberMatches.map(match => match[0]);
  if (numbers.some(number => new Set(number).size !== 3)) return null;
  const stake = term => chineseAmount(term[2]) * (term[3] === '倍' ? /组三/.test(term[1]) ? 10 : 2 : /毛|角/.test(term[3]) ? 0.1 : 1);
  return { numbers, directStake: direct.length ? stake(direct[0]) : 0, groupStake: stake(group[0]), group3Stake: stake(group3[0]) };
}

function calculateSharedSingleAndGroup3(text, claimed) {
  const bet = parseSharedSingleAndGroup3(text);
  if (!bet) return null;
  const factor = lotteryTargets(text).length;
  return { amount: Number((bet.numbers.length * (bet.directStake + bet.groupStake + bet.group3Stake) * factor).toFixed(2)), claimed, confident: true,
    reasons: [`共用${bet.numbers.length}组号码：${bet.directStake ? `直选每组${bet.directStake}元 + ` : ''}组选每组${bet.groupStake}元 + 三码组三每组${bet.group3Stake}元${factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseCompoundSelectionBasis(text) {
  const lotteryMarkers = text.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (lotteryMarkers.length > 1) return null;
  const source = normalizeChineseClaimedTotals(text)
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ');
  const labels = source.match(/复[式试]|(?:三码\s*)?组三/g) || [];
  if (labels.length !== 1) return null;
  const label = /组三/.test(labels[0]) ? '组三' : labels[0];
  const withoutLabel = source.replace(/复[式试]|(?:三码\s*)?组三/, ' ');
  const rateMatches = [...withoutLabel.matchAll(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g)];
  if (rateMatches.length > 1 || (!rateMatches.length && label === '组三')) return null;
  const rateMatch = rateMatches[0];
  const selectionsSource = withoutLabel
    .replace(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/, ' ')
    .replace(/各打|各记|各买|要打|各|打|记|买/g, ' ');
  const selections = selectionsSource.match(/(?<!\d)\d{3,10}(?!\d)/g) || [];
  if (!selections.length || /[^\s、，,.。\/\-:：!！]/.test(selectionsSource.replace(/(?<!\d)\d{3,10}(?!\d)/g, ''))) return null;
  if (label === '组三' && selections.some(selection => selection.length !== 3 || new Set(selection).size < 2)) return null;
  const unit = rateMatch?.[2] || '倍';
  const rate = rateMatch ? chineseAmount(rateMatch[1]) : 1;
  return selections.map(selection => {
    const unique = new Set(selection).size;
    const rotor = label !== '组三' && selection.length === 3;
    const count = rotor ? unique === 3 ? 6 : unique === 2 ? 3 : 1 : 1;
    const base = rotor || (label === '组三' && unique === 2) ? 2 : 10;
    const stake = rate * (unit === '倍' ? base : /毛|角/.test(unit) ? 0.1 : 1);
    return { selection, label, rotor, count, stake, unique };
  });
}

function calculateCompoundSelectionBasis(text, claimed) {
  const selections = parseCompoundSelectionBasis(text);
  if (!selections) return null;
  const lotteryFactor = lotteryTargets(text).length;
  return { amount: Number((selections.reduce((total, selection) => total + selection.count * selection.stake, 0) * lotteryFactor).toFixed(2)), claimed, confident: true,
    reasons: selections.map(selection => `${selection.selection}${selection.rotor ? '全倒' : selection.label}：${selection.count}注 × ${selection.stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`) };
}

function calculateFixedAmountPlay(text, claimed, lotteryFactor) {
  const fixedMatch = text.match(/(复式|复试|转一?圈|转子|打包组三|组三全包|组三包)/);
  if (!fixedMatch) return null;
  const keyword = fixedMatch[1];
  if (keyword === '转子') {
    const residue = text
      .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
      .replace(/福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]/gi, ' ')
      .replace(/转子/g, ' ')
      .replace(/(?<!\d)\d{3}(?!\d)/g, ' ')
      .replace(/各?\s*(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍/g, ' ')
      .replace(/[\s,，、.。:：;；/\-]+/g, '');
    if (residue) return null;
    const numbers = extractThreeDigitNumbers(text);
    const times = multiplierStake(text, 1) || 1;
    if (numbers.length) {
      const permutations = numbers.reduce((total, number) => {
        const counts = [...number].reduce((map, digit) => ({ ...map, [digit]: (map[digit] || 0) + 1 }), {});
        return total + 6 / Object.values(counts).reduce((value, count) => value * (count === 3 ? 6 : count), 1);
      }, 0);
      const amount = permutations * times * 2 * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`转子${numbers.join('、')}共${permutations}种排列 × ${times}倍${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  if (/^转一?圈$/.test(keyword)) {
    const numbers = normalizedSingleBetNumberSource(text).match(/(?<!\d)\d{2,10}(?!\d)/g) || [];
    const hasOnlyThreeDigitNumbers = numbers.length > 0 && numbers.every(number => number.length === 3);
    const wantsGroup3 = /组三/.test(text);
    const wantsGroup6 = /组六/.test(text);
    const times = multiplierStake(text, 1) || 1;
    const perNoteMoney = text.match(/转一?圈\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
    if (perNoteMoney && !hasOnlyThreeDigitNumbers && !/各|每注|每个|直选|直|单/.test(text)) {
      const amount = chineseAmount(perNoteMoney[1]) * (['毛', '角'].includes(perNoteMoney[2]) ? 0.1 : 1) * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: ['转圈按明确金额整项投注，不乘排列数量'] };
    }
    if (hasOnlyThreeDigitNumbers && !wantsGroup3 && !wantsGroup6 && perNoteMoney) {
      const rate = chineseAmount(perNoteMoney[1]) * (['毛', '角'].includes(perNoteMoney[2]) ? 0.1 : 1);
      const permutations = numbers.reduce((total, number) => total + (new Set(number).size === 3 ? 6 : new Set(number).size === 2 ? 3 : 1), 0);
      return { amount: Number((permutations * rate * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`转圈直选${permutations}种排列 × 每注${rate}元`] };
    }
    if (hasOnlyThreeDigitNumbers && !wantsGroup3 && !wantsGroup6 && /倍/.test(text)) {
      const permutations = numbers.reduce((total, number) => total + (new Set(number).size === 3 ? 6 : new Set(number).size === 2 ? 3 : 1), 0);
      return { amount: Number((permutations * times * 2 * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`转圈直选${permutations}种排列 × ${times}倍 × 2元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
    if (numbers.length && (wantsGroup3 || wantsGroup6)) {
      let baseTotal = 0;
      const details = [];
      for (const number of numbers) {
        const size = new Set(number.split('')).size;
        if (wantsGroup3 && plays.circle3.baseBySize[size]) {
          baseTotal += plays.circle3.baseBySize[size];
          details.push(`${number}的${size}码组三${plays.circle3.baseBySize[size]}元`);
        }
        if (wantsGroup6 && plays.circle6.baseBySize[size]) {
          baseTotal += plays.circle6.baseBySize[size];
          details.push(`${number}的${size}码组六${plays.circle6.baseBySize[size]}元`);
        }
      }
      if (baseTotal) {
        const amount = baseTotal * times * lotteryFactor;
        return { amount: Number(amount.toFixed(2)), claimed, confident: true,
          reasons: [`转圈查表：${details.join(' + ')}；${times}倍${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
      }
    }
  }
  if (/复式|复试/.test(keyword)) {
    const sets = normalizedSingleBetNumberSource(text).match(/(?<!\d)\d{3,10}(?!\d)/g) || [];
    const eachRate = rateFromText(text);
    const stake = multiplierStake(text, 10);
    if (sets.length && (eachRate != null || stake != null)) {
      const perSet = eachRate ?? stake;
      const amount = sets.length * perSet * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`直选复式${sets.length}组 × 每组${perSet}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  const tail = text.slice((fixedMatch.index || 0) + keyword.length);
  const tailMoney = explicitMoney(tail);
  if (tailMoney != null) {
    const amount = tailMoney * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${keyword}按原文明确金额${tailMoney}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const stated = tail.match(/^\D{0,4}([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*$/);
  if (stated && !/倍/.test(tail)) {
    const amount = chineseAmount(stated[1]) * (['毛', '角'].includes(stated[2]) ? 0.1 : 1) * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${keyword}按原文明确金额${chineseAmount(stated[1])}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }

  return null;
}

function isWelfareGroup3FullPack(text, lottery) {
  return lottery === '福彩' && /(?:全包\s*组三|组三\s*全包)/.test(text)
    && !/打包|[粘沾]边/.test(text);
}

function calculateStickyBet(text, claimed, lotteryFactor) {
  const combinedSticky = text.match(/[沾粘]边赖\s*(?:组三组六|组六组三)\s*(?:胆\s*)?([0-9]{1,7})/);
  if (combinedSticky) {
    const count = new Set(combinedSticky[1]).size;
    const group3Base = plays.sticky3.baseByCount[count];
    const group6Base = plays.sticky6.baseByCount[count];
    if (group3Base && group6Base) {
      const times = multiplierStake(text, 1) || 1;
      const amount = (group3Base + group6Base) * times * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`沾边赖${count}胆：组三${group3Base}元 + 组六${group6Base}元 × ${times}倍${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  const sharedStickyDigits = text.match(/([0-9]{1,7})\s*[沾粘]边(?:赖)?/)?.[1]
    || text.match(/[沾粘]边(?:赖)?\s*(?:胆)?\s*([0-9]{1,7})/)?.[1];
  if (sharedStickyDigits && /组三/.test(text) && /组六/.test(text)) {
    const count = new Set(sharedStickyDigits).size;
    const rates = ['组三', '组六'].map(label => {
      const match = text.match(new RegExp(`${label}\\s*(?:各(?:打)?|打)?\\s*([一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)`));
      if (!match) return null;
      const value = chineseAmount(match[1]);
      const base = plays[label === '组三' ? 'sticky3' : 'sticky6'].baseByCount[count];
      return match[2] === '倍' ? base * value : value * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
    });
    if (rates.some(rate => rate == null)) return { amount: '', claimed, confident: false,
      reasons: ['已识别共用胆码的粘边组三和组六，但两种玩法的投注额度没有写完整。'],
      needs: ['请分别补充组三、组六的倍数或金额单位。'] };
    return { amount: Number(((rates[0] + rates[1]) * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`粘边${count}胆：组三${rates[0]}元 + 组六${rates[1]}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const independent = text.match(/一码\s*[沾粘]边赖\s*([0-9](?:[\s,，、]+[0-9])*)\s*(组三|组六)\s*([一二两三四五六七八九十]|\d+)\s*倍/);
  if (independent) {
    const digits = independent[1].match(/\d/g);
    const base = plays[independent[2] === '组三' ? 'sticky3' : 'sticky6'].baseByCount[1];
    const amount = digits.length * base * numericValue(independent[3]) * lotteryFactor;
    return { amount, claimed, confident: true,
      reasons: [`${digits.length}个独立一码粘边赖${independent[2]} × 每个${base}元 × ${independent[3]}倍`] };
  }
  const type = sharedStickyDigits && /组三/.test(text) && !/组六/.test(text)
    ? 'sticky3'
    : sharedStickyDigits && /组六/.test(text) && !/组三/.test(text)
      ? 'sticky6'
      : /粘边赖组三/.test(text) ? 'sticky3' : /粘边赖组六/.test(text) ? 'sticky6' : '';
  if (!type) return null;
  if (/全包/.test(text)) {
    if (type !== 'sticky3') return null;
    const amount = 180 * (multiplierStake(text, 1) || 1) * lotteryFactor;
    return { amount, claimed, confident: true, reasons: [`组三粘边赖全包${amount}元`] };
  }
  const selected = sharedStickyDigits || text.match(/(?:胆|组三|组六)\s*([0-9]+)/)?.[1] || '';
  const count = new Set(selected.split('').filter(Boolean)).size;
  const base = plays[type].baseByCount[count];
  if (!base) return null;
  const times = multiplierStake(text, 1) || 1;
  const amount = base * times * lotteryFactor;
  return { amount, claimed, confident: true,
    reasons: [`粘边赖${type === 'sticky3' ? '组三' : '组六'}${count}胆 × ${times}倍${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateMultiGroupBet(text, claimed, lotteryFactor) {
  const sharedGroupText = /组选/.test(text) && /组三/.test(text) && !/组六/.test(text)
    ? text.replace(/组选/g, '组六') : text;
  text = sharedGroupText;
  const hasGroup6 = /组六/.test(text);
  const hasGroup3 = /组三/.test(text) && !/打包组三|组三全包|粘边赖组三/.test(text);
  if (!hasGroup6 && !hasGroup3) return null;
  const sets = normalizedSingleBetNumberSource(text).match(/(?<!\d)\d{4,10}(?!\d)/g) || [];
  if (!sets.length) return null;

  const eachRate = rateFromText(text);
  const sharedGroupMoney = text.match(/(?:组六\s*组三|组三\s*组六)\s*各\s*(\d+(?:\.\d+)?)(?![\d.]|\s*倍)/);
  const generalStake = eachRate ?? (sharedGroupMoney ? Number(sharedGroupMoney[1]) : multiplierStake(text, 10))
    ?? (hasGroup6 !== hasGroup3 ? explicitMoney(text) : null);
  const firstTimes = text.search(/([一二两三四五六七八九十]|\d+)\s*倍/);
  const firstGroup = text.search(/组三|组六/);
  const usesLeadingTimes = firstTimes >= 0 && firstTimes < firstGroup;
  const stakeAfter = label => {
    // “1247组六打两倍，组三打一倍”中两个组选玩法的倍率各自独立，
    // 不能退回使用全文第一个倍率。
    const multiplierBefore = usesLeadingTimes && text.match(new RegExp(`([一二两三四五六七八九十]|\\d+)\\s*倍\\s*${label}`));
    if (multiplierBefore) return numericValue(multiplierBefore[1]) * 10;
    const multiplier = text.match(new RegExp(`${label}\\s*(?:各(?:打)?|打)?\\s*([一二两三四五六七八九十]|\\d+)\\s*倍`));
    if (multiplier) return numericValue(multiplier[1]) * 10;
    const match = text.match(new RegExp(`${label}\\s*(?:各(?:打)?)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)?`));
    if (!match) return null;
    const following = text.slice((match.index || 0) + match[0].length).trimStart();
    if (!match[2] && (/^\d/.test(match[1]) && match[1].replace(/\D/g, '').length >= 4 || following.startsWith('倍') || following.startsWith('码'))) return null;
    const value = chineseAmount(match[1]);
    return value * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
  };
  const chineseStakeBefore = label => {
    const match = text.match(new RegExp(`([零〇一二两三四五六七八九十百]+)\\s*${label}`));
    return match ? chineseAmount(match[1]) : null;
  };
  const explicitStakeAfter = label => {
    const match = text.match(new RegExp(`${label}\\s*(\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)`));
    return match ? Number(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1) : null;
  };
  const group6Stake = hasGroup6 ? (explicitStakeAfter('组六') ?? stakeAfter('组六') ?? chineseStakeBefore('组六') ?? generalStake) : 0;
  const group3Stake = hasGroup3 ? (explicitStakeAfter('组三') ?? stakeAfter('组三') ?? generalStake) : 0;
  if ((hasGroup6 && group6Stake == null) || (hasGroup3 && group3Stake == null)) return null;
  const amount = sets.length * ((group6Stake || 0) + (group3Stake || 0)) * lotteryFactor;
  const labels = [hasGroup6 ? `组六${group6Stake}元` : '', hasGroup3 ? `组三${group3Stake}元` : ''].filter(Boolean).join(' + ');
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${sets.length}组完整组选号码（${sets.join('、')}） ×（${labels}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}；按明确的组三/组六计价，不按直选复式或拆成三位单式`] };
}

function calculateSlashDelimitedMultiGroupLines(text, claimed, lotteryFactor) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line
    && !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d/.test(line));
  if (lines.length < 2 || !lines.every(line => /[/／]/.test(line))) return null;
  const details = [];
  let total = 0;
  for (const line of lines) {
    const body = line.replace(/^(?:福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*/i, '').trim();
    const match = body.match(/^(\d{4,10})\s*[/／]\s*(组三\s*组六|组六\s*组三)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/);
    if (!match) return null;
    const value = chineseAmount(match[3]);
    const stake = match[4] === '倍' ? value * 10 : value * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    total += stake * 2;
    details.push(`${match[1]}的组三、组六各${stake}元`);
  }
  const amount = total * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`斜杠分隔的多行复式分别计算：${details.join('；')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
}

function calculateItemizedMultiGroupMoneyLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const header = lines[0].match(/^(?:(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*)?(组三|组六)$/i);
  if (!header) return null;
  const items = lines.slice(1).map(line => line.match(/^(\d{4,10})\s*(?:一|[-—–:：])\s*(\d+(?:\.\d+)?)\s*(元|米|块)$/));
  if (items.some(item => !item)) return null;
  const factor = /福体|福彩体彩/.test(header[1] || '') ? 2 : 1;
  const subtotal = items.reduce((sum, item) => sum + Number(item[2]), 0);
  const amount = Number((subtotal * factor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`${header[2]}逐行固定金额：${items.map(item => `${item[1]}=${item[2]}元`).join(' + ')}${factor === 2 ? '，福彩体彩两边' : ''}`] };
}

function calculateItemizedPositionFixedMoney(text, claimed) {
  const pattern = /(?:(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排列|排三|排)\s*)?(百位?|十位?|个位?)\s*(\d+)\s*[/／]\s*(\d+(?:\.\d+)?)\s*(元|米|块)?/gi;
  const matches = [...text.matchAll(pattern)];
  if (!matches.length || !matches.some(match => match[1])) return null;
  const residue = text.replace(pattern, ' ').replace(/[\s,，、;；。]+/g, '');
  if (residue) return null;
  let activeLottery = '';
  let total = 0;
  const details = [];
  for (const match of matches) {
    activeLottery = match[1] || activeLottery;
    if (!activeLottery) return null;
    const factor = /福体|福彩体彩/.test(activeLottery) ? 2 : 1;
    const amount = Number(match[4]);
    total += amount * factor;
    details.push(`${activeLottery}${match[2]}${match[3]}=${amount}元${factor === 2 ? '×2' : ''}`);
  }
  return { amount: Number(total.toFixed(2)), claimed, confident: true,
    reasons: [`定位逐项固定金额：${details.join(' + ')}`] };
}

function calculateNumbersThenSharedDirectGroupMultiplier(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const tail = lines.at(-1).match(/^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*(?:(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/i);
  if (!tail) return null;
  const play = lines.at(-2).match(/^(?:直选\s*组选|组选\s*直选|直\s*组|组\s*直|单\s*组|组\s*单)\s*各?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍$/);
  if (!play) return null;
  const numberLines = lines.slice(0, -2);
  if (!numberLines.every(line => /^\d{3}(?:[\s、，,.。/+＋-]+\d{3})*$/.test(line))) return null;
  const numbers = numberLines.flatMap(line => line.match(/(?<!\d)\d{3}(?!\d)/g) || []);
  if (!numbers.length) return null;
  const times = numericValue(play[1]);
  const factor = /福体|福彩体彩/.test(tail[1]) ? 2 : 1;
  const amount = Number((numbers.length * times * 4 * factor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`${numbers.length}注 ×（直选${times}倍2元 + 组选${times}倍2元）${factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePrefixedIndependentBetLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const prefix = lines[0].match(/^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*(?=\d)/i)?.[1];
  if (!prefix) return null;
  const summary = /^(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const betLines = lines.filter(line => !summary.test(line));
  betLines[0] = betLines[0].replace(new RegExp(`^${prefix}\s*`, 'i'), '');
  const selfContainedLine = line => /(?:[一二两三四五六七八九十]+|\d+)\s*(?:单|直)\s*(?:[一二两三四五六七八九十]+|\d+)\s*组/.test(line)
    || /(?:直组|单组|组选)\s*(?:各\s*)?(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/.test(line)
    || /跨\s*(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍/.test(line)
    || /^(?:(\d)\1\1[.。\s]*)+\s*(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍$/.test(line);
  if (!betLines.every(selfContainedLine)) return null;
  const parts = [];
  for (const line of betLines) {
    const result = autoCalculateBet(`${prefix} ${line}`, false);
    if (!result.confident || result.amount === '') return { amount: '', claimed, confident: false,
      reasons: [`首行彩票标记下的投注行“${line}”无法可靠计算，不能退回整条统一计价。`],
      needs: result.needs?.length ? result.needs : ['请核对该行号码、玩法和金额或倍数。'] };
    parts.push({ line, amount: Number(result.amount) });
  }
  const amount = Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`首行彩票标记下逐行计算：${parts.map(part => `${part.line}=${part.amount}元`).join('；')}`] };
}

function calculateListedLeopardSingles(text, claimed) {
  if (/\r?\n/.test(text) || /豹子/.test(text)) return null;
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length || numbers.some(number => new Set(number).size !== 1)) return null;
  const multiplier = text.match(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍\s*$/);
  if (!multiplier) return null;
  const residue = text
    .replace(/福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd]/gi, ' ')
    .replace(/(?<!\d)\d{3}(?!\d)/g, ' ')
    .replace(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍/g, ' ')
    .replace(/[\s、，,.。/+＋-]+/g, '');
  if (residue) return null;
  const times = numericValue(multiplier[1]);
  const factor = lotteryTargets(text).length;
  const amount = Number((numbers.length * times * 2 * factor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`列出${numbers.length}个豹子号码 × 直选${times}倍 × 2元${factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseDefaultGroup3ListMoney(text) {
  const normalized = normalizeBetAliases(normalizeChineseClaimedTotals(text));
  const marker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(marker) || []).length !== 1) return null;
  const body = normalized.replace(marker, ' ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = body.match(/^(\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*)\s*各(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角)$/);
  if (!match) return null;
  const selections = match[1].match(/\d{4,10}/g);
  const stake = chineseAmount(match[2]) * (/毛|角/.test(match[3]) ? 0.1 : 1);
  return { selections, stake, factor: lotteryTargets(normalized).length };
}

function calculateDefaultGroup3ListMoney(text, claimed) {
  const parsed = parseDefaultGroup3ListMoney(text);
  if (!parsed) return null;
  const { selections, stake, factor } = parsed;
  return { amount: Number((selections.length * stake * factor).toFixed(2)), claimed, confident: true,
    reasons: [`复式号码列表未写玩法，按约定默认组三：${selections.length}组（${selections.join('、')}）× 每组${stake}元${factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseBareMultiGroupMoneyBet(text) {
  // 完整选码后的“组六20、组三10”是整项固定金额；只有明写“倍”才换算倍率。
  // 必须确认整段只含这组复式玩法，避免在混合原文中只算出部分投注。
  let remainder = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩|体彩|排列三|排三|三地|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .trim().replace(/^[\s:：,，。]+/, '');
  const selection = remainder.match(/^(\d{3,10}(?:[\s、，,。.\/-]+\d{3,10})*)/);
  if (!selection) return null;
  const sets = selection[1].match(/\d{3,10}/g) || [];
  remainder = remainder.slice(selection[0].length).replace(/^\s*[四五六七八九十]?码\s*/, '').trim();
  const combinedBareGroups = remainder.replace(/^[\s、，,.。;；:：-]+/, '')
    .match(/^(?:组三\s*组六|组六\s*组三)\s*(\d+)$/);
  if (combinedBareGroups) {
    const stake = Number(combinedBareGroups[1]);
    if (Number.isInteger(stake) && stake > 0) {
      return { selections: sets, rates: [{ label: '组三', stake }, { label: '组六', stake }], shared: true };
    }
  }
  let hasBareMoney = false;
  const rates = [];
  while (remainder) {
    remainder = remainder.replace(/^[\s、，,.。;；:：-]+/, '');
    if (!remainder) break;
    const part = remainder.match(/^(组三|组六)\s*(?:各|打|记|买)?\s*(\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?/);
    if (!part) return null;
    const value = Number(part[2]);
    if (!part[3] && part[2].replace(/\D/g, '').length >= 4) return null;
    if (!part[3] && (!Number.isInteger(value) || value <= 0)) return null;
    const stake = part[3] === '倍' ? value * 10 : value * (['毛', '角'].includes(part[3]) ? 0.1 : 1);
    hasBareMoney ||= !part[3];
    rates.push({ label: part[1], stake });
    remainder = remainder.slice(part[0].length);
  }
  return hasBareMoney && rates.length ? { selections: sets, rates } : null;
}

function calculateBareMultiGroupMoneyBet(text, claimed, lotteryFactor) {
  const parsed = parseBareMultiGroupMoneyBet(text);
  if (!parsed) return null;
  const { selections, rates, shared } = parsed;
  const amount = selections.length * rates.reduce((sum, rate) => sum + rate.stake, 0) * lotteryFactor;
  const details = rates.map(rate => `${rate.label}${rate.stake}元`).join(' + ');
  const basis = shared ? '未写单位的共同额度按两种玩法各计' : '未写单位的组选额度按金额，不按倍数';
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${selections.length}组完整复式选码（${selections.join('、')}）×（${details}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}；${basis}`] };
}

function calculateRecordedGroupFixedMoney(text, claimed) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trim()).filter(Boolean);
  if (!lines.length) return null;
  let currentFactor = 1;
  const parts = [];
  for (const sourceLine of lines) {
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/.test(sourceLine)) continue;
    const markers = sourceLine.match(/福体|福彩体彩|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
    if (markers.length) currentFactor = lotteryTargets(markers[markers.length - 1]).length;
    const line = sourceLine.replace(/福体|福彩体彩|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ').trim();
    if (!line) continue;
    const match = line.match(/^(\d{3,10})\s*(组三|组六)\s*(?:记|买)\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)$/);
    if (!match) return null;
    const stake = Number(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    parts.push({ number: match[1], play: match[2], stake, factor: currentFactor });
  }
  if (!parts.length) return null;
  const amount = Number(parts.reduce((sum, part) => sum + part.stake * part.factor, 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`组选按“记/买”固定金额：${parts.map(part => `${part.number}${part.play}记${money(part.stake)}元${part.factor === 2 ? ' × 福彩体彩两边' : ''}`).join('；')}`] };
}

function calculateListedSingleGroupBet(text, claimed, lotteryFactor) {
  if (/(?<!\d)\d{4,10}(?!\d)|拖|组三.*组六|组六.*组三/.test(text)) return null;
  const multiplierText = text.replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ').trim();
  const multiplier = multiplierText.match(/^(\d{3})\s*组三\s*(?:各(?:打)?|打)?\s*([一二两三四五六七八九十]|\d+)\s*倍$/);
  if (multiplier && new Set(multiplier[1]).size === 3) {
    const numbers = [multiplier[1]];
    const stake = numericValue(multiplier[2]) * 10;
    return { amount: numbers.length * stake * lotteryFactor, claimed, confident: true,
      reasons: [`${numbers.length}个组三选码 × ${multiplier[2]}倍 × 每倍10元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  // 三位单式组选可连续列出，例如“146，369组六各20，共40”。
  // 有明确单位时直接按每个号码金额；无单位整数必须由原文合计反证，
  // 否则保留人工补充，不能把“20”武断地当作金额或倍数。
  const match = text.match(/((?<!\d)\d{3}(?!\d)(?:[\s、，,。.\/\-]+\d{3}(?!\d))*)\s*(组六|组三)\s*各?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?/);
  if (!match) return null;
  const numbers = match[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!numbers.length) return null;
  const rate = chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
  const amount = Number((numbers.length * rate * lotteryFactor).toFixed(2));
  if (!match[4] && /^\s*(?:倍|码)/.test(text.slice(match.index + match[0].length))) return null;
  return { amount, claimed, confident: true,
    reasons: [`${numbers.length}个${match[2]}号码各${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateSingleDigitBet(text, claimed, lotteryFactor) {
  const sharedDan = text.match(/(?<!\d)([0-9](?:[\s、，,/]+[0-9])+)\s*(?:独胆|胆)\s*各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角|倍)/)
    || text.match(/(?:独胆|胆|独)\s*([0-9](?:[\s、，,/\-]+[0-9])+)\s*各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角|倍)/);
  if (sharedDan) {
    const count = sharedDan[1].match(/\d/g).length;
    const rate = chineseAmount(sharedDan[2]) * (sharedDan[3] === '倍' ? 10 : ['毛', '角'].includes(sharedDan[3]) ? 0.1 : 1);
    return { amount: Number((count * rate * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`${count}个独立独胆各${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const nakedDanAmount = text.match(/(?:独胆|毒[胆但]?|扣|胆)\s*([0-9])\s*[，,、:：。.]+\s*(\d{2,}(?:\.\d+)?)(?![\d.]|\s*倍)/);
  if (nakedDanAmount && !/(组|直|飞|定位|跨度|拖)/.test(text)) {
    return { amount: Number(nakedDanAmount[2]) * lotteryFactor, claimed, confident: true,
      reasons: [`独胆${nakedDanAmount[1]}按分隔符后的固定金额${nakedDanAmount[2]}元`] };
  }
  // 单独写“胆4 20元”与“独胆4 20元”同义；但“胆码/胆拖”仍归胆拖玩法。
  const bareDan = text.match(/胆(?!码|拖)\s*[。.]?\s*([0-9])(?=\s*[。.]?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块|倍))/);
  const digitBeforeDan = text.match(/(?<!\d)([0-9])\s*(?:的\s*)?胆\s*(?:福彩|[福褔]|体彩|[体體])?\s*[，,。.：:]?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)(?:\s*(毛|角|元|米|块))?(?!\s*倍)/);
  if (!/(?:独胆|毒[胆但]?|扣|独|各掉)/.test(text) && !bareDan && !digitBeforeDan) return null;
  if (digitBeforeDan) {
    const stake = chineseAmount(digitBeforeDan[2]) * (['毛', '角'].includes(digitBeforeDan[3]) ? 0.1 : 1);
    const amount = stake * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`独胆${digitBeforeDan[1]}按原文固定金额${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  let selected = bareDan?.[1] || text.match(/(?:独胆|毒[胆但]?|扣|独)\s*([0-9](?:[\/、，,.。\-]*[0-9](?!\s*倍))*)/)?.[1] || '';
  if (!selected) selected = text.match(/([0-9](?:[\/、，,.。\-]*[0-9](?!\s*倍))*)\s*独/)?.[1] || '';
  if (!selected && /各掉/.test(text)) selected = text.split(/福|体|各掉/)[0];
  const digits = selected.match(/\d/g) || [];
  if (!digits.length) return null;
  const nakedDanEach = text.match(/(?:独胆|胆).*各\s*(\d+(?:\.\d+)?)\s*(?=$|[，,])/);
  const eachRate = rateFromText(text) ?? (nakedDanEach ? Number(nakedDanEach[1]) : null);
  const timesStake = multiplierStake(text, 10);
  const stated = explicitMoney(text);
  let amount;
  if (eachRate != null) amount = digits.length * eachRate;
  else if (timesStake != null) amount = digits.length * timesStake;
  else if (stated != null && digits.length === 1) amount = stated;
  else return null;
  amount *= lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${digits.length}个独胆 × ${money(amount / digits.length / lotteryFactor)}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePlainDigitPositionBet(text, claimed, lotteryFactor) {
  const match = text.match(/定位\s*([0-9](?:\s*[-、，,]\s*[0-9])+)(?:\s*各)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)(毛|角|元|米|块)?/);
  if (!match) return null;
  // 没写单位的阿拉伯数字无法和倍数区分；中文金额（如“二十”）按确认的金额写法处理。
  if (!match[3] && /^\d/.test(match[2])) return null;
  const digits = match[1].match(/\d/g) || [];
  // “定位2-3”表示 2×3 的一个两码定位组合；顿号/逗号才表示多个独立数字。
  const isTwoCodeCombination = /-/.test(match[1]) && !/[、，,]/.test(match[1]);
  const itemCount = isTwoCodeCombination ? 1 : digits.length;
  const rate = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
  const amount = itemCount * rate * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [isTwoCodeCombination
      ? `两码定位${digits.join('×')}按${rate}元`
      : `定位${digits.join('、')}各${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateUnpositionedBet(text, claimed, lotteryFactor) {
  if (!/不定位/.test(text)) return null;
  const selection = text.match(/(?<!\d)(\d{1,2})\s*不定位/)?.[1]
    || text.match(/不定位\s*(\d{1,2})(?=\s*(?:各|打|[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?\s*(?:倍|毛|角|元|米|块)))/)?.[1]
    || text.match(/(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)\s*(\d{1,2})\s*不定位/)?.[1]
    || text.match(/(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)\s*不定位\s*(\d{1,2})/)?.[1];
  if (!selection) return null;
  const stake = explicitMoney(text) ?? multiplierStake(text, 10);
  if (stake == null) return null;
  const amount = stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${selection.length === 1 ? `一位不定位${selection}按独胆` : `两位不定位${selection}按双飞`}计算${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePositionWithInheritedUnpositioned(text, claimed, lotteryFactor) {
  if (!/不定位/.test(text)) return null;
  const position = text.match(/(百位?|十位?|个位?)\s*[:：]?\s*(\d{1,2})\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/);
  const unpositioned = text.match(/不定位\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/);
  if (!position || !unpositioned) return null;
  const selection = position[2];
  const positionStake = chineseAmount(position[3]) * (position[4] === '倍' ? 10 : ['毛', '角'].includes(position[4]) ? 0.1 : 1);
  const unpositionedStake = chineseAmount(unpositioned[1]) * (unpositioned[2] === '倍' ? 10 : ['毛', '角'].includes(unpositioned[2]) ? 0.1 : 1);
  const positionAmount = new Set(selection).size * positionStake;
  const amount = (positionAmount + unpositionedStake) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${position[1]}${selection}共${new Set(selection).size}项 × ${positionStake}元；${selection.length === 1 ? '一位不定位按独胆' : '两位不定位按双飞'}${unpositionedStake}元${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
}

function normalizePositionSelectionLists(text) {
  return text.replace(/((?:百|十|个)位?\s*[:：]?\s*)([0-9](?:[ \t]*(?:[,，、.。]|[ \t]+)[ \t]*[0-9](?!\d|\s*(?:元|米|块|毛|角|倍)))+)/g,
    (match, label, digits) => `${label}${digits.replace(/\D/g, '')}`);
}

function calculateItemizedPositionMoney(text, claimed, lotteryFactor) {
  const source = text.replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
  const pattern = /(百位?|十位?|个位?)\s*[:：]?\s*(\d+)\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  const matches = [...source.matchAll(pattern)];
  if (!matches.length) return null;
  const remainder = source.replace(pattern, ' ')
    .replace(/福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地]/gi, ' ')
    .replace(/一码\s*(?:定位|定)/g, ' ')
    .replace(/[\s、，,。;；:：\-]+/g, '');
  if (remainder) return null;
  const details = matches.map(match => {
    const rate = chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    const count = new Set(match[2]).size;
    return { label: match[1], values: match[2], count, rate, amount: count * rate };
  });
  const amount = details.reduce((sum, item) => sum + item.amount, 0) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`定位字段分别计价：${details.map(item => `${item.label}${item.values} ${item.count}项×${item.rate}元`).join('；')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
}

function calculateDirectGroupWithItemizedPositions(text, claimed, lotteryFactor) {
  if (!/一码\s*(?:定位|定)/.test(text) || !/(?:一直一组|一单一组|直组|单组)/.test(text)) return null;
  const directGroup = text.match(/((?<!\d)\d{3}(?!\d)(?:[\s、,，.。\/\-]+\d{3}(?!\d))*)\s*(一直一组|一单一组|直组|单组)(?:\s*各?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))?/);
  if (!directGroup) return null;
  const positionPattern = /(百位?|十位?|个位?)\s*[:：]?\s*(\d+)\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  const positions = [...text.matchAll(positionPattern)];
  if (!positions.length) return null;
  const remainder = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(directGroup[0], ' ')
    .replace(positionPattern, ' ')
    .replace(/福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地]/gi, ' ')
    .replace(/一码\s*(?:定位|定)/g, ' ')
    .replace(/[\s、，,。;；:：\-]+/g, '');
  if (remainder) return null;
  const numbers = directGroup[1].match(/\d{3}/g) || [];
  const directGroupAmount = numbers.length * (playStake(directGroup[0], 'direct') + playStake(directGroup[0], 'group'));
  const positionAmount = positions.reduce((sum, match) => {
    const count = new Set(match[2]).size;
    const rate = chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    return sum + count * rate;
  }, 0);
  const amount = (directGroupAmount + positionAmount) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}个号码按直组计算${directGroupAmount}元；${positions.length}个定位字段分别计价${positionAmount}元${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
}

function parseLeadingDigitSharedPositions(text) {
  const body = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]/gi, ' ')
    .trim();
  const match = body.match(/^(\d+)\s*((?:(?:百位?|十位?|个位?)\s*){2,3})(?:一码\s*)?(?:定位|定)?\s*(?:各(?:打|记|买)?|每注|打|记|买)?\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)$/);
  if (!match) return null;
  const positions = match[2].match(/百位?|十位?|个位?/g) || [];
  const uniquePositions = new Set(positions.map(position => position[0]));
  if (uniquePositions.size !== positions.length) return null;
  const digits = new Set(match[1]);
  const value = chineseAmount(match[3]);
  return {positions,digits,value,unit:match[4]};
}

function calculateLeadingDigitSharedPositions(text, claimed, lotteryFactor) {
  const parsed=parseLeadingDigitSharedPositions(text);
  if(!parsed)return null;
  const {positions,digits,value,unit}=parsed;
  if (digits.size === 1 && unit === '倍') {
    const amount = positions.length * value * 10 * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`数字${[...digits].join('')}分别投注${positions.join('、')}：${positions.length}项 × ${value}倍 × 每项10元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const combinations = digits.size ** positions.length;
  const perCombination = unit === '倍' ? value * 2 : value * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const amount = combinations * perCombination * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`数字集合${[...digits].join('、')}用于${positions.join('、')}：${digits.size}^${positions.length}=${combinations}注 × 每注${perCombination}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseThreePositionTrailingMoney(text) {
  const normalized = normalizeChineseClaimedTotals(text);
  const marker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(marker) || []).length !== 1) return null;
  const source = normalized.replace(marker, ' ').replace(/[\s、，,。;；!！]+$/, '')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const positionPattern = /(百|十|个)位?\s*[:：]?\s*(\d{1,10})(?!\d)/g;
  const positions = [...source.matchAll(positionPattern)];
  if (positions.length !== 3 || new Set(positions.map(position => position[1])).size !== 3) return null;
  // 先取完整百十个号码，再读取共用单价；单价可在号码前、中间或末尾。
  const rateSource = source.replace(positionPattern, ' ')
    .replace(/直选|直|每注|各打|各记|各买|各|打|记|买/g, ' ')
    .replace(/[\s、，,。;；:：!！]+/g, ' ').trim();
  const price = rateSource.match(/^([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)钱?(?:\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?$/)
    || rateSource.match(/^(\d+\.\d+)$/);
  if (!price) return null;
  if (positions.filter(position => position[2].length === 1).length >= 2 && !/直选|直/.test(source)) return null;
  const indexes = { 百: 0, 十: 1, 个: 2 };
  return { positions: positions.map(position => ({ index: indexes[position[1]], digits: position[2] })),
    stake: chineseAmount(price[1]) * (price[2] === '倍' ? 2 : /毛|角/.test(price[2] || '') ? 0.1 : 1), factor: lotteryTargets(normalized).length,
    subtotal: price[3] == null ? '' : Number(price[3]) };
}

function calculateThreePositionTrailingMoney(text, claimed) {
  const parsed = parseThreePositionTrailingMoney(text);
  if (!parsed) return null;
  const counts = parsed.positions.map(position => position.digits.length);
  const count = counts.reduce((total, size) => total * size, 1);
  return { amount: Number((count * parsed.stake * parsed.factor).toFixed(2)), claimed: claimed === '' ? parsed.subtotal : claimed, confident: true,
    reasons: [`百十个完整定位共${counts.join(' × ')}=${count}注，按直选每注${parsed.stake}元${parsed.factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePositionBet(text, claimed, lotteryFactor) {
  if (!/(?:定位|百位?|十位?|个位?|个)/.test(text)) return null;
  const positionNames = { 百: '百位', 百位: '百位', 十: '十位', 十位: '十位', 个: '个位', 个位: '个位' };
  const positions = [...text.matchAll(/(百位?|十位?|个位?)\s*[:：]?\s*(全部|\d+)/g)]
    .map(match => ({ name: positionNames[match[1]], values: match[2] }));
  if (!positions.length) return null;
  const directMoney = text.match(/(?:直选|直)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  const eachRate = rateFromText(text) ?? (directMoney
    ? chineseAmount(directMoney[1]) * (['毛', '角'].includes(directMoney[2]) ? 0.1 : 1) : null);
  const multiplierRate = multiplierStake(text, 10);
  const stated = explicitMoney(text);
  const allThree = ['百位', '十位', '个位'].every(label => positions.some(position => position.name === label));
  const isTwoPositionCombination = /(?:两定|二定|[两二]码\s*(?:定位|定))/.test(text)
    && positions.length === 2 && new Set(positions.map(position => position.name)).size === 2;
  if (isTwoPositionCombination && (eachRate != null || multiplierRate != null || stated != null)) {
    const combinations = positions.reduce((total, position) =>
      total * (position.values === '全部' ? 10 : new Set(position.values).size), 1);
    const perCombination = eachRate ?? multiplierRate ?? stated;
    const amount = combinations * perCombination * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`两码定位${positions.map(position => `${position.name}${position.values}`).join('、')}：${combinations}注 × 每注${perCombination}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }

  // 原文可连续写多组“百、十、个”定位；每三项是一组独立复式，
  // 不能把全部位置连乘成一组。
  const groupedPositions = positions.length > 3 && positions.length % 3 === 0
    && positions.every((position, index) => position.name === ['百位', '十位', '个位'][index % 3]);
  if (groupedPositions) {
    const combinations = Array.from({ length: positions.length / 3 }, (_, groupIndex) =>
      positions.slice(groupIndex * 3, groupIndex * 3 + 3)
        .reduce((total, position) => total * (position.values === '全部' ? 10 : position.values.length), 1));
    const totalCombinations = combinations.reduce((total, count) => total + count, 0);
    if (eachRate != null) {
      const amount = totalCombinations * eachRate * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`${combinations.length}组定位（${combinations.join(' + ')}注）= ${totalCombinations}注 × 每注${eachRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }

  if (allThree) {
    const combinations = positions.reduce((total, position) => total * (position.values === '全部' ? 10 : position.values.length), 1);
    if (eachRate != null && !/(?:直选|直|复式|复试)/.test(text) && positions.length === 3
      && positions.filter(position => position.values.length === 1).length >= 2 && positions.every(position => position.values !== '全部')) {
      const itemCount = positions.reduce((sum, position) => sum + new Set(position.values).size, 0);
      return { amount: Number((itemCount * eachRate * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`一码定位分别投注：${positions.map(position => `${position.name}${position.values}`).join('、')}，共${itemCount}项 × 每项${eachRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}；未写直选，不按三位组合连乘`] };
    }
    if (eachRate != null) {
      const amount = combinations * eachRate * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`三位定位${combinations}注 × 直选每注${eachRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
    const playCount = /直.*组|组.*直/.test(text) ? 2 : 1;
    const times = multiplierStake(text, 1) || 1;
    const amount = combinations * playCount * 2 * times * lotteryFactor;
    return { amount, claimed, confident: true,
      reasons: [`三位定位${combinations}注 × ${playCount}种玩法 × 每注2元 × ${times}倍${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  if (eachRate != null || multiplierRate != null || stated != null) {
    // 一个定位字段可以列出多个独立数字，例如“百位14各20元”表示百位1、4各投20；
    // 只有三位定位复式分支才使用笛卡尔积，这里按字段内实际数字项计数。
    const itemCount = positions.reduce((sum, position) =>
      sum + (position.values === '全部' ? 10 : new Set(position.values).size), 0);
    const perItemRate = eachRate ?? multiplierRate;
    const amount = (perItemRate != null ? itemCount * perItemRate : stated) * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [perItemRate != null
        ? `定位${itemCount}项（${positions.map(position => `${position.name}${position.values}`).join('、')}） × 每项${perItemRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`
        : `${positions.length >= 2 ? '定位' : '一码定位'}按明确总金额计算${lotteryFactor === 2 ? '，福彩体彩两边' : ''}`] };
  }
  return null;
}

function calculateMixedPositionAndDirectBet(text, claimed, lotteryFactor) {
  // 一码/两码定位与直选混写时必须逐段消费原文；不能让一码定位先返回部分金额。
  if (!/(?:一码|[两二]码)\s*(?:定位|定)/.test(text)) return null;
  // 更复杂的复合单由已有分段解析器处理，避免提前拦截双飞、胆拖和组选等玩法。
  if (/(?:双?飞|独胆|胆|胆拖|组三|组六|组选|复试|复式|转圈|粘边|沾边|对子|跨度|和值)/.test(text)) return null;
  let remainder = text.replace(/[＊*×]/g, 'X');
  let amount = 0;
  const details = [];
  const consume = (pattern, calculate) => {
    remainder = remainder.replace(pattern, (...args) => {
      const part = calculate(args);
      if (part) {
        amount += part.amount;
        details.push(part.reason);
        return ' ';
      }
      return args[0];
    });
  };
  const positionFields = '(?:[百十个](?:位)?\\s*[:：]?\\s*\\d+\\s*[、，,。;；\\s]*)+';
  const oneCodePatterns = [
    new RegExp(`(${positionFields})\\s*一码\\s*(?:定位|定)\\s*(?:各|每个)?\\s*([一二两三四五六七八九十]|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)`, 'g'),
    new RegExp(`一码\\s*(?:定位|定)\\s*(${positionFields})\\s*(?:各|每个)?\\s*([一二两三四五六七八九十]|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)`, 'g')
  ];
  for (const pattern of oneCodePatterns) consume(pattern, ([, fields, value, unit]) => {
    const selections = [...fields.matchAll(/([百十个])(?:位)?\s*[:：]?\s*(\d+)/g)];
    if (!selections.length) return null;
    const count = selections.reduce((sum, selection) => sum + new Set(selection[2]).size, 0);
    const perItem = unit === '倍' ? numericValue(value) * 10 : chineseAmount(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
    return { amount: count * perItem, reason: `一码定位${count}项 × ${perItem}元 = ${count * perItem}元` };
  });
  consume(/(?<![0-9Xx])([0-9Xx]{3})(?![0-9Xx])\s*[两二]码\s*(?:定位|定)\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g,
    ([, code, value, unit]) => {
      if ([...code].filter(char => /\d/.test(char)).length !== 2) return null;
      const stake = unit === '倍' ? numericValue(value) * 10 : chineseAmount(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
      return { amount: stake, reason: `两码定位${code.toUpperCase()} ${stake}元` };
    });
  consume(/(?<!\d)(\d{3})(?!\d)\s*([一二两三四五六七八九十]|\d+)\s*(?:直|单)(?!组)/g,
    ([, code, times]) => {
      const multiple = numericValue(times);
      return { amount: 2 * multiple, reason: `${code}直选${multiple}倍 = ${2 * multiple}元` };
    });
  consume(/((?<!\d)\d{3}(?!\d)(?:[\s、，,。.-]+\d{3}(?!\d))*)\s*各\s*一\s*(?:直|单)(?!组)/g,
    ([, codes]) => {
      const count = (codes.match(/(?<!\d)\d{3}(?!\d)/g) || []).length;
      return { amount: count * 2, reason: `${count}注各一直 = ${count * 2}元` };
    });
  if (!details.length) return null;
  const unparsed = remainder
    .replace(/(?:合计|共计|总计|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩|体彩|排列三|排三|福|体|排/g, ' ')
    .replace(/[\s。．、，,;；:：.!！?？()（）-]/g, '');
  if (unparsed) return { amount: '', claimed, confident: false,
    reasons: [`已识别${details.join('；')}，但仍有未计算内容：“${unparsed}”。`],
    needs: [`请确认未识别内容“${unparsed}”的玩法和投注额度，不能只记录已识别部分。`] };
  return { amount: Number((amount * lotteryFactor).toFixed(2)), claimed, confident: true,
    reasons: [`混合投注逐段计算：${details.join('；')}${lotteryFactor === 2 ? '；福彩体彩两边各算一次' : ''}`] };
}

function extractPairSelections(text) {
  const [beforePair, ...afterPairParts] = String(text).split(/对子/);
  const pairPrefix = beforePair.match(/((?<!\d)\d{1,2}(?:[\s、，,.。/+-]+\d{1,2})*)\s*$/)?.[1];
  const pairSuffix = afterPairParts.join(' ').replace(/(?:各(?:打)?|打|记|买)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/g, ' ')
    .replace(/(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?/g, ' ');
  return (pairPrefix || pairSuffix).match(/(?<!\d)\d{1,2}(?!\d)/g) || [];
}

function calculatePairOrSpanBet(text, claimed, lotteryFactor) {
  const pair = /对子/.test(text);
  const span = /跨度|\d\s*跨/.test(text);
  if (!pair && !span) return null;
  let count = 1;
  if (pair) {
    count = extractPairSelections(text).length || 1;
  }
  if (span) {
    const sharedSpanList = text.match(/(?:跨度|跨)\s*([0-9](?:[\s.。、，,+＋/\-]+[0-9])+)\s*(?=各|每)/);
    const repeatedSpanValues = [
      ...text.matchAll(/(?:跨度|跨)\s*(\d)/g),
      ...text.matchAll(/(?<!\d)(\d)\s*跨(?!度)/g)
    ];
    if (sharedSpanList && repeatedSpanValues.length === 1) count = sharedSpanList[1].match(/[0-9]/g).length;
    else if (repeatedSpanValues.length > 1) count = repeatedSpanValues.length;
    else {
      const beforeSpan = text.split(/跨度|跨/)[0];
      count = (beforeSpan.match(/(?<!\d)\d(?!\d)/g) || []).length || repeatedSpanValues.length || 1;
    }
  }
  const eachRate = rateFromText(text);
  let stake = eachRate != null ? eachRate : multiplierStake(text, 10) ?? explicitMoney(text);
  if (stake == null && pair) {
    const naked = text.match(/对子\D{0,6}(\d+(?:\.\d+)?)/);
    if (naked) stake = Number(naked[1]);
  }
  if (stake == null) return null;
  const amount = count * stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${count}项${pair ? '对子' : '跨度'} × 每项${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateImplicitTwoDigitFlyBet(text, claimed, lotteryFactor) {
  // A bare two-digit selection is 双飞 unless position/another special play is explicit.
  if (/(?:定位|二定|两码定位|跨度|独胆|拖|组六|组三|和值|转圈|转子|复式|复试)/.test(text)) return null;
  const body = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/(?:福彩|[福褔]|体彩|[体體]|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地])/gi, ' ')
    .replace(/(?:各(?:打)?|每(?:个|注)?|打)?\s*(?:[一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/g, ' ')
    .replace(/[各每个打:：]/g, ' ').trim();
  const pairs = body.match(/(?<!\d)\d{2}(?!\d)/g) || [];
  const residue = body.replace(/(?<!\d)\d{2}(?!\d)/g, ' ').replace(/[\s,，、.。/\-]+/g, '');
  if (!pairs.length || residue) return null;
  const explicitEach = /(?:各|每个|每注|打)/.test(text);
  if (pairs.length > 1 && !explicitEach) return null;
  const amount = explicitMoney(text);
  const rate = rateFromText(text);
  const times = multiplierStake(text, 10);
  const each = amount ?? rate ?? times ?? 10;
  const total = Number((each * (amount != null && !explicitEach ? 1 : pairs.length) * lotteryFactor).toFixed(2));
  return { amount: total, claimed, confident: true,
    reasons: [`未定位两位码${pairs.join('、')}按双飞${pairs.length}项计算：${each}元${amount != null && !explicitEach ? '（单项金额）' : `× ${pairs.length}项`}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseFlexiblePositionMoney(text) {
  const original = normalizeChineseClaimedTotals(String(text));
  const marker = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  if ((original.match(marker) || []).length > 1) return null;
  let body = original.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').replace(marker, ' ');
  const labels = [...body.matchAll(/(?:一码|[两二]码)\s*定位/g)];
  if (labels.length !== 1) return null;
  const two = /[两二]码/.test(labels[0][0]);
  body = body.slice(0, labels[0].index) + ' ' + body.slice(labels[0].index + labels[0][0].length);
  const rates = [...body.matchAll(/(?<![\d.])([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g)];
  if (rates.length !== 1) return null;
  const rate = rates[0];
  body = (body.slice(0, rate.index) + ' ' + body.slice(rate.index + rate[0].length)).replace(/各(?:打)?|打|记|买/g, ' ');
  const positionPattern = /(百位?|十位?|个位?)\s*[:：]?\s*(\d+)/g;
  const positions = [...body.matchAll(positionPattern)].map(match => ({ position: match[1][0], digits: match[2] }));
  if (!positions.length || new Set(positions.map(item => item.position)).size !== positions.length || (two && positions.length !== 2)) return null;
  if (/[^\s、，,.。;；:：/]/.test(body.replace(positionPattern, ''))) return null;
  const count = two ? positions.reduce((total, item) => total * item.digits.length, 1) : positions.reduce((total, item) => total + item.digits.length, 0);
  const stake = chineseAmount(rate[1]) * (rate[2] === '倍' ? 10 : /毛|角/.test(rate[2]) ? 0.1 : 1);
  return { two, positions, count, stake, factor: lotteryTargets(original).length, claimed: extractClaimedAmount(original) };
}

function parseBareGroup3Money(text) {
  const original = normalizeChineseClaimedTotals(String(text));
  const marker = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  if ((original.match(marker) || []).length > 1) return null;
  const body = original.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').replace(marker, ' ').trim();
  const match = body.match(/^(\d{2,3})\s*组三\s*(?:打|记|买)?\s*(\d+(?:\.\d+)?)$/);
  if (!match || Number(match[2]) < 10 || new Set(match[1]).size < 2) return null;
  return { play: '组三', selection: match[1], stake: Number(match[2]), factor: lotteryTargets(original).length, claimed: extractClaimedAmount(original) };
}

function parseFlexibleSpecialMoney(text) {
  const bareGroup3 = parseBareGroup3Money(text);
  if (bareGroup3) return bareGroup3;
  const original = normalizeChineseClaimedTotals(String(text));
  const marker = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  if ((original.match(marker) || []).length > 1) return null;
  let body = original.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').replace(marker, ' ');
  const playsFound = [...body.matchAll(/独胆|双飞|和值|跨度|组六|组三|对子/g)];
  if (playsFound.length !== 1) return null;
  const play = playsFound[0][0];
  body = body.slice(0, playsFound[0].index) + ' ' + body.slice(playsFound[0].index + play.length);
  const rates = [...body.matchAll(/(?<![\d.])([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g)];
  if (rates.length !== 1) return null;
  const rate = rates[0];
  body = (body.slice(0, rate.index) + ' ' + body.slice(rate.index + rate[0].length)).replace(/各(?:打)?|打|记|买/g, ' ').trim();
  if (!/^\d+$/.test(body)) return null;
  const valid = play === '独胆' ? /^\d$/.test(body) : play === '双飞' ? /^\d{2}$/.test(body) && body[0] !== body[1]
    : play === '和值' ? /^\d{1,2}$/.test(body) && Number(body) <= 27
    : play === '跨度' ? /^\d$/.test(body)
    : play === '对子' ? /^\d$/.test(body) || (/^\d{2}$/.test(body) && body[0] === body[1])
    : play === '组三' ? (/^\d{2}$/.test(body) && new Set(body).size === 2) || (/^\d{3}$/.test(body) && new Set(body).size >= 2) || (/^\d{4,9}$/.test(body) && new Set(body).size === body.length)
    : /^\d{4,9}$/.test(body) && new Set(body).size === body.length;
  if (!valid) return null;
  const repeatedSingle = play === '组三' && body.length === 3 && new Set(body).size === 2;
  const stake = chineseAmount(rate[1]) * (rate[2] === '倍' ? (repeatedSingle ? 2 : 10) : /毛|角/.test(rate[2]) ? 0.1 : 1);
  return { play, selection: body, stake, factor: lotteryTargets(original).length, claimed: extractClaimedAmount(original) };
}

function parseFlexibleSpecialScopes(text) {
  const original = normalizeChineseClaimedTotals(String(text));
  const body = original.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '');
  const marker = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  const markers = [...body.matchAll(marker)];
  if (markers.length < 2 || body.slice(0, markers[0].index).trim()) return null;
  const parts = [];
  for (let i = 0; i < markers.length; i++) {
    const selection = body.slice(markers[i].index + markers[i][0].length, markers[i + 1]?.index ?? body.length).replace(/^[\s、，,.。;；:：/]+|[\s、，,.。;；:：/]+$/g, '');
    const partText = `${markers[i][0]} ${selection}`;
    const position = parseFlexiblePositionMoney(partText);
    const special = position ? null : parseFlexibleSpecialMoney(partText);
    const basic = position || special ? null : parseFlexibleDirectGroupMoney(partText);
    const parsed = position || special || basic;
    if (!parsed) return null;
    const amount = position ? position.count * position.stake * position.factor : special ? special.stake * special.factor : basic.numbers.length * (basic.direct + basic.group) * basic.factor;
    parts.push({ original: partText, amount: Number(amount.toFixed(2)), parsed });
  }
  return { parts, claimed: extractClaimedAmount(original) };
}

function parseSameLotteryFlexibleParts(text) {
  const original = normalizeChineseClaimedTotals(String(text));
  const markerPattern = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  const markers = original.match(markerPattern) || [];
  if (markers.length > 1) return null;
  const marker = markers[0] || (lotteryTargets(original)[0] === '体彩' ? '体' : '福');
  const body = original.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').replace(markerPattern, ' ').trim();
  if (body.length > 500 || /[Xx*×]|拖|托|复式|复试|转圈|转子|粘边|沾边/.test(body)) return null;
  if (!/(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)[ \t]*(?:倍|毛|角|元|米|块)[ \t]*(?:独胆|双飞|和值|跨度|组六|组三|对子|直选|组选|直|单|组)/.test(body)) return null;
  if (/(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)/.test(body)) return null;
  if ((body.match(/独胆|双飞|和值|跨度|组六|组三|对子|一码定位|[两二]码定位|直选|组选|直|单|组(?![三六])/g) || []).length < 2) return null;
  const boundaries = [0];
  for (const match of body.matchAll(/[\s、，,;；]+/g)) boundaries.push(match.index + match[0].length);
  for (const match of body.matchAll(/独胆|双飞|和值|跨度|组六|组三|对子|一码定位|[两二]码定位/g)) boundaries.push(match.index, match.index + match[0].length);
  boundaries.push(body.length);
  const stops = [...new Set(boundaries)].sort((a,b) => a-b), memo = new Map();
  if (stops.length > 70) return null;
  function split(start) {
    if (start >= body.length) return [[]];
    if (memo.has(start)) return memo.get(start);
    const results = [], seen = new Set();
    for (const end of stops) {
      if (end <= start) continue;
      const fragment = body.slice(start,end).replace(/^[\s、，,;；]+|[\s、，,;；]+$/g, '');
      if (!fragment) continue;
      const partText = `${marker} ${fragment}`;
      const position = parseFlexiblePositionMoney(partText), special = position ? null : parseFlexibleSpecialMoney(partText), basic = position || special ? null : parseFlexibleDirectGroupMoney(partText);
      const parsed = position || special || basic;
      if (!parsed) continue;
      const amount = position ? position.count * position.stake * position.factor : special ? special.stake * special.factor : basic.numbers.length * (basic.direct + basic.group) * basic.factor;
      for (const tail of split(end)) {
        const solution = [{ original: partText, amount: Number(amount.toFixed(2)) }, ...tail], key = JSON.stringify(solution);
        if (seen.has(key)) continue;
        seen.add(key); results.push(solution);
        if (results.length > 1) break;
      }
      if (results.length > 1) break;
    }
    memo.set(start, results); return results;
  }
  const solutions = split(0).filter(parts => parts.length > 1);
  if (!solutions.length) {
    for (const end of stops) {
      if (end <= 0 || end >= body.length) continue;
      const fragment = body.slice(0, end).replace(/^[\s、，,;；]+|[\s、，,;；]+$/g, ''), rest = body.slice(end);
      if (!/双飞/.test(rest)) continue;
      if (/(?<!\d)\d{2}\s*双飞\s*\d+(?:\.\d+)?\s*(?:🈴|合计|总计|共计|一共|共|$)/.test(rest)) continue;
      const restSelection = rest.replace(/(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/g, ' ');
      if (!/\d/.test(restSelection)) continue;
      const partText = `${marker} ${fragment}`;
      if (parseFlexiblePositionMoney(partText) || parseFlexibleSpecialMoney(partText) || parseFlexibleDirectGroupMoney(partText)) return { ambiguous: true, claimed: extractClaimedAmount(original) };
    }
    return null;
  }
  if (solutions.length > 1) return { ambiguous: true, claimed: extractClaimedAmount(original) };
  return { parts: solutions[0], claimed: extractClaimedAmount(original) };
}

function parseFlexibleDirectGroupMoney(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const marker = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排]/gi;
  if ((normalized.match(marker) || []).length > 1) return null;
  const source = normalized.replace(marker, ' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  let plus=null, plusSelection='';
  if (/[+＋]/.test(source)) for (let index=1;index<source.length;index++) {
    const selection=source.slice(0,index).trim().replace(/^[\s、，,.。;；:：/\-]+|[\s、，,.。;；:：/\-]+$/g,'');
    if (!/^\d{3}(?:[\s、，,.。/\-]+\d{3})*$/.test(selection)) continue;
    const candidate=source.slice(index).trim().match(/^([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?\s*[+＋]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?\s*$/);
    if (candidate) {plus=candidate;plusSelection=selection;}
  }
  if (plus) {
    const firstUnit=plus[2]||plus[4]||'倍', secondUnit=plus[4]||plus[2]||'倍';
    const cash=(value,unit)=>chineseAmount(value)*(unit==='倍'?2:/毛|角/.test(unit)?0.1:1);
    return {numbers:plusSelection.match(/\d{3}/g),direct:cash(plus[1],firstUnit),group:cash(plus[3],secondUnit),factor:lotteryTargets(normalized).length,claimed:extractClaimedAmount(normalized)};
  }
  const value = '(?:[零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)';
  const unit = '(?:倍|毛|角|元|米|块)';
  const play = '(?:直选|组选|直|单|组(?![三六]))';
  const price = `${value}\\s*${unit}`;
  const term = `(?:${play}\\s*(?:各(?:打)?|打|记|买)?\\s*${price}|${price}\\s*${play})`;
  const separators = '[\\s、，,.。;；:：/\\-]*';
  const numbers = '\\d{3}(?!\\d)(?:[\\s、，,.。/+＋-]+\\d{3}(?!\\d))*';
  const sharedWithTotal = source.match(new RegExp(`(${value})\\s*(${unit})\\s*(?:直组|单组|组直|组单)\\s*(${value})\\s*(元|米|块)$`));
  const sharedSelection = sharedWithTotal ? source.slice(0, sharedWithTotal.index).trim().replace(/[、，,.。;；:：/\s]+$/, '') : '';
  if (sharedWithTotal && /^\d{3}(?:[\s、，,.。/+＋-]+\d{3})*$/.test(sharedSelection)) {
    const stake = chineseAmount(sharedWithTotal[1]) * (sharedWithTotal[2] === '倍' ? 2 : /毛|角/.test(sharedWithTotal[2]) ? 0.1 : 1);
    return { numbers: sharedSelection.match(/\d{3}/g), direct: stake, group: stake, factor: lotteryTargets(normalized).length,
      claimed: chineseAmount(sharedWithTotal[3]) };
  }
  const forward = new RegExp(`^(${numbers})${separators}(${term}${separators}${term})$`);
  const reverse = new RegExp(`^(${term}${separators}${term})${separators}(${numbers})$`);
  let match = source.match(forward), selection, rates;
  if (match) { selection = match[1]; rates = match[2]; }
  else { match = source.match(reverse); if (!match) return null; rates = match[1]; selection = match[2]; }
  const ratePattern = new RegExp(`(${play})\\s*(?:各(?:打)?|打|记|买)?\\s*(${value})\\s*(${unit})|(${value})\\s*(${unit})\\s*(${play})`, 'g');
  const terms = [...rates.matchAll(ratePattern)].map(item => item[1]
    ? { play: item[1], amount: chineseAmount(item[2]), unit: item[3] }
    : { play: item[6], amount: chineseAmount(item[4]), unit: item[5] });
  if (terms.length !== 2 || new Set(terms.map(item => /组/.test(item.play))).size !== 2) return null;
  const cash = item => item.amount * (item.unit === '倍' ? 2 : /毛|角/.test(item.unit) ? 0.1 : 1);
  return { numbers: selection.match(/\d{3}/g), direct: cash(terms.find(item => !/组/.test(item.play))), group: cash(terms.find(item => /组/.test(item.play))), factor: lotteryTargets(normalized).length, claimed: extractClaimedAmount(normalized) };
}

function parseSharedDirectGroupRates(text) {
  const flexible = parseFlexibleDirectGroupMoney(text);
  if (flexible) return flexible;
  const normalized = normalizeChineseClaimedTotals(normalizeBetAliases(String(text)
    .replace(/((?:直组|单组|组直|组单)\s*(?:各打|各|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块))\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=[ \t]*(?:$|\r?\n))/g, '$1 合计$2$3')
    .replace(/组([36])(?=\s*(?:毛|角|元|米|块))/g, '组选$1')))
    // A cross between complete three-digit selections separates picks, not stakes.
    .replace(/(?<!\d)(\d{3})\s*×\s*(?=\d{3}(?!\d))/g, '$1 ');
  const markers = normalized.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (markers.length > 1) return null;
  const value = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)';
  const pair = '(?:(?:直选|直|单)\\s*(?:[、，,和与及+＋]\\s*)?(?:组选|组)(?![三六])|(?:组选|组)(?![三六])\\s*(?:[、，,和与及+＋]\\s*)?(?:直选|直|单))';
  const source = normalized
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, ' ')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .replace(/(?<![\d.])([零〇一二两三四五六七八九十百]+|\d{1,2})\s*(?:个\s*)?(直选|组选|直|单|组)\s*(?:[、，,+＋]\s*)?([零〇一二两三四五六七八九十百]+|\d{1,2})\s*(?:个\s*)?(直选|组选|直|单|组)(?!\s*(?:倍|毛|角|元|米|块))/g,
      (match, firstCount, firstPlay, secondCount, secondPlay) => /组/.test(firstPlay) !== /组/.test(secondPlay)
        ? `${firstPlay}${firstCount}倍 ${secondPlay}${secondCount}倍` : match)
    .replace(/一直一组|一单一组|一组一直|一组一单/g, '直1倍 组选1倍')
    .replace(new RegExp(`${pair}\\s*(?:各打|各记|各买|各|打|记|买)?\\s*${value}`, 'g'), '直$1$2 组选$1$2');
  const patterns = [
    /(直选|组选|直|单|组(?![三六]))\s*(?:各打|各记|各买|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g,
    /(?<![\d.])([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)\s*(直选|组选|直|单|组(?![三六]))/g
  ];
  for (const [orientation, pattern] of patterns.entries()) {
    const matches = [...source.matchAll(pattern)];
    const rates = matches.map(match => orientation === 0
      ? { label: match[1], value: match[2], unit: match[3] }
      : { label: match[3], value: match[1], unit: match[2] });
    if (rates.length !== 2 || new Set(rates.map(rate => /组/.test(rate.label))).size !== 2) continue;
    const numberSource = source.replace(pattern, match => ' '.repeat(match.length));
    const numbers = [...numberSource.matchAll(/(?<!\d)\d{3}(?!\d)/g)];
    if (!numbers.length || /[^\s、，,.。;；!！:：/\-]/.test(numberSource.replace(/(?<!\d)\d{3}(?!\d)/g, ''))) continue;
    if (!(numbers.at(-1).index + 3 <= matches[0].index || numbers[0].index >= matches.at(-1).index + matches.at(-1)[0].length)) continue;
    const stake = rate => chineseAmount(rate.value) * (rate.unit === '倍' ? 2 : /毛|角/.test(rate.unit) ? 0.1 : 1);
    return { numbers: numbers.map(number => number[0]), direct: stake(rates.find(rate => !/组/.test(rate.label))), group: stake(rates.find(rate => /组/.test(rate.label))), factor: lotteryTargets(normalized).length, claimed: extractClaimedAmount(normalized) };
  }
  return null;
}

function calculateSharedDirectGroupRates(text, claimed) {
  const parsed = parseSharedDirectGroupRates(text);
  if (!parsed) return null;
  return { amount: Number((parsed.numbers.length * (parsed.direct + parsed.group) * parsed.factor).toFixed(2)), claimed: claimed === '' ? parsed.claimed : claimed, confident: true,
    reasons: [`${parsed.numbers.length}个号码共用直选、组选：每个直${parsed.direct}元 + 组${parsed.group}元${parsed.factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseAdjacentNumberPlaySegments(text) {
  text = String(text).replace(/(?<!\d)(\d{3})\s*[+＋×]\s*(?=\d{3}(?!\d))/g, '$1 ');
  const lines = normalizeChineseClaimedTotals(text).split(/[\r\n;；]+/).map(line => line.trim()).filter(line => line && !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line));
  if (lines.length > 1) {
    let inherited = '福';
    const scoped = [];
    for (const line of lines) {
      const markers = line.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
      if (markers.length > 1) break;
      if (markers.length) inherited = markers[0];
      const parsed = parseSharedDirectGroupRates(markers.length ? line : `${inherited} ${line}`);
      if (!parsed) break;
      scoped.push({ lottery: inherited, numbers: parsed.numbers, direct: parsed.direct, group: parsed.group });
    }
    if (scoped.length === lines.length) return scoped;
  }
  let rest = normalizeChineseClaimedTotals(text)
    .replace(/(?:直选组选|组选直选|直组|单组|组直|组单)\s*(?:各打|各记|各买|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g, '直$1$2组选$1$2')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const separator = /^[\s、，,.。;；:：!！/\-]+/;
  const marker = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排])\s*/i;
  const numbers = /^(\d{3}(?!\d)(?:[\s、，,.。/\-]+\d{3}(?!\d))*)/;
  const countTerm = /^([零〇一二两三四五六七八九十百]+|\d{1,2}(?!\d))\s*(?:个\s*)?(直选|组选|单|直|组(?![三六]))(?:\s*倍)?/;
  const moneyTerm = /^(直选|组选|单|直|组(?![三六]))\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/;
  let lottery = '福';
  const parts = [];
  let hasCountedPlay = false;
  let hasMultiplier = false;
  while (rest) {
    rest = rest.replace(separator, '');
    if (!rest) break;
    const prefix = rest.match(marker);
    if (prefix) { lottery = prefix[1]; rest = rest.slice(prefix[0].length).replace(separator, ''); }
    const selection = rest.match(numbers);
    if (!selection) return null;
    rest = rest.slice(selection[0].length).trimStart().replace(/^[.。]+(?=\s*[零〇一二两三四五六七八九十\d])/,'').trimStart().replace(/^各(?:打)?\s*/, '');
    const stakes = {};
    while (rest) {
      const monetary = rest.match(moneyTerm);
      const counted = monetary ? null : rest.match(countTerm);
      if (!monetary && !counted) break;
      if (counted) hasCountedPlay = true;
      const match = monetary || counted;
      const label = monetary ? match[1] : match[2];
      const kind = /组/.test(label) ? 'group' : 'direct';
      if (stakes[kind] != null) return null;
      const amount = chineseAmount(monetary ? match[2] : match[1]);
      const unit = monetary ? match[3] : '倍';
      if (unit === '倍') hasMultiplier = true;
      stakes[kind] = amount * (unit === '倍' ? 2 : /毛|角/.test(unit) ? 0.1 : 1);
      rest = rest.slice(match[0].length).trimStart();
    }
    if (!Object.keys(stakes).length) return null;
    parts.push({ lottery, numbers: selection[1].match(/\d{3}/g), direct: stakes.direct || 0, group: stakes.group || 0 });
  }
  return parts.length >= 2 || (parts.length === 1 && (hasCountedPlay || (hasMultiplier && parts[0].numbers.length > 1))) ? parts : null;
}

function calculateAdjacentNumberPlaySegments(text, claimed) {
  const parts = parseAdjacentNumberPlaySegments(text);
  if (!parts) return null;
  const amounts = parts.map(part => Number((part.numbers.length * (part.direct + part.group) * lotteryTargets(part.lottery).length).toFixed(2)));
  return { amount: Number(amounts.reduce((sum, amount) => sum + amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`号码与其后玩法逐段对应：${parts.map((part, index) => `${part.lottery}${part.numbers.join('、')}（${[part.direct ? `直${part.direct}元` : '', part.group ? `组${part.group}元` : ''].filter(Boolean).join(' + ')}）=${amounts[index]}元`).join('；')}`] };
}

function calculateOrderedBasicPlaySegments(text, claimed, lotteryFactor) {
  // Resolve only a clearly separated one-code direct/group pair here. More
  // involved text stays with the established parsers (notably totals and buys).
  if (/(?:飞|定位|胆码|胆拖|拖|独胆|毒|扣|对子|跨度|复式|复试|转圈|转子|粘边赖|豹子|和值|组三|组六|直组|单组|一直一组|一单一组|各|买|合计|总计|共计|\+)/.test(text)) return null;
  const numbers = [...text.matchAll(/(?<!\d)\d{3}(?!\d)/g)];
  const plays = [...text.matchAll(/直选|组选|单挑|单(?!组)|直(?!组)|组(?!三|六)/g)];
  if (numbers.length !== 2 || plays.length !== 2) return null;
  const types = plays.map(match => /^(?:直选|单挑|单|直)$/.test(match[0]) ? 'direct' : 'group');
  if (new Set(types).size !== 2) return null;
  // Pair each explicit play/rate block with the closest listed code. This handles
  // both “123直1倍 456组1倍” and “直1倍123组1倍456” without applying both plays
  // to every code in the line.
  const assigned = new Map(plays.map((_, index) => [index, []]));
  if (numbers.length === plays.length) {
    numbers.forEach((number, index) => assigned.get(index).push(number[0]));
  } else for (const number of numbers) {
    let nearest = 0;
    let distance = Infinity;
    plays.forEach((play, index) => {
      const currentDistance = number.index < play.index
        ? play.index - (number.index + number[0].length)
        : number.index - (play.index + play[0].length);
      if (currentDistance < distance) { nearest = index; distance = currentDistance; }
    });
    assigned.get(nearest).push(number[0]);
  }
  if (assigned.size !== plays.length || [...assigned.values()].some(codes => !codes.length)) return null;
  const details = [];
  for (let index = 0; index < plays.length; index += 1) {
    const play = plays[index];
    const codes = assigned.get(index);
    const left = index === 0 ? 0 : Math.floor((plays[index - 1].index + plays[index - 1][0].length + play.index) / 2);
    const right = index === plays.length - 1 ? text.length
      : Math.floor((play.index + play[0].length + plays[index + 1].index) / 2);
    let scope = text.slice(left, right)
      .replace(/(?<!\d)\d{3}(?!\d)/g, ' ')
      .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
    const direct = types[index] === 'direct';
    // Remove adjacent play labels before looking for the localized stake.
    scope = scope.replace(/直选|组选|单挑|单(?!组)|直(?!组)|组(?!三|六)/g, ' ');
    const money = explicitMoney(scope);
    const explicitRate = rateFromText(scope);
    const timesMatch = scope.match(/([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
    const unitCount = scope.match(direct ? /([一二两三四五六七八九十]|\d+)\s*(?:单|直)/ : /([一二两三四五六七八九十]|\d+)\s*组(?!三|六)/);
    const base = direct ? 4 : 2;
    const unit = money ?? explicitRate ?? (timesMatch ? numericValue(timesMatch[1]) * base : unitCount ? numericValue(unitCount[1]) * base : base);
    details.push({ type: direct ? '直选' : '组选', codes, unit,
      amount: Number((codes.length * unit).toFixed(2)) });
  }
  const total = details.reduce((sum, detail) => sum + detail.amount, 0) * lotteryFactor;
  return { amount: Number(total.toFixed(2)), claimed, confident: true,
    reasons: [`同一行分段归属并逐项计算：${details.map(detail => `${detail.type}${detail.codes.join('、')} × 每码${detail.unit}元 = ${detail.amount}元`).join('；')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
}

function calculateStructuredDanTuo(text, claimed) {
  if (!/\d\s*拖|拖码/.test(text)) return null;
  const blocked = () => ({ amount: '', claimed, confident: false,
    reasons: ['胆拖内容未完整对应号码、玩法和额度，不能只计算部分项目或跨福体继承金额。'],
    needs: ['请核对每组胆码、拖码及组三/组六额度；号码与数字金额连写时请加空格，换彩票后请重新写明玩法和额度。'] });
  if (!/组三|组六|六组/.test(text)) return blocked();
  if (/直|单|组选|双?飞|定位|独胆|豹子|和值|跨度|转圈|全拖|全托|粘边|沾边/.test(text)) {
    const lotteryBlocks = text.split(/(?=福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])/);
    if (lotteryBlocks.some(block => /\d\s*拖|拖码/.test(block) && !/组三|组六|六组/.test(block))) return blocked();
    return null;
  }
  let source = text.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, '')
    .replace(/胆码?\s*[:：]?\s*(\d+)\s*[,，、]?\s*拖码?\s*[:：]?\s*(\d+)/g, '$1拖$2')
    .replace(/拖码\s*[:：]?\s*(\d+)\s*[,，、]?\s*胆码?\s*[:：]?\s*(\d+)/g, '$2拖$1')
    .replace(/胆拖/g, '').replace(/(?<!组)六组/g, '组六').trim();
  const lotteryMarkers = [...source.matchAll(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體]/g)];
  if (lotteryMarkers.length === 1) source = `${lotteryMarkers[0][0]} ${source.replace(lotteryMarkers[0][0], '')}`;
  const scopes = [];
  let scope = { lottery: lotteryTargets(text).length === 1 ? lotteryTargets(text)[0] : '福彩', tokens: [] };
  while (source) {
    source = source.replace(/^[\s,，、;；.。:：]+/, '');
    if (!source) break;
    const lottery = source.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])/);
    const selection = source.match(/^(?:胆\s*)?(\d+)\s*拖\s*(\d+)/);
    const play = source.match(/^(组三|组六)/);
    const rate = source.match(/^(各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?/);
    if (lottery) {
      if (scope.tokens.length) scopes.push(scope);
      scope = { lottery: /福/.test(lottery[0]) && /体/.test(lottery[0]) ? '福体' : /体|排/.test(lottery[0]) ? '体彩' : '福彩', tokens: [] };
      source = source.slice(lottery[0].length);
    } else if (selection) {
      scope.tokens.push({ type: 'selection', text: `${selection[1]}拖${selection[2]}` });
      source = source.slice(selection[0].length);
    } else if (play) {
      scope.tokens.push({ type: 'play', text: play[0] });
      source = source.slice(play[0].length);
    } else if (rate) {
      scope.tokens.push({ type: 'rate', value: chineseAmount(rate[2]), unit: rate[3], each: !!rate[1] });
      source = source.slice(rate[0].length);
    } else return blocked();
  }
  if (scope.tokens.length) scopes.push(scope);
  const parseStakes = tokens => {
    if (tokens[0]?.type === 'rate' && tokens.slice(1).every(token => token.type === 'play')) tokens = [...tokens.slice(1), tokens[0]];
    const stakes = [];
    let plays = [];
    for (const token of tokens) {
      if (token.type === 'play') { plays.push(token.text); continue; }
      if (token.type !== 'rate' || !plays.length || !(token.value > 0)) return null;
      if (!token.unit && token.value < 10 && tokens.filter(item => item.type === 'play').length < 2) return null;
      const perPlay = token.value * (token.unit === '倍' ? 10 : ['毛', '角'].includes(token.unit) ? 0.1 : 1);
      stakes.push({ amount: perPlay * plays.length, detail: `${plays.join('、')}各${perPlay}元`, plays: [...plays], perPlay });
      plays = [];
    }
    return plays.length || !stakes.length ? null : stakes;
  };
  const details = [];
  const danTuoParts = [];
  let total = 0;
  for (const block of scopes) {
    const first = block.tokens.findIndex(token => token.type === 'selection');
    if (first < 0) return blocked();
    const prefix = block.tokens.slice(0, first);
    let pending = [];
    for (let index = first; index < block.tokens.length;) {
      if (block.tokens[index].type !== 'selection') return blocked();
      pending.push(block.tokens[index].text);
      index += 1;
      const suffix = [];
      while (index < block.tokens.length && block.tokens[index].type !== 'selection') suffix.push(block.tokens[index++]);
      if (!suffix.length && index < block.tokens.length) continue;
      const stakes = parseStakes([...prefix, ...suffix]);
      if (!stakes) return blocked();
      const amount = pending.length * stakes.reduce((sum, stake) => sum + stake.amount, 0) * (block.lottery === '福体' ? 2 : 1);
      total += amount;
      for (const selection of pending) for (const stake of stakes) for (const play of stake.plays) {
        danTuoParts.push({ lottery: block.lottery, selection, play, stake: stake.perPlay });
      }
      details.push(`${block.lottery} ${pending.join('、')}：${stakes.map(stake => stake.detail).join(' + ')}，共${amount}元`);
      pending = [];
    }
    if (pending.length) return blocked();
  }
  return details.length ? { amount: Number(total.toFixed(2)), claimed, confident: true, danTuoParts, reasons: [`胆拖逐组计算：${details.join('；')}`] } : blocked();
}

function calculateSharedDanTuoStakes(text, claimed, lotteryFactor) {
  const sharedBody = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/^\s*(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福体])\s*/, '').trim();
  const sharedRows = sharedBody.match(/^((?:胆\s*)?\d+\s*拖\s*\d+(?:[\s、,，;；]+(?:胆\s*)?\d+\s*拖\s*\d+)*)\s*((?:组六|组三)[\s\S]+)$/);
  if (sharedRows) {
    let remaining = sharedRows[2];
    const stakes = [];
    while (remaining) {
      const part = remaining.match(/^(组六|组三)\s*(?:各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?/);
      if (!part) break;
      const value = chineseAmount(part[2]);
      if (!part[3] && value < 10) break;
      stakes.push({ label: part[1], amount: value * (part[3] === '倍' ? 10 : ['毛', '角'].includes(part[3]) ? 0.1 : 1) });
      remaining = remaining.slice(part[0].length).replace(/^[\s、,，.。;；]+/, '');
    }
    if (!remaining && stakes.length) {
      const selections = sharedRows[1].match(/(?:胆\s*)?\d+\s*拖\s*\d+/g);
      const perSelection = stakes.reduce((total, stake) => total + stake.amount, 0);
      return { amount: Number((selections.length * perSelection * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`${selections.length}组胆拖（${selections.join('、')}）各按${stakes.map(stake => `${stake.label}${stake.amount}元`).join(' + ')}计算${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  return null;
}

function calculateDanTuoBet(text, claimed, lotteryFactor) {
  const sharedStakes = calculateSharedDanTuoStakes(text, claimed, lotteryFactor);
  if (sharedStakes) return sharedStakes;
  const prefixedPlay = text.match(/(组六|组三)\s*(?:胆\s*)?(\d+)\s*拖\s*(\d+)/);
  if (prefixedPlay) {
    text = `${text.slice(0, prefixedPlay.index)}${prefixedPlay[2]}拖${prefixedPlay[3]}${prefixedPlay[1]}${text.slice(prefixedPlay.index + prefixedPlay[0].length)}`;
  }
  const rows = [...text.matchAll(/(?:胆\s*)?(\d+)\s*拖\s*(\d+)\s*(组六|组三)/g)];
  if (rows.length > 1) {
    const details = [];
    let total = 0;
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const start = row.index + row[0].length;
      const end = index + 1 < rows.length ? rows[index + 1].index : text.length;
      const scope = text.slice(start, end)
        .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块)?/g, ' ')
        .replace(/(?:福|福彩|体|体彩)\s*/g, ' ');
      const sharedBareGroupMoney = scope.match(/(?:组六\s*[、，,]?\s*组三|组三\s*[、，,]?\s*组六)\s*(\d+(?:\.\d+)?)(?![\d.]|\s*(?:倍|毛|角|元|米|块))/);
      const explicitAmount = rateFromText(scope);
      const multiplier = scope.match(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍/);
      const eachAmount = scope.match(/(?:各(?:打)?|打)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)(?!\s*(?:注|码))/);
      const amount = sharedBareGroupMoney ? Number(sharedBareGroupMoney[1]) * 2
        : explicitAmount ?? (multiplier ? numericValue(multiplier[1]) * 10 : eachAmount ? numericValue(eachAmount[1]) : null);
      if (amount == null) return null;
      total += amount;
      details.push(`${row[1]}拖${row[2]}${row[3]}：${explicitAmount != null ? `每行金额${amount}元` : multiplier ? `${multiplier[1]}倍 × 胆拖赔率表基数10元 = ${amount}元` : `各${amount}元`}`);
    }
    return { amount: Number((total * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`胆拖逐行计算：${details.join('；')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`] };
  }
  const combinedGroups = text.match(/(\d+)\s*拖\s*(\d+)\s*[，、,\s]*(?:组六\s*[、,，]?\s*组三|组三\s*[、,，]?\s*组六)\s*(\d+(?:\.\d+)?)(?:\s*(毛|角|元|米|块))?/);
  if (combinedGroups) {
    const stake = Number(combinedGroups[3]) * (['毛', '角'].includes(combinedGroups[4]) ? 0.1 : 1);
    const amount = stake * (combinedGroups[4] ? 1 : 2) * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [combinedGroups[4]
        ? `${combinedGroups[1]}拖${combinedGroups[2]}的组三、组六按原文合并金额${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`
        : `${combinedGroups[1]}拖${combinedGroups[2]}的组三、组六各${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const match = text.match(/(?:胆)?\s*(\d+)\s*拖\s*(\d+)/);
  if (!match || !/组六|组三/.test(text)) return null;
  const label = /组三/.test(text) ? '组三' : '组六';
  // 金额可与玩法紧连，例如“胆2拖178三十组六”。不能以宽泛正则取值，
  // 否则“六”既属于中文金额又属于“组六”时会造成匹配歧义。
  const labelIndex = text.lastIndexOf(label);
  const danTuoEnd = match.index + match[0].length;
  const amountText = labelIndex > danTuoEnd
    ? text.slice(danTuoEnd, labelIndex)
      .replace(/(?:福彩|[福褔]|体彩|[体體]|各|打|按|共|合计|总计|元|米|块|毛|角|倍|\s)/g, '')
    : '';
  const hasLeadingTimes = /倍/.test(text.slice(danTuoEnd, labelIndex));
  const trailingStake = text.slice(labelIndex + label.length).match(/^[\s.。…，,；;]*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?(?=\s*(?:$|[，,；;。\r\n]|合计|共计|总计|共))/);
  const trailingValue = trailingStake ? chineseAmount(trailingStake[1]) : null;
  const trailingAmount = trailingStake && (trailingStake[2] || trailingValue >= 10)
    ? trailingValue * (trailingStake[2] === '倍' ? 10 : ['毛', '角'].includes(trailingStake[2]) ? 0.1 : 1)
    : null;
  const stake = !hasLeadingTimes && amountText && /^(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)$/.test(amountText)
    ? chineseAmount(amountText)
    : trailingAmount ?? multiplierStake(text, 10);
  if (stake == null) return null;
  const amount = stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`胆${match[1]}拖${match[2]}${label}按明确投注${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateAllDanTuoBet(text, claimed, lotteryFactor) {
  if (!/全胆拖/.test(text)) return null;
  const selections = [...text.matchAll(/(?<!\d)(\d+)\s*拖\s*(\d+)(?!\d)/g)];
  if (!selections.length) return null;
  const stake = rateFromText(text) ?? multiplierStake(text, 10);
  if (stake == null) return null;
  const amount = selections.length * stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`全胆拖${selections.length}组（${selections.map(match => `${match[1]}拖${match[2]}`).join('、')}） × 每组${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseSharedTwoCodeRows(text) {
  if (!/\r?\n/.test(text)) return null;
  const normalized = normalizeChineseClaimedTotals(String(text));
  const header = normalized.match(/^\s*((?:(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*)+)/i);
  if (!header) return null;
  const lottery = header[1];
  let body = normalized.slice(header[0].length).replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  body = body.replace(/组三\s*(?:两码|二码|2码)|(?:两码|二码|2码)\s*组三/g, '组三');
  const pairs = '(\\d{2}(?:[\\s、，,.。/\\-]+\\d{2})*)';
  const rate = '(?:各打|各|打|记|买)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  let match = body.match(new RegExp(`^${pairs}\\s*(组三|组六)\\s*${rate}$`));
  let selection, play, value, unit;
  if (match) [, selection, play, value, unit] = match;
  else {
    match = body.match(new RegExp(`^(组三|组六)\\s*${pairs}\\s*${rate}$`));
    if (!match) return null;
    [, play, selection, value, unit] = match;
  }
  const selections = selection.match(/\d{2}/g);
  if (selections.length < 2 || selections.some(pair => pair[0] === pair[1])) return null;
  const amount = chineseAmount(value);
  if (!(amount > 0) || (!unit && amount < 10)) return null;
  return {lottery, selections, play, stake: amount * (unit === '倍' ? 10 : /毛|角/.test(unit || '') ? 0.1 : 1), claimed: extractClaimedAmount(normalized)};
}

function parseSharedTwoCodeGroupPlays(text) {
  const normalized = normalizeChineseClaimedTotals(text);
  const match = normalized.match(/^\s*(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(\d{2}(?:[\s、，,.\/\-]+\d{2})*)\s*(?:组六\s*组三|组三\s*组六)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)\s*(?:(?:合计|总计|共计|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/i);
  if (!match) return null;
  const [, lottery, picks, value, unit] = match;
  const pairs = picks.match(/\d{2}/g);
  const stake = chineseAmount(value) * (unit === '倍' ? 10 : /毛|角/.test(unit) ? 0.1 : 1);
  if (!(stake > 0)) return null;
  return { lottery, pairs, stake, claimed: extractClaimedAmount(normalized) };
}

function parseTwoCodeGroup3Order(text) {
  const normalized = normalizeChineseClaimedTotals(normalizeBetAliases(text));
  const markers = normalized.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (markers.length > 1) return null;
  const body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .replace(/组三\s*(?:两码|二码|2码)|(?:两码|二码|2码)\s*组三/g, '组三').trim();
  const pairs = '(\\d{2}(?:[\\s、，,.。/\\-]+\\d{2})*)';
  const rate = '(?:各打|各|打|记|买)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  const match = body.match(new RegExp(`^${pairs}\\s*组三\\s*(?:${rate})?$`))
    || body.match(new RegExp(`^组三\\s*${pairs}\\s+${rate}$`))
    || body.match(new RegExp(`^组三\\s*${pairs}(?:\\s+${rate})?$`));
  if (!match) return null;
  const selections = match[1].match(/\d{2}/g);
  if (selections.some(pair => pair[0] === pair[1])) return null;
  const stake = match[2] == null ? 10 : chineseAmount(match[2]) * (match[3] === '倍' ? 10 : /毛|角/.test(match[3] || '') ? 0.1 : 1);
  return { selections, stake, claimed: extractClaimedAmount(normalized) };
}

function calculateTwoCodeGroupBet(text, claimed, lotteryFactor) {
  if (/转圈|转子|全倒|[沾粘]边/.test(text)) return null;
  const body = text.replace(/^\s*(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*[:：]?\s*/i, '')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const leading = body.match(/^(组三|组六)\s*((?:\d{2}[ \t、,，.\/\-]+)*\d{2})[ \t]+((?:各(?:打)?|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角|倍)?)$/);
  const ordered = leading ? `${leading[2]}${leading[1]}${leading[3]}` : body;
  const complete = ordered.match(/^(\d{2}(?:[ \t、,，.\/\-]+\d{2})*)\s*(组三|组六)\s*(?:各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角|倍)?$/);
  if (complete) {
    const value = chineseAmount(complete[3]);
    if (value > 0 && (complete[4] || value >= 10)) {
      const pairs = complete[1].match(/\d{2}/g);
      const stake = value * (complete[4] === '倍' ? 10 : ['毛', '角'].includes(complete[4]) ? 0.1 : 1);
      return { amount: Number((pairs.length * stake * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`两码${complete[2]}${pairs.length}组（${pairs.join('、')}） × 每组${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}；明写倍数按每倍10元，未写单位的额度按金额`] };
    }
  }
  // 两码组三未另写金额时，按约定默认一倍（每组10元）；不扩展到组六，避免混淆。
  const defaultGroup3 = ordered.match(/^(\d{2}(?:[ \t、,，.\/\-]+\d{2})*)\s*组三$/);
  if (defaultGroup3) {
    const pairs = defaultGroup3[1].match(/\d{2}/g) || [];
    const stake = 10;
    return { amount: Number((pairs.length * stake * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`两码组三${pairs.length}组（${pairs.join('、')}） × 默认一倍${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const listed = text.match(/(?<!\d)(\d{2}(?:[\s、,，.\/\-]+\d{2})*)\s*(?:组三\s*(?:两码|二码)?|(?:两码|二码)\s*组三)\s*各?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角|倍)/);
  if (listed && !/直|单|飞|拖|组六/.test(text)) {
    const pairs = listed[1].match(/\d{2}/g);
    const rate = chineseAmount(listed[2]) * (listed[3] === '倍' ? 10 : ['毛', '角'].includes(listed[3]) ? 0.1 : 1);
    return { amount: Number((pairs.length * rate * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`两码组三${pairs.length}组（${pairs.join('、')}） × 每组${rate}元`] };
  }
  if (!/(?:二码|两码)组三|组三(?:二码|两码)/.test(text)) return null;
  const scrubbed = text
    .replace(/\d{4}年\d{1,2}月\d{1,2}日\s+\d{1,2}:\d{2}/g, ' ')
    .replace(/(?:合计|总计|共计|一共|共)\s*[：:]?\s*\d+(?:\.\d+)?\s*(?:元|米)?/g, ' ')
    .replace(/(?:各(?:打)?|打)?\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十]+)\s*(?:倍|元|米|块|毛)/g, ' ');
  const pairs = scrubbed.match(/(?<!\d)\d{2}(?!\d)/g) || [];
  if (!pairs.length) return null;
  const stake = rateFromText(text) ?? multiplierStake(text, 10);
  if (stake == null) return null;
  const amount = pairs.length * stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`二码组三${pairs.length}组 × 每组${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateTwoCodeMultiPlayBet(text, claimed, lotteryFactor) {
  let remainder = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .trim().replace(/^[\s:：,，。]+/, '');
  const selection = remainder.match(/^(\d{2}(?:[\s、，,。.\/\-]+\d{2})*)/);
  if (!selection) return null;
  const pairs = selection[1].match(/\d{2}/g) || [];
  remainder = remainder.slice(selection[0].length);
  const details = [];
  while (remainder) {
    remainder = remainder.replace(/^[\s、，,。;；:：\-]+/, '');
    if (!remainder) break;
    const part = remainder.match(/^(双飞|飞|(?:二码|两码)?组三)\s*(?:各(?:打)?|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?/);
    if (!part) return null;
    const value = chineseAmount(part[2]);
    const stake = part[3] === '倍' ? value * 10 : value * (['毛', '角'].includes(part[3]) ? 0.1 : 1);
    details.push({ label: /飞/.test(part[1]) ? '双飞' : '组三', stake });
    remainder = remainder.slice(part[0].length);
  }
  if (pairs.length < 1 || details.length < 2 || new Set(details.map(item => item.label)).size < 2) return null;
  const perPair = details.reduce((sum, item) => sum + item.stake, 0);
  const amount = pairs.length * perPair * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${pairs.length}组两位号码（${pairs.join('、')}）×（${details.map(item => `${item.label}${item.stake}元`).join(' + ')}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateBoughtPlayMultipliers(text, claimed, lotteryFactor) {
  const clauses = [];
  for (const match of text.matchAll(/买\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍\s*(组选|直选|选|直|组)/g)) {
    clauses.push({ play: /组|^选$/.test(match[2]) ? '组选' : '直选', times: numericValue(match[1]) });
  }
  for (const match of text.matchAll(/(组选|直选|选|直|组)\s*买\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/g)) {
    clauses.push({ play: /组|^选$/.test(match[1]) ? '组选' : '直选', times: numericValue(match[2]) });
  }
  for (const match of text.matchAll(/买\s*(组选|直选|选|直|组)\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/g)) {
    clauses.push({ play: /组|^选$/.test(match[1]) ? '组选' : '直选', times: numericValue(match[2]) });
  }
  if (clauses.length < 2 || clauses.some(clause => !Number.isFinite(clause.times) || clause.times <= 0)) return null;
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;
  const perNumber = clauses.reduce((sum, clause) => sum + clause.times * 2, 0);
  const amount = numbers.length * perNumber * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}个号码 ×（${clauses.map(clause => `${clause.play}${clause.times}倍=${clause.times * 2}元`).join(' + ')}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseSumCategoryBet(value) {
  const normalized = normalizeChineseClaimedTotals(String(value));
  const marker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(marker) || []).length > 1) return null;
  const body = normalized.replace(marker, ' ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = body.match(/^和值\s*([大小单双])\s*[,，:：]?\s*(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
  if (!match) return null;
  const [, category, valueText, unit] = match;
  const stake = chineseAmount(valueText) * (unit === '倍' ? plays.sumCategory.base : /毛|角/.test(unit || '') ? 0.1 : 1);
  return stake > 0 ? { category, stake } : null;
}

function hitsSumCategory(draw, category) {
  const sum = [...draw].reduce((total, digit) => total + Number(digit), 0);
  return category === (sum <= 13 ? '小' : '大') || category === (sum % 2 === 0 ? '双' : '单');
}

function calculateSumOrLeopardBet(text, claimed, lotteryFactor) {
  const isSum = /和值/.test(text);
  const isLeopardFullPack = /豹子全包/.test(text);
  const isLeopard = /豹子/.test(text);
  if (!isSum && !isLeopard) return null;
  const categoryBet = parseSumCategoryBet(text);
  if (categoryBet) return { amount: Number((categoryBet.stake * lotteryFactor).toFixed(2)), claimed, confident: true,
    reasons: [`和值${categoryBet.category}按${money(categoryBet.stake)}元计`] };
  const sumCategory = text.match(/和值\s*([大小单双])\s*[，,]?\s*(\d+(?:\.\d+)?)(?![\d.]|\s*倍)/);
  if (sumCategory) return { amount: Number(sumCategory[2]) * lotteryFactor, claimed, confident: true,
    reasons: [`和值${sumCategory[1]}按明确金额${sumCategory[2]}元`] };
  const listedLeopards = isLeopard ? (text.match(/(?<!\d)([0-9])\1\1(?!\d)/g) || []) : [];
  const packEachMoney = isLeopardFullPack && /豹子全包\s*各(?:打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)/.test(text);
  let count = isLeopard ? (isLeopardFullPack ? (packEachMoney ? 10 : 1) : listedLeopards.length || 10) : 1;
  if (isSum) {
    const scrubbed = text
      .replace(/\d{4}年\d{1,2}月\d{1,2}日\s+\d{1,2}:\d{2}/g, ' ')
      .replace(/(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍\s*\d+(?:\.\d+)?\s*$/g, ' ')
      .replace(/(?:合计|总计|共计|共)\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块)?/g, ' ')
      .replace(/(?:各(?:打)?|打)?\s*(?:\d+(?:\.\d+)?|[一二两三四五六七八九十]+)\s*(?:倍|元|米|块|毛)/g, ' ');
    const selected = (scrubbed.match(/(?<!\d)\d{1,2}(?!\d)/g) || []).filter(value => Number(value) <= 27);
    count = selected.length || 1;
  }
  const stake = rateFromText(text)
    ?? multiplierStake(text, isLeopardFullPack ? 20 : isLeopard ? (listedLeopards.length ? 2 : 1) : 10)
    ?? explicitMoney(text);
  if (stake == null) return null;
  const recordedLeopardMoney = text.match(/豹子\s*(?:记|买|打)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  const fixedLeopardMoney = isLeopard && !isSum && !isLeopardFullPack && !listedLeopards.length
    && (stake >= 10 || recordedLeopardMoney)
    && !/(?:各|每注|每个|一倍|两倍|三倍|\d+\s*倍)/.test(text)
    && (recordedLeopardMoney || /豹子\s*\d+(?:\.\d+)?\s*(?:元|米|块)/.test(text));
  const fixedStake = recordedLeopardMoney
    ? chineseAmount(recordedLeopardMoney[1]) * (['毛', '角'].includes(recordedLeopardMoney[2]) ? 0.1 : 1)
    : stake;
  const amount = (fixedLeopardMoney ? fixedStake : count * stake) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [fixedLeopardMoney ? `豹子整项固定${fixedStake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}` : `${isSum ? `和值${count}项` : isLeopardFullPack ? '豹子全包' : `豹子${count}项`} × ${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateSumSpanAndLeopardBlocks(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:合计|总计|共计|一共|共)\s*\d/.test(line));
  if (lines.length !== 4 || !lines.some(line => /和值/.test(line))
    || !lines.some(line => /跨度/.test(line)) || !lines.some(line => /豹子/.test(line))) return null;
  const lottery = '(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])?';
  const value = '([一二两三四五六七八九十]|\\d+)';
  const selectionLine = label => new RegExp(`^${lottery}\\s*${label}\\s*(\\d{1,2}(?:\\s*[-、，,./]\\s*\\d{1,2})*)\\s*各?\\s*${value}\\s*倍$`, 'i');
  const parts = [];
  let carriedLottery = '';
  let specifiedLeopards = null;
  for (const line of lines) {
    const sum = line.match(selectionLine('和值'));
    const span = line.match(selectionLine('跨度'));
    if (sum || span) {
      const match = sum || span;
      if (match[1]) carriedLottery = match[1];
      const selections = match[2].match(/\d{1,2}/g) || [];
      const times = numericValue(match[3]);
      if (!selections.length || !times || (sum && selections.some(number => Number(number) > 27))) return null;
      const amount = selections.length * times * 10;
      parts.push({ amount, detail: `${sum ? '和值' : '跨度'}${selections.length}项 × ${times}倍 × 10元=${amount}元` });
      continue;
    }
    const digits = line.match(new RegExp(`^${lottery}\\s*(\\d{2,10})\\s*${value}\\s*倍$`, 'i'));
    if (digits) {
      if (digits[1]) carriedLottery = digits[1];
      if (!carriedLottery) return null;
      const count = digits[2].length;
      const times = numericValue(digits[3]);
      const factor = lotteryTargets(carriedLottery).length;
      const amount = count * times * 2 * factor;
      specifiedLeopards = { amount, detail: `指定豹子${digits[2].split('').join('、')}共${count}项 × ${times}倍 × 2元=${amount}元` };
      parts.push(specifiedLeopards);
      continue;
    }
    const leopard = line.match(/^豹子\s*(\d+(?:\.\d+)?)$/);
    if (!leopard || !specifiedLeopards) return null;
    parts.push({ amount: Number(leopard[1]), detail: `豹子固定金额${leopard[1]}元` });
  }
  if (parts.length !== 4) return null;
  const amount = Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2));
  return { amount, claimed, confident: true, reasons: [`按分行玩法分别计算：${parts.map(part => part.detail).join('；')}`] };
}

function calculateWildcardPositionCombination(text, claimed, lotteryFactor) {
  const positionCodes = (text.match(/(?<![0-9Xx])[0-9Xx]{3}(?![0-9Xx])/g) || [])
    .filter(code => /[Xx]/.test(code) && /\d/.test(code));
  if (!positionCodes.length || !/定位/.test(text)) return null;

  const reasons = [];
  let subtotal = 0;
  const positionTimes = text.match(/定位\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/)
    || text.match(/([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
  if (!positionTimes) return null;
  const positionStake = numericValue(positionTimes[1]) * 10;
  subtotal += positionCodes.length * positionStake;
  reasons.push(`二码定位${positionCodes.length}注（${positionCodes.join('、')}） × 每注${positionStake}元`);

  const flySelection = text.match(/((?:\d{2}\s*[、，,./\-]\s*)*\d{2})\s*双飞/);
  if (flySelection) {
    const flyPairs = flySelection[1].match(/(?<!\d)\d{2}(?!\d)/g) || [];
    const flyRateMatch = text.match(/双飞\s*(?:各(?:打)?)?\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
    if (flyPairs.length && flyRateMatch) {
      const flyStake = Number(flyRateMatch[1]) * (['毛', '角'].includes(flyRateMatch[2]) ? 0.1 : 1);
      subtotal += flyPairs.length * flyStake;
      reasons.push(`双飞${flyPairs.length}组（${flyPairs.join('、')}） × 每组${flyStake}元`);
    }
  }

  const directMatches = [...text.matchAll(/(?<!\d)(\d{3})(?!\d)\s*([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*直(?!组)/g)];
  for (const match of directMatches) {
    const directStake = numericValue(match[2]) * 2;
    subtotal += directStake;
    reasons.push(`${match[1]}直选${match[2]}倍 = ${directStake}元`);
  }

  const amount = subtotal * lotteryFactor;
  return {
    amount: Number(amount.toFixed(2)),
    claimed,
    confident: true,
    reasons: [`混合玩法分段计算：${reasons.join('；')}${lotteryFactor === 2 ? '；福彩体彩两边' : ''}`]
  };
}

function hasSumSelectionList(text) {
  const separator = '(?:[、，,./／\\-]|和|及|与)';
  const list = `\\d{1,2}(?:\\s*${separator}\\s*\\d{1,2})+`;
  const lottery = '(?:福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  return new RegExp(`(?:^|${lottery}\\s*)(?:和值\\s*)?${list}\\s*(?:点\\s*)?和值`).test(text)
    || new RegExp(`和值\\s*${list}`).test(text);
}

function calculateDelimitedCompound(text, claimed) {
  if (/\r?\n/.test(text)) return null;
  if (!/[；;]/.test(text) && /(?:\d{2}[\s,，、.。/\-]+){1,}\d{2}\s*双?飞/.test(text)) return null;
  // “独胆2，4，6各10米”是同一组选胆列表，逗号不是多玩法边界。
  if (/^(?:(?:福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*)*(?:独胆|胆|独)\s*\d(?:\s*[,，、.。/\-]\s*\d)+\s*各/.test(text)) return null;
  // “15、16点和值各20米”中的符号是和值选项列表，不能拆成“15”和“16点和值”。
  if (hasSumSelectionList(text)) return null;
  // 中文句号也常用于分隔同一条中的不同玩法。
  const segments = text.split(/[，,；;。、]/).map(segment => segment.trim()).filter(segment => segment
    && !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(segment));
  for (let index = 0; index + 1 < segments.length; index += 1) {
    if (/(?:独胆|胆)\s*\d$/.test(segments[index]) && /^\d+(?:\.\d+)?$/.test(segments[index + 1])) {
      segments.splice(index, 2, `${segments[index]} ${segments[index + 1]}元`);
    }
  }
  for (let index = 0; index + 1 < segments.length; index += 1) {
    if (/^(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3D)$/.test(segments[index])) {
      segments.splice(index, 2, `${segments[index]} ${segments[index + 1]}`);
    }
  }
  for (let index = 0; index + 1 < segments.length; index += 1) {
    const listStart = segments[index].replace(/^(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i, '')
      .replace(/^(?:直选|直|组选|组)\s*[:：]?\s*/, '');
    if (!/^\d{3}(?:[\s、.\-]+\d{3})*$/.test(listStart)) continue;
    let end = index + 1;
    while (end < segments.length && /^\d{3}$/.test(segments[end])) end += 1;
    if (end < segments.length && /^\d{3}\D/.test(segments[end]) && /直|单|组/.test(segments[end])) {
      segments.splice(index, end - index + 1, segments.slice(index, end + 1).join(' '));
    }
  }
  if (segments.length > 2 && /^\d+(?:\.\d+)?$/.test(segments[segments.length - 1])
    && segments.slice(0, -1).every(segment => /直|单|组|飞|定位/.test(segment))) segments.pop();
  if (segments.length < 2) return null;
  const hasLotteryMarker = value => /福彩|[福褔]|体彩|[体體]|排列三|排三|排家|排(?=\d)|3\s*[Dd]|三\s*[DdBb]|三[弟地]/i.test(value);
  const targets = lotteryTargets(text);
  const inheritedPrefix = targets.length === 1 && targets[0] === '体彩' ? '体 ' : targets.length === 1 ? '福 ' : '';
  if (!inheritedPrefix && !segments.every(hasLotteryMarker)) return null;

  const parts = [];
  for (const segment of segments) {
    const scoped = hasLotteryMarker(segment) ? segment : `${inheritedPrefix}${segment}`;
    const result = autoCalculateBet(scoped, false);
    if (result.amount === '' || !result.confident) return null;
    parts.push({ segment, original: scoped, amount: Number(result.amount) });
  }
  const amount = parts.reduce((sum, part) => sum + part.amount, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true, parts,
    reasons: [`分隔多玩法分别计算：${parts.map(part => `${part.segment} = ${money(part.amount)}元`).join('；')}`] };
}

function calculatePostfixedLotteryCompound(text, claimed) {
  if (/[\r\n]\s*\d/.test(text)) return null;
  const blocks = [...text.matchAll(/(?<!\d)(\d{3,10}(?:[.\s、,，/\-]+\d{3,10})*)\s*(?:福彩|福|体彩|体|排列三|排三|3D|三地)(?=\s*(?:直|单|组))/gi)];
  if (blocks.length < 2 || text.slice(0, blocks[0].index).trim()) return null;
  const parts = blocks.map((block, index) => text.slice(block.index, blocks[index + 1]?.index ?? text.length).trim());
  const results = parts.map(part => autoCalculateBet(part, true));
  if (results.some(result => !result.confident || result.amount === '')) {
    return { amount: '', claimed, confident: false, reasons: ['后置彩票多段投注中存在未确认内容，不能只记录部分金额。'],
      needs: results.flatMap((result, index) => result.confident ? [] : (result.needs || ['请补充玩法或额度']).map(need => `第${index + 1}段：${need}`)) };
  }
  const amount = Number(results.reduce((sum, result) => sum + Number(result.amount), 0).toFixed(2));
  const allClaims = results.every(result => result.claimed !== '' && result.claimed != null);
  return { amount, claimed: allClaims ? Number(results.reduce((sum, result) => sum + Number(result.claimed), 0).toFixed(2)) : claimed,
    confident: true, reasons: [`后置彩票按号码所属段分别计算：${parts.map((part, index) => `${part} = ${results[index].amount}元`).join('；')}`] };
}

function calculateInlineLotteryCompound(text, claimed) {
  // 跨行内容保留每行的号码与后置盘别，不能按下一个盘别标记截断。
  if (/[\r\n]/.test(text) && /^\s*\d{3,10}\s*(?:福彩|[福褔]|体彩|[体體]|排三|3\s*[Dd])/i.test(text)) return null;
  const markerPattern = /福彩|[福褔]|体彩|[体體]|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地]/gi;
  const markers = [...text.matchAll(markerPattern)];
  if (markers.length < 2) return null;
  const beforeFirstMarker = text.slice(0, markers[0].index);
  if (beforeFirstMarker.trim()) return null;
  if (/[\r\n]/.test(beforeFirstMarker) && /^[\d\s,，.。/、\-:：]+$/.test(beforeFirstMarker)) return null;

  const parts = [];
  for (let index = 0; index < markers.length; index += 1) {
    const start = markers[index].index;
    const end = index + 1 < markers.length ? markers[index + 1].index : text.length;
    let segment = text.slice(start, end).trim();
    if (/(?<!\d)\d{3,10}(?!\d)/.test(segment) && !/(直|单|组|飞|定位|独胆|跨度)/.test(segment)) {
      const lastSegment = text.slice(markers[markers.length - 1].index);
      const tail = lastSegment.match(/(?:各\s*)?(?:[一二两三四五六七八九十]+|\d+)\s*(?:单|直)\s*(?:[一二两三四五六七八九十]+|\d+)\s*组(?:\s*倍)?/)
        || lastSegment.match(/(?:组六\s*组三|组三\s*组六)\s*各\s*(?:[一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/)
        || lastSegment.match(/(?:直组|单组|直选|组选|直|单|组(?!三|六))\s*各?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/);
      if (tail) segment += ` ${tail[0]}`;
    }
    if (!/(?<!\d)\d{2,10}(?!\d)/.test(segment)) return null;
    const result = autoCalculateBet(segment, true);
    if (result.amount === '' || !result.confident) return null;
    parts.push({ segment, result });
  }
  if (parts.length < 2) return null;
  const amount = parts.reduce((sum, part) => sum + Number(part.result.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`同一行多彩票分段计算：${parts.map(part => `${part.segment} = ${money(part.result.amount)}元`).join('；')}`] };
}

function calculateMultilineCompound(text, claimed) {
  let rawLines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:直选|直|组选|组)\s*\d+\s*注$/.test(line));
  if (rawLines.length < 2) return null;
  for (let index = 0; index < rawLines.length; index += 1) {
    if (!/^(?:(?:福彩|福|体彩|体|排列三|排三)\s*)?[两二]码\s*定位$/.test(rawLines[index])) continue;
    let end = index + 1;
    while (end < rawLines.length && /^(?:[百十个]位?\s*[:：]?\s*\d+\s*)+/.test(rawLines[end])) {
      const rated = /(?:各|每组|每注)\s*(?:记|打|买)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)/.test(rawLines[end]);
      end += 1;
      if (rated) {
        rawLines.splice(index, end - index, rawLines.slice(index, end).join(' '));
        break;
      }
    }
  }
  const playLine = /(飞|直选|直|单|组选|组|组六|组三|定位|百位|十位|个位|独胆|胆|对子|跨度|胆拖|复式|复试|转圈|粘边赖|豹子|和值)/;
  const playHeader = /^(?:(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*)?(?:(?:组六|组三)胆拖|组六|组三|直选|直|组选|组)$/i;
  const inheritedPlayLines = [];
  let activePlayHeader = '';
  for (const line of rawLines) {
    if (playHeader.test(line)) {
      activePlayHeader = line;
      continue;
    }
    const hasNumberSelection = /(?<!\d)\d{3,10}(?!\d)/.test(line);
    const hasStake = /(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)?\s*$/.test(line);
    if (activePlayHeader && hasNumberSelection && hasStake && !playLine.test(line)) {
      const danTuoHeader = activePlayHeader.match(/^((?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*)?(组六|组三)胆拖$/i);
      const danTuoData = line.match(/^(\d+)\s*拖\s*(\d+)\s*[。，,、;；]?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/);
      const groupHeader = activePlayHeader.match(/^((?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])\s*)?(组六|组三|组选|组)$/i);
      const groupData = line.match(/^(\d{4,10})\s+([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/);
      inheritedPlayLines.push(danTuoHeader && danTuoData
        ? `${danTuoHeader[1] || ''}${danTuoData[1]}拖${danTuoData[2]}${danTuoHeader[2]}${danTuoData[3]}${danTuoData[4] || ''}`
        : groupHeader && groupData
          ? `${groupHeader[1] || ''}${groupData[1]}${groupHeader[2]}${groupData[2]}${groupData[3] || ''}`
          : `${activePlayHeader} ${line}`);
      continue;
    }
    activePlayHeader = '';
    inheritedPlayLines.push(line);
  }
  rawLines = inheritedPlayLines;
  // 逗号之后的纯号码可属于下一行的玩法，不能套用逗号之前的倍率。
  rawLines = rawLines.flatMap((line, index) => {
    const split = line.match(/^(.*)[，,；;]\s*(\d{3}(?:[\s、.\-]+\d{3})*)$/);
    return split && playLine.test(split[1]) && rawLines[index + 1] && playLine.test(rawLines[index + 1])
      ? [split[1], split[2]] : [line];
  });
  const isSummaryLine = line => /^(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块)?$/.test(line.replace(/\s+/g, ''));
  const isNumbersOnlyLine = line => {
    // 首行可能带“福/体/3D”盘别标记，去掉标记后仍应按纯号码行参与合并。
    const numberLine = line.replace(/^\s*(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*[：:]?\s*/i, '')
      .replace(/(?<!\d)\d+\s*注/g, ' ').trim();
    return /^(?=.*(?<!\d)\d{3,10}(?!\d))[\d\s,，.。/、+＋×\-:：]+$/.test(numberLine);
  };
  const isFlyPairsOnlyLine = line => {
    const numberLine = line.replace(/^\s*(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*[:：]?\s*/i, '').trim();
    return /^\d{2}(?:[\s,，.。/、\-]+\d{2})*$/.test(numberLine);
  };
  const isPositionLine = line => /^(?:百位?|十位?|个位?)\s*[:：]?\s*(?:全部|\d+)\s*$/.test(
    line.replace(/^(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i, ''));
  const isDanTuoOnlyLine = line => /^(?:胆)?\s*\d+\s*拖\s*\d+\s*$/.test(
    line.replace(/^\s*(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i, ''));
  const isWildcardFixedLine = line => /(?<![0-9Xx])[0-9Xx]{3}(?![0-9Xx])\s*[=＝]\s*\d/.test(line)
    || (line.match(/(?<![0-9Xx*])[0-9Xx*]{3}(?![0-9Xx*])/g) || []).some(code => /\d/.test(code) && /[Xx*]/.test(code));
  // 号码可先发一行、玩法和金额写在下一行。将连续的纯号码行并入
  // 紧随的玩法行，避免遗漏前一行号码（也保留重复号码）。
  const normalizedLines = [];
  for (let index = 0; index < rawLines.length; index += 1) {
    if (isFlyPairsOnlyLine(rawLines[index])) {
      const pendingPairs = [rawLines[index]];
      while (rawLines[index + 1] && isFlyPairsOnlyLine(rawLines[index + 1])) {
        index += 1;
        pendingPairs.push(rawLines[index]);
      }
      if (rawLines[index + 1] && /双?飞/.test(rawLines[index + 1])) {
        index += 1;
        normalizedLines.push(`${pendingPairs.join(' ')} ${rawLines[index]}`);
        continue;
      }
      normalizedLines.push(...pendingPairs);
      continue;
    }
    if (!isNumbersOnlyLine(rawLines[index]) && !isDanTuoOnlyLine(rawLines[index])) {
      normalizedLines.push(rawLines[index]);
      continue;
    }
    const pendingNumbers = [rawLines[index]];
    while (index + 1 < rawLines.length && (isNumbersOnlyLine(rawLines[index + 1]) || isDanTuoOnlyLine(rawLines[index + 1]))) {
      index += 1;
      pendingNumbers.push(rawLines[index]);
    }
    if (rawLines[index + 1] && playLine.test(rawLines[index + 1])) {
      index += 1;
      normalizedLines.push(`${pendingNumbers.join(' ')} ${rawLines[index]}`);
    } else {
      normalizedLines.push(...pendingNumbers);
    }
  }
  // 定位的百、十、个位也可能先列出，玩法与倍率写在最后一行。
  // 将连续定位行并入紧随的玩法行，和前置号码行采用相同处理。
  const positionNormalizedLines = [];
  for (let index = 0; index < normalizedLines.length; index += 1) {
    if (!isPositionLine(normalizedLines[index])) {
      positionNormalizedLines.push(normalizedLines[index]);
      continue;
    }
    const pendingPositions = [normalizedLines[index]];
    while (index + 1 < normalizedLines.length && isPositionLine(normalizedLines[index + 1])) {
      index += 1;
      pendingPositions.push(normalizedLines[index]);
    }
    if (normalizedLines[index + 1] && playLine.test(normalizedLines[index + 1])) {
      index += 1;
      positionNormalizedLines.push(`${pendingPositions.join(' ')} ${normalizedLines[index]}`);
    } else {
      positionNormalizedLines.push(...pendingPositions);
    }
  }
  // 独立一行的“各1元/每注0.5元/各一倍”属于紧邻的未标价玩法，不能略过后按默认一倍算。
  const rateOnlyLine = /^(?:各(?:打)?|每注|一注|打)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)$/;
  for (let index = 1; index < positionNormalizedLines.length; index += 1) {
    const line = positionNormalizedLines[index];
    if (!rateOnlyLine.test(line)) continue;
    const previous = positionNormalizedLines[index - 1];
    if (!playLine.test(previous) || /(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)\s*$/.test(previous)) {
      return { amount: '', claimed, confident: false,
        reasons: [`独立金额行“${line}”无法确定对应哪一段玩法，不能跳过后只计算其他行。`],
        needs: [`请将“${line}”写在对应玩法旁边，或说明它适用于哪些投注段。`] };
    }
    positionNormalizedLines[index - 1] = `${previous} ${line}`;
    positionNormalizedLines.splice(index, 1);
    index -= 1;
  }
  const lines = [];
  let standaloneLottery = '';
  const pushLine = value => lines.push(standaloneLottery && !/福|褔|体|體|排|3\s*[Dd]/i.test(value) ? `${standaloneLottery} ${value}` : value);
  for (let index = 0; index < positionNormalizedLines.length; index += 1) {
    const line = positionNormalizedLines[index];
    if (/^(?:福\s*[+＋]?\s*体|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])$/i.test(line)) {
      standaloneLottery = line;
      continue;
    }
    if (isSummaryLine(line) || /^(?:合计|总计|共计|一共|共)/.test(line) || /^合\s*\d+(?:\.\d+)?\s*(?:元|米|块|毛|角)?$/.test(line)) continue;
    if (!playLine.test(line) && !isWildcardFixedLine(line)) {
      const withoutLineClaim = line.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
      const leopardLine = withoutLineClaim.replace(/^(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i, '');
      const leopardMatch = leopardLine.match(/^(\d{3}(?:[\s、，,。.\/\-]+\d{3})*)\s*(?:各打|各|打)?\s*([一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍$/);
      if (leopardMatch && (leopardMatch[1].match(/\d{3}/g) || []).every(code => code[0] === code[1] && code[1] === code[2])) {
        pushLine(`${withoutLineClaim}直${line.slice(withoutLineClaim.length)}`);
      } else if (/^\d{3}(?:[\s、，,。.\/\-]+\d{3})*\s*(?:(?:各(?:打)?|打)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)?|(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))$/.test(leopardLine)) {
        return { amount: '', claimed, confident: false,
          reasons: [`第${index + 1}行“${line}”写了号码和额度，但没有说明直选或组选；不能只计算其他行。`],
          needs: [`第${index + 1}行“${line}”：请补充直选、组选、独胆等具体玩法；整条暂不自动记录。`] };
      } else if (/[\d零〇一二两三四五六七八九十百]+\s*(?:元|米|块|毛|角|倍)/.test(line) && /[^\d\s、，,.。\/\-元米块毛角倍]/.test(line)) {
        return { amount: '', claimed, confident: false, reasons: [`第${index + 1}行“${line}”的玩法无法识别，不能忽略该行。`], needs: ['请核对该行玩法和金额。'] };
      }
      continue;
    }
    const nextLine = positionNormalizedLines[index + 1];
    const isNumbersWithSummary = value => value && !playLine.test(value)
      && isNumbersOnlyLine(value.replace(/(?:合计|总计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim());
    if (nextLine && (isNumbersOnlyLine(nextLine) || isNumbersWithSummary(nextLine))) {
      let combined = line;
      while (positionNormalizedLines[index + 1] && isNumbersOnlyLine(positionNormalizedLines[index + 1])) {
        index += 1;
        combined += ` ${positionNormalizedLines[index]}`;
      }
      // 最后一行可以同时带号码和整条合计，仍继承前置的玩法。
      const tail = positionNormalizedLines[index + 1];
      if (tail && !playLine.test(tail) && isNumbersOnlyLine(tail.replace(/(?:合计|总计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim())) {
        index += 1;
        combined += ` ${tail}`;
      }
      pushLine(combined);
    } else if (nextLine && isPositionLine(nextLine)) {
      let combined = line;
      while (positionNormalizedLines[index + 1] && isPositionLine(positionNormalizedLines[index + 1])) {
        index += 1;
        combined += ` ${positionNormalizedLines[index]}`;
      }
      pushLine(combined);
    } else if (/[\d零〇一二两三四五六七八九十百]/.test(line)) {
      pushLine(line);
    }
  }
  // 一段玩法可以跨多行（例如“直各0.2米”后接百、十、个位），
  // 合并后只剩一段时仍必须交给对应玩法计算，不能退回成逐个三位数计算。
  if (!lines.length) return null;

  const hasWelfareMarker = line => /福彩|[福褔]|3\s*[Dd]|三\s*[DdBb]|三[弟地]/i.test(line);
  const hasSportsMarker = line => /体彩|[体體]|排列三|排三|排家|(?:^|[\s,，.。:：;；])排(?=$|[\s,，.。:：;；\d])/.test(line);
  const allTargets = lotteryTargets(text);
  // 首行“福+体”可只作为整条的盘别标记，后续每一行都应继承两边投注。
  let carriedPrefix = allTargets.length === 2
    ? '福体 '
    : allTargets.length === 1 ? (allTargets[0] === '福彩' ? '福 ' : '体 ') : '';
  const parts = [];
  for (const line of lines) {
    const welfare = hasWelfareMarker(line);
    const sports = hasSportsMarker(line);
    if (welfare || sports) carriedPrefix = welfare && sports ? '福体 ' : welfare ? '福 ' : '体 ';
    if (!carriedPrefix) return null;
    // 行尾合计只用于整条金额核对，不能把其中的三位数误认成投注号码。
    let calculationLine = line.replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块|注)?/g, ' ').trim();
    if (/\d{4,10}\s*(?:组六|组三)\s*$/.test(calculationLine)) {
      const sharedTimes = text.match(/各\s*(?:[一二两三四五六七八九十]|\d+)\s*倍/);
      if (sharedTimes) calculationLine += ` ${sharedTimes[0]}`;
    }
    const scopedLine = welfare || sports ? calculationLine : `${carriedPrefix}${calculationLine}`;
    const result = autoCalculateBet(scopedLine, true);
    if (result.parentheticalSubtotalMismatch) return result;
    if (result.amount === '' || !result.confident) return null;
    const partClaimed = extractClaimedAmount(line);
    const mismatch = partClaimed !== '' && Math.round(partClaimed * 100) !== Math.round(result.amount * 100);
    parts.push({ line, original: scopedLine, amount: Number(result.amount), reason: result.reasons.join('；'),
      discrepancy: mismatch ? `原报小计 ${money(partClaimed)} 元，与试算不符` : '' });
  }
  const amount = parts.reduce((sum, part) => sum + part.amount, 0);
  // 多行原文可能每一段都写了“合计”。这时把这些分段原金额相加，
  // 以便总额核对，而不是错误地仅采用最后一段的金额。
  const lineClaims = lines.map(line => extractClaimedAmount(line)).filter(value => value !== '');
  const hasStandaloneClaim = text.split(/\r?\n/).some(line => /^\s*(?:总合计|合计|总计|共计|一共|共)(?:款)?\s*[:：]?\s*\d/.test(line));
  const compoundClaimed = !hasStandaloneClaim && lineClaims.length === parts.length
    ? Number(lineClaims.reduce((sum, value) => sum + Number(value), 0).toFixed(2))
    : !hasStandaloneClaim && lineClaims.length > 0 && lineClaims.length < parts.length && extractClaimedAmount(parts.at(-1).line) === ''
      ? '' : claimed;
  return {
    amount: Number(amount.toFixed(2)),
    claimed: compoundClaimed,
    confident: true, parts,
    calculationAmounts: parts.map(part => part.amount),
    reasons: parts.map((part, index) =>
      `第${index + 1}段：${part.reason}。小计 ${money(part.amount)} 元${part.discrepancy ? `（${part.discrepancy}）` : ''}`)
  };
}

function calculateDashedIndividualMoneyBet(text, claimed, lotteryFactor) {
  // “直815--2，组158--4”中的双横线是明确单项金额分隔符。
  const items = [...text.matchAll(/(直选|直|单|组选|组)\s*(\d{3})\s*(?:-{2,}|—{2,}|–{2,})\s*(\d+(?:\.\d+)?)/g)];
  if (!items.length) return null;
  const details = items.map(match => ({
    play: /^(?:直选|直|单)$/.test(match[1]) ? '直' : '组',
    number: match[2],
    amount: Number(match[3])
  }));
  const amount = details.reduce((sum, item) => sum + item.amount, 0) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`双横线单项金额：${details.map(item => `${item.play}${item.number}=${item.amount}元`).join(' + ')}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateItemizedSingleMoney(text, claimed, lotteryFactor) {
  const source = text.replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
  const pattern = /(?<!\d)(\d{3}(?:[ \t、,，.\-]+\d{3})*)\s*(直选|直|单|组选|组(?!三|六))\s*各?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  const matches = [...source.matchAll(pattern)];
  if (matches.length < 2) return null;
  const remainder = source.replace(pattern, '').replace(/福彩|福|体彩|体|排列三|排三|排|3\s*D|三地/gi, '').replace(/[\s。.;；、,，:：]/g, '');
  if (remainder) return null;
  const parts = matches.map(match => ({ numbers: match[1].match(/\d{3}/g), play: match[2], rate: chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1) }));
  const amount = parts.reduce((sum, part) => sum + part.numbers.length * part.rate, 0) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`单式分别按本段金额：${parts.map(part => `${part.numbers.join('、')}${part.play}各${part.rate}元 = ${Number((part.numbers.length * part.rate).toFixed(2))}元`).join('；')}`] };
}

function calculateNormalizedBasicSingleBet(text, claimed, lotteryFactor) {
  // 仅处理基础三位单式；复式、定位、飞、胆拖等保留给各自的专用解析器。
  if (/(?:飞|胆拖|定位|独胆|对子|跨度|复式|复试|转圈|粘边赖|豹子|和值|组六|组三)/.test(text)) return null;
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;

  const money = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)';
  const amountOf = match => match
    ? chineseAmount(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1)
    : null;
  const rateFor = play => amountOf(
    text.match(new RegExp(`(?:${play})\\s*(?:\\d+\\s*注\\s*)?(?:各|每(?:注|个)?)?\\s*${money}`))
    || text.match(new RegExp(`${money}\\s*(?:${play})`))
  );
  const eachRate = amountOf(text.match(new RegExp(`(?:\\d+\\s*注\\s*)?(?:各|每(?:注|个)?)\\s*${money}`)));
  const singlePick = /单挑/.test(text);
  const direct = /(?:直选|直|单)/.test(text);
  const group = !singlePick && /(?:组选|组)/.test(text);
  if (!direct && !group) return null;

  const directRate = rateFor('直选|直|单') ?? (direct ? eachRate : null);
  const groupRate = rateFor('组选|组') ?? (group ? eachRate : null);
  if (direct && directRate == null || group && groupRate == null) return null;

  const amount = numbers.length * ((direct ? directRate : 0) + (group ? groupRate : 0)) * lotteryFactor;
  const labels = [direct ? `直${directRate}元` : '', group ? `组${groupRate}元` : ''].filter(Boolean).join(' + ');
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`基础单式归一化：${numbers.length}注 ×（${labels}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateLeadingPlayTailRateBet(text, claimed, lotteryFactor) {
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;

  const firstNumberIndex = text.indexOf(numbers[0]);
  if (firstNumberIndex < 0) return null;
  const leadingPlay = text.slice(0, firstNumberIndex);
  const tailRate = text.match(/(?:\d+\s*注\s*)?(?:各|每(?:注|个)?)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!tailRate) return null;

  const rate = chineseAmount(tailRate[1]) * (['毛', '角'].includes(tailRate[2]) ? 0.1 : 1);
  const both = /(?:直\s*组|组\s*直|单\s*组|一直一组|一单一组)/.test(leadingPlay);
  const direct = /(?:直选|直|单)/.test(leadingPlay);
  const group = /(?:组选|组)/.test(leadingPlay);
  const playCount = both ? 2 : direct || group ? 1 : 0;
  if (!playCount) return null;

  const amount = numbers.length * rate * playCount * lotteryFactor;
  const label = both ? `直${rate}元 + 组${rate}元` : direct ? `直选${rate}元` : `组选${rate}元`;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}注 ×（${label}）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateExplicitDirectGroupMoneyBet(text, claimed, lotteryFactor) {
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;

  const valuePattern = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)';
  // 两种常见顺序都按“每个号码的直选金额 + 组选金额”计算：
  // “十元单十元组”以及“直十元组十元”。
  const moneyBeforePlay = text.match(new RegExp(`${valuePattern}\\s*(?:直|单)\\s*${valuePattern}\\s*组`));
  const playBeforeMoney = text.match(new RegExp(`(?:直|单)\\s*${valuePattern}\\s*组\\s*${valuePattern}`));
  const match = moneyBeforePlay || playBeforeMoney;
  if (!match) return null;

  const directRate = chineseAmount(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
  const groupRate = chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
  const amount = numbers.length * (directRate + groupRate) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}个号码 ×（直选${directRate}元 + 组选${groupRate}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateExplicitEachMoneyBet(text, claimed, lotteryFactor) {
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;

  const readRate = match => {
    if (!match) return null;
    return chineseAmount(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
  };
  const moneyPattern = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)';
  // “单”是直选的同义词。单挑号码后即使紧接“组福”等盘别文字，
  // 也不能把它推断成组选，更不能落入下面的直组选双算规则。
  const singlePickRate = text.match(new RegExp(`(?:各\\s*)?${moneyPattern}\\s*(?:组选|组)?`));
  if (singlePickRate && /单挑/.test(text)) {
    const directRate = chineseAmount(singlePickRate[1]) * (['毛', '角'].includes(singlePickRate[2]) ? 0.1 : 1);
    const amount = numbers.length * directRate * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${numbers.length}个单挑直选号码 × 每注${directRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  // “直组0.5”中的小数不是倍数，而是每个玩法的金额；
  // 倍数必须写“倍”，无单位的整数仍沿用倍数规则。
  const unitlessDecimalBoth = text.match(/(?:直\s*组|组\s*直|单\s*组|直\s*选?\s*组|一直一组|一单一组)\s*各?(\d+\.\d+)(?!\s*(?:倍|毛|角|元|米|块))/);
  if (unitlessDecimalBoth) {
    const bothRate = Number(unitlessDecimalBoth[1]);
    const amount = numbers.length * bothRate * 2 * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${numbers.length}个号码 ×（直${money(bothRate)}元 + 组${money(bothRate)}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  const bothRate = readRate(text.match(new RegExp(`(?:直\\s*组|组\\s*直|单\\s*组|直\\s*选?\\s*组|一直一组|一单一组)\\s*各(?:打)?\\s*${moneyPattern}`)));
  if (bothRate != null) {
    const amount = numbers.length * bothRate * 2 * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${numbers.length}个号码 ×（直${bothRate}元 + 组${bothRate}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }

  const directRate = readRate(text.match(new RegExp(`(?:直选|直(?!\\s*组))\\s*各(?:打)?\\s*${moneyPattern}`)));
  if (directRate != null) {
    const amount = numbers.length * directRate * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${numbers.length}个号码 × 直${directRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }

  const groupRate = readRate(text.match(new RegExp(`(?:组选|组(?![三六]))\\s*各(?:打)?\\s*${moneyPattern}`)));
  if (groupRate != null) {
    const amount = numbers.length * groupRate * lotteryFactor;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`${numbers.length}个号码 × 组${groupRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
  }
  return null;
}

function calculateAllDragGroup3(text, claimed, lotteryFactor) {
  if (/\r?\n/.test(text)) return null;
  const match = text.match(/(?:胆\s*(\d)\s*全托\s*组三|全托\s*组三\s*胆\s*(\d))\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/);
  if (!match) return null;
  const value = chineseAmount(match[3]);
  const stake = match[4] === '倍' ? value * 10 : value * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
  const amount = stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`胆${match[1] || match[2]}全托组三${match[4] === '倍' ? `${value}倍 × 每倍10元` : `固定金额${stake}元`}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateSplitBasicPlayLists(text, claimed, lotteryFactor) {
  const source = text
    .replace(/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*[，,、:：]?\s*/i, '')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .trim();
  const list = '((?:\\d{3}[\\s、，,.。/\\-]+)*\\d{3})';
  const directThenGroup = source.match(new RegExp(`^${list}\\s*(?:一(?:直|单)|(?:直|单)一?)\\s*${list}\\s*一?组$`));
  const groupThenDirect = source.match(new RegExp(`^${list}\\s*一?组\\s*${list}\\s*(?:一(?:直|单)|(?:直|单)一?)$`));
  const match = directThenGroup || groupThenDirect;
  if (!match || lotteryFactor < 1) return null;
  const first = match[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  const second = match[2].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!first.length || !second.length) return null;
  const directNumbers = directThenGroup ? first : second;
  const groupNumbers = directThenGroup ? second : first;
  const amount = (directNumbers.length + groupNumbers.length) * 2 * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`直选${directNumbers.length}注 × 2元 + 组选${groupNumbers.length}注 × 2元${lotteryFactor === 2 ? '，福彩体彩两边' : ''}`] };
}

function calculateAggregateEachGroupBet(text, claimed, lotteryFactor) {
  // “各一组/各一直”表示每个号码对应玩法打一倍；行尾金额是整段金额核对值，
  // 不能把它误当成每注金额。组和直的单倍基础投注额均为2元。
  const play = /各\s*一组/.test(text) ? '组' : /各\s*一直/.test(text) ? '直' : '';
  if (!play || !extractThreeDigitNumbers(text).length) return null;
  const match = text.match(new RegExp(`各\\s*一${play}\\s*(\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)`));
  if (!match) return null;
  const numbers = extractThreeDigitNumbers(text);
  const expected = numbers.length * 2;
  return { amount: Number((expected * lotteryFactor).toFixed(2)), claimed,
    confident: true,
    reasons: [`${numbers.length}注各一${play}=1倍 × 2元/注 = ${money(expected)}元${match ? `；原文${match[1]}${match[2]}作为合计核对` : ''}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function parseUnitDirectGroupWithTrailingSubtotal(text) {
  const body = String(text).replace(/\s*(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  if (/[\r\n]/.test(body)) return null;
  const match = body.match(/^\s*(福彩体彩|福体|福彩\s*3\s*[Dd]|3\s*[Dd]\s*福彩|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排])?\s*((?<!\d)\d{3}(?!\d)(?:[\s、，,。.\/\-+＋×]+\d{3}(?!\d))*)[\s、，,。.\/\-]*(一(?:直|单)一组|一组一(?:直|单))\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*$/i);
  if (!match) return null;
  const numbers = match[2].match(/\d{3}/g) || [];
  if (!numbers.length) return null;
  return { lottery: match[1] || '福', numbers, subtotal: Number(match[4]) * (['毛', '角'].includes(match[5]) ? 0.1 : 1) };
}

function calculateUnitDirectGroupWithTrailingSubtotal(text, claimed, lotteryFactor) {
  const parsed = parseUnitDirectGroupWithTrailingSubtotal(text);
  if (!parsed) return null;
  const amount = parsed.numbers.length * 4 * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed: claimed === '' ? parsed.subtotal : claimed, confident: true,
    reasons: [`${parsed.numbers.length}个号码各一注直选、一注组选，共${amount}元；行尾${parsed.subtotal}元作为本行小计核对，不作为单注金额`] };
}

function calculateDirectGroupWithSingleDigit(text, claimed, lotteryFactor) {
  const countStyle = text.match(/(?:各\s*)?([一二两三四五六七八九十]|(?<!\d)\d{1,2}(?!\d))\s*(?:直|单)\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*组/);
  const reverseStyle = text.match(/组\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*倍?\s*直\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*倍?/);
  const labelledStyle = text.match(/直\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*倍?\s*组\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*倍?/)
    || (reverseStyle ? [reverseStyle[0], reverseStyle[2], reverseStyle[1]] : null);
  const directGroup = countStyle || labelledStyle;
  const singleDigit = text.match(/(?<!\d)(\d)\s*(?:独胆|独|毒[胆但]?)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!directGroup && !singleDigit) return null;

  let amount = 0;
  const reasons = [];
  if (directGroup) {
    const numbers = extractThreeDigitNumbers(text);
    if (!numbers.length) return null;
    const directTimes = numericValue(directGroup[1]);
    const groupTimes = numericValue(directGroup[2]);
    const trailingUnit = !countStyle && labelledStyle
      ? text.slice((labelledStyle.index || 0) + labelledStyle[0].length).match(/^\s*(毛|角|元|米|块)/)
      : null;
    const groupStake = trailingUnit ? groupTimes * (['毛', '角'].includes(trailingUnit[1]) ? 0.1 : 1) : groupTimes * 2;
    const perNumber = directTimes * 2 + groupStake;
    amount += numbers.length * perNumber;
    reasons.push(`${numbers.length}个号码 ×（直选${directTimes * 2}元 + 组选${groupStake}元）`);
  }
  if (singleDigit) {
    const stake = chineseAmount(singleDigit[2]) * (['毛', '角'].includes(singleDigit[3]) ? 0.1 : 1);
    amount += stake;
    reasons.push(`独胆${singleDigit[1]}按明确金额${stake}元`);
  }
  amount *= lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`组合玩法分段计算：${reasons.join('；')}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateCountedDirectGroupLines(text, claimed, lotteryFactor) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  let amount = 0;
  let carriedLotteryFactor = lotteryFactor;
  const details = [];
  const marker = /^(?:福彩体彩|福体|福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i;
  const summary = /(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/;
  const markerFactor = value => /(?:福体|福彩体彩)/i.test(value) ? 2 : 1;
  for (let line of lines) {
    const lotteryMarker = line.match(marker);
    if (/^(?:福彩体彩|福体|福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])$/i.test(line)) {
      carriedLotteryFactor = markerFactor(line);
      continue;
    }
    line = line.replace(summary, '').trim();
    const count = line.match(/(?:([一二两三四五六七八九十]+)|(?<=\s)(\d{1,2}))\s*单\s*(?:([一二两三四五六七八九十]+)|(?<=\s)(\d{1,2}))\s*组/);
    if (!count) return null;
    const numbers = extractThreeDigitNumbers(line);
    const residue = line.replace(marker, '')
      .replace(/(?<!\d)\d{3}(?!\d)/g, ' ')
      .replace(count[0], ' ')
      .replace(/[\s、，,.。/+＋-]/g, '');
    if (!numbers.length || residue) return null;
    const directCount = numericValue(count[1] || count[2]);
    const groupCount = numericValue(count[3] || count[4]);
    const partLotteryFactor = lotteryMarker ? markerFactor(lotteryMarker[0]) : carriedLotteryFactor;
    if (lotteryMarker) carriedLotteryFactor = partLotteryFactor;
    const partAmount = numbers.length * (directCount * 2 + groupCount * 2) * partLotteryFactor;
    amount += partAmount;
    details.push(`${line}=${partAmount}元`);
  }
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`每行按单式注数与组选注数分别计价：${details.join('；')}`] };
}

function calculateCountHeaderWithNumberList(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const value = '([零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const lotteryMatches = [...lines[0].matchAll(new RegExp(lottery, 'gi'))];
  const countMatches = [...lines[0].matchAll(/(\d+)\s*注/g)];
  if (lotteryMatches.length !== 1 || countMatches.length !== 1) return null;
  const playHeader = lines[0].replace(new RegExp(lottery, 'gi'), ' ')
    .replace(/\d+\s*注/g, ' ').replace(/精选|通用|幸运|[✅✔☑\uFE0F]/g, ' ')
    .replace(/[，,、:：!！]/g, ' ').trim();
  const directFirst = playHeader.match(new RegExp(`^${value}\\s*(?:单|直选|直)\\s*${value}\\s*(?:组选|组)\\s*$`));
  const groupFirst = playHeader.match(new RegExp(`^${value}\\s*(?:组选|组)\\s*${value}\\s*(?:单|直选|直)\\s*$`));
  if (!directFirst && !groupFirst) return null;
  const selections = [];
  for (const line of lines.slice(1)) {
    const source = line.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ').trim();
    if (!source) continue;
    if (!/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(source)) return { amount: '', claimed, confident: false,
      reasons: ['注数标题后的内容并非完整三位号码列表，不能跳过异常内容计算。'],
      needs: [`请检查号码或将其他玩法单独录入：${source}`] };
    selections.push(...(source.match(/\d{3}/g) || []));
  }
  const statedCount = Number(countMatches[0][1]);
  if (!selections.length) return null;
  if (selections.length !== statedCount) return { amount: '', claimed, confident: false,
    reasons: [`标题写${statedCount}注，实际列出${selections.length}个三位号码，不能按其中一方推定金额。`],
    needs: ['请核对注数标题或补齐/删除号码后再计算。'] };
  const directTimes = chineseAmount(directFirst ? directFirst[1] : groupFirst[2]);
  const groupTimes = chineseAmount(directFirst ? directFirst[2] : groupFirst[1]);
  const factor = lotteryTargets(lotteryMatches[0][1]).length;
  const amount = statedCount * (directTimes + groupTimes) * 2 * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${lotteryMatches[0][1]}标题${statedCount}注与号码列表一致：直${directTimes}倍 + 组${groupTimes}倍，每注${(directTimes + groupTimes) * 2}元`] };
}

function calculatePositionAndMultiGroupLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line));
  if (lines.length < 2 || !lines.some(line => /百十个/.test(line)) || !lines.some(line => /(?:组三|组六)/.test(line))) return null;
  const marker = /^(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*/i;
  const value = '([零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const positionPattern = new RegExp(`^(\\d{3,10})\\s*百十个\\s*${value}\\s*(毛|角|元|米|块)$`);
  let lottery = '福';
  const parts = [];
  for (const rawLine of lines) {
    const lotteryMatch = rawLine.match(marker);
    if (lotteryMatch) lottery = lotteryMatch[1];
    const line = rawLine.replace(marker, '').trim();
    const position = line.match(positionPattern);
    if (position) {
      const digitCount = new Set(position[1]).size;
      const rate = chineseAmount(position[2]) * (['毛', '角'].includes(position[3]) ? 0.1 : 1);
      const amount = digitCount ** 3 * rate * lotteryTargets(lottery).length;
      parts.push({ detail: `${lottery}${position[1]}百十个${digitCount ** 3}注 × ${rate}元`, amount });
      continue;
    }
    const compound = line.match(/^(\d{4,10})\s*(.+)$/);
    if (compound) {
      let rest = compound[2].replace(/\s+/g, '');
      const groupItems = [];
      while (rest) {
        const item = rest.match(/^(组六|组三)([零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)(毛|角|元|米|块)?/);
        if (!item) break;
        groupItems.push({ play: item[1], amount: chineseAmount(item[2]) * (['毛', '角'].includes(item[3]) ? 0.1 : 1) });
        rest = rest.slice(item[0].length);
      }
      if (groupItems.length && !rest) {
        const amount = groupItems.reduce((total, item) => total + item.amount, 0) * lotteryTargets(lottery).length;
        parts.push({ detail: `${lottery}${compound[1]}${groupItems.map(item => `${item.play}${item.amount}元`).join('、')}`, amount });
        continue;
      }
    }
    const group = calculateBareMultiGroupMoneyBet(`${lottery} ${line}`, '', lotteryTargets(lottery).length);
    if (!group?.confident) return null;
    parts.push({ detail: `${lottery}${line}`, amount: Number(group.amount) });
  }
  const amount = parts.reduce((total, part) => total + part.amount, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`百十个定位与复式逐行计算：${parts.map(part => `${part.detail}=${part.amount}元`).join('；')}`] };
}

function calculateItemizedWildcardMoney(text, claimed) {
  if (!/定位/.test(text)) return null;
  const source = text.replace(/(?:合计|共计|总计|共)\s*[，,:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
  const pattern = /(?<![0-9Xx])([0-9Xx]{3})(?![0-9Xx])\s*[，,：:]?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  const matches = [...source.matchAll(pattern)];
  if (!matches.length || matches.some(match => !/[Xx]/.test(match[1]))) return null;
  const remainder = source.replace(pattern, ' ').replace(/福彩|福|体彩|体|排列三|排三|排|3\s*D|三地|定位/gi, '').replace(/[\s，,。.;；、：:]/g, '');
  if (remainder) return null;
  let amount = 0;
  const details = matches.map(match => {
    const prefix = source.slice(0, match.index);
    const markers = [...prefix.matchAll(/福彩|福|体彩|体|排列三|排三|排|3\s*D|三地/gi)];
    const lottery = markers.length ? lotteryTargets(markers[markers.length - 1][0])[0] : lotteryTargets(source)[0];
    const stake = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
    amount += stake;
    return `${lottery}${match[1].toUpperCase()} ${stake}元`;
  });
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`定位逐项按明确金额相加：${details.join(' + ')}；不重复乘彩票数量`] };
}

function calculateWildcardFixedAmount(text, claimed, lotteryFactor) {
  const normalized = /定位/.test(text) ? text.replace(
    /(?<![0-9Xx])([0-9Xx]{3})(?![0-9Xx])\s*(?:定位\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g,
    (clause, code, value, unit) => /[Xx]/.test(code) ? `${code}=${chineseAmount(value)}${unit}` : clause) : text;
  const selections = [...normalized.matchAll(/(?<![0-9Xx])([0-9Xx]{3})(?![0-9Xx])\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?/g)];
  if (!selections.length) return null;
  const details = selections.map(match => ({
    code: match[1].toUpperCase(),
    amount: Number(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1)
  }));
  const subtotal = details.reduce((sum, item) => sum + item.amount, 0);
  const amount = subtotal * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`X码定位按等号固定金额：${details.map(item => `${item.code}=${money(item.amount)}元`).join(' + ')}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateMultiGroupSingleCompound(text, claimed, lotteryFactor) {
  const parts = [];
  let remainder = text;
  const multiPattern = /((?:\d{4,10}(?:\s+|\s*[、，,]\s*)?)+)\s*(?:组三\s*组六|组六\s*组三)\s*各?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  for (const match of remainder.matchAll(multiPattern)) {
    const sets = match[1].match(/(?<!\d)\d{4,10}(?!\d)/g) || [];
    const rate = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
    if (!sets.length) continue;
    parts.push({ amount: sets.length * rate * 2 * lotteryFactor,
      reason: `${sets.length}组复式号 ×（组三${rate}元 + 组六${rate}元）` });
    remainder = remainder.replace(match[0], ' '.repeat(match[0].length));
  }

  // 一条原文可把双飞、单式直组、纯组选连在一起写。每一段先从剩余原文
  // 中取出并擦除，避免后续玩法把别段号码重复计入。
  const flyPattern = /(?:双飞|双)\s*(\d{2})\s*(?:各\s*)?([一二两三四五六七八九十]|\d+)\s*倍\s*(?:合计\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g;
  for (const match of remainder.matchAll(flyPattern)) {
    const amount = chineseAmount(match[3]) * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    parts.push({ amount: amount * lotteryFactor,
      reason: `双飞${match[1]} ${match[2]}倍，原文明确金额${amount}元` });
    remainder = remainder.replace(match[0], ' '.repeat(match[0].length));
  }

  const directGroupPattern = /((?<!\d)\d{3}(?!\d)(?:[\s、，,。.\-]+\d{3}(?!\d))*)\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*(?:单|直)\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*组/g;
  for (const match of remainder.matchAll(directGroupPattern)) {
    const numbers = match[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
    if (!numbers.length) continue;
    const directTimes = numericValue(match[2]);
    const groupTimes = numericValue(match[3]);
    const amount = numbers.length * (directTimes + groupTimes) * 2 * lotteryFactor;
    parts.push({ amount,
      reason: `${numbers.length}个号码 ×（${directTimes}单${directTimes * 2}元 + ${groupTimes}组${groupTimes * 2}元）` });
    remainder = remainder.replace(match[0], ' '.repeat(match[0].length));
  }

  const groupOnlyPattern = /((?<!\d)\d{3}(?!\d)(?:[\s、，,。.\-]+\d{3}(?!\d))*)\s*各?\s*([一二两三四五六七八九十]|\d{1,2}(?!\d))\s*组(?![三六])/g;
  for (const match of remainder.matchAll(groupOnlyPattern)) {
    const numbers = match[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
    if (!numbers.length) continue;
    const times = numericValue(match[2]);
    parts.push({ amount: numbers.length * times * 2 * lotteryFactor,
      reason: `${numbers.length}个号码各${times}组` });
  }

  if (parts.length < 2) return null;
  const amount = parts.reduce((sum, part) => sum + Number(part.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`复式与单式分别计算：${parts.map(part => part.reason).join('；')}`] };
}

function calculateRecognizedCompoundBet(text, claimed, lotteryFactor) {
  const parts = [];
  let remainder = text;

  const scopedLines = remainder.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const numberLines = scopedLines.filter(line => extractThreeDigitNumbers(line).length);
  if (numberLines.length > 1) {
    const scopedParts = [];
    for (const line of numberLines) {
      const numbers = extractThreeDigitNumbers(line);
      const hasDirect = /(?:单|直)/.test(line);
      const hasGroup = /(?:组(?!三|六)|组选|组六|组三)/.test(line);
      if (hasDirect && hasGroup) {
        const result = calculateDirectGroupWithSingleDigit(line, claimed, lotteryFactor);
        if (!result) { scopedParts.length = 0; break; }
        scopedParts.push(result);
        continue;
      }
      if (hasDirect && !hasGroup) {
        const directCount = line.match(/(?:各\s*)?([一二两三四五六七八九十]|\d{1,2})\s*(?:单|直)(?!组)(?:\s*倍)?(?=\s*(?:福|褔|体|體|福彩|体彩|合计|总计|共计|共|$))/);
        if (!directCount) { scopedParts.length = 0; break; }
        const times = numericValue(directCount[1]);
        scopedParts.push({ amount: numbers.length * times * 2 * lotteryFactor, confident: true,
          reasons: [`本行${numbers.length}个号码 × 直选${times}单 × 每单2元`] });
        continue;
      }
      if (hasGroup && !hasDirect) {
        const groupCount = line.match(/(?:各\s*)?([一二两三四五六七八九十]|\d{1,2})\s*组(?!三|六)(?:\s*倍)?(?=\s*(?:福|褔|体|體|福彩|体彩|合计|总计|共计|共|$))/);
        if (!groupCount) { scopedParts.length = 0; break; }
        const times = numericValue(groupCount[1]);
        scopedParts.push({ amount: numbers.length * times * 2 * lotteryFactor, confident: true,
          reasons: [`本行${numbers.length}个号码 × 组选${times}组 × 每组2元`] });
        continue;
      }
      scopedParts.length = 0;
      break;
    }
    if (scopedParts.length === numberLines.length && scopedParts.length > 1) {
      const amount = scopedParts.reduce((sum, part) => sum + Number(part.amount), 0);
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`按换行分别归属号码和玩法：${scopedParts.map(part => part.reasons.join('')).join('；')}`] };
    }
  }

  // 先取出胆拖复式段，避免其中的“组三/组六”干扰后续单式直组识别。
  const danTuoPattern = /(?:(?:福彩|[福褔]|体彩|[体體])\s*)?胆?\s*\d+\s*拖\s*\d+\s*(?:各|打|按)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)?\s*(?:组六|组三)/g;
  for (const match of remainder.matchAll(danTuoPattern)) {
    const result = calculateDanTuoBet(match[0], claimed, lotteryFactor);
    if (!result) continue;
    parts.push(result);
    remainder = remainder.replace(match[0], ' '.repeat(match[0].length));
  }

  // 再取“号码列表 + N单/直 + N组”的单式段，例如：170-180各三单两组。
  const directGroupPattern = /(?<!\d)\d{3}(?!\d)(?:[-、，,.。\s]+\d{3}(?!\d))+\s*各?\s*[零〇一二两三四五六七八九十\d]+\s*(?:直|单)\s*[零〇一二两三四五六七八九十\d]+\s*组/g;
  for (const match of remainder.matchAll(directGroupPattern)) {
    const result = calculateDirectGroupWithSingleDigit(match[0], claimed, lotteryFactor);
    if (!result) continue;
    parts.push(result);
  }

  if (parts.length < 2) return null;
  const amount = parts.reduce((sum, part) => sum + Number(part.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`组合玩法分别计算：${parts.map(part => part.reasons.join('；')).join('；')}`] };
}

function calculateMixedDirectGroupFlyDan(text, claimed, lotteryFactor) {
  if (!/直组|单组/.test(text) || !/双飞/.test(text) || !/(?:独胆|毒[胆但]?|扣)/.test(text)) return null;
  const directGroup = text.match(/((?:\d{3}[、，,.\s]*)+)\s*(?:直组|单组)\s*(?:各\s*)?(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  const fly = text.match(/双飞\s*([0-9]{2})\s*(?:为|各|打)?\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  const dan = text.match(/(?:独胆|毒[胆但]?|扣)\s*([0-9])\s*(?:为|各|打)?\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!directGroup || !fly || !dan) return null;
  const money = (value, unit) => Number(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const count = extractThreeDigitNumbers(directGroup[1]).length;
  if (!count) return null;
  const directGroupAmount = count * money(directGroup[2], directGroup[3]) * 2;
  const amount = (directGroupAmount + money(fly[2], fly[3]) + money(dan[2], dan[3])) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`直组${count}注 + 双飞${fly[1]} + 独胆${dan[1]}分别计算${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePositionBlocksCompound(text, claimed) {
  const ratedBlocks = [...text.matchAll(/百位?\s*[:：]?\s*(\d+)\s*十位?\s*[:：]?\s*(\d+)\s*个位?\s*[:：]?\s*(\d+)\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g)];
  if (ratedBlocks.length > 1) {
    const remaining = ratedBlocks.reduce((value, block) => value.replace(block[0], ' '), text)
      .replace(/(?:合计|总计|共计|共|合)\s*\d+(?:\.\d+)?/g, ' ');
    if (!/\d/.test(remaining) && !/(飞|组三|组六|独胆|拖)/.test(remaining)) {
      let previousEnd = 0;
      let carriedFactor = 1;
      const amount = ratedBlocks.reduce((sum, block) => {
        const scope = text.slice(previousEnd, block.index);
        const welfare = /福彩|[福褔]|3\s*[Dd]|三\s*[DdBb]|三[弟地]/i.test(scope);
        const sports = /体彩|[体體]|排列三|排三|排家|(?:^|[\s,，.。:：;；])排(?=$|[\s,，.。:：;；\d])/.test(scope);
        if (welfare || sports) carriedFactor = welfare && sports ? 2 : 1;
        previousEnd = block.index + block[0].length;
        const rate = chineseAmount(block[4]) * (block[5] === '倍' ? 2 : ['毛', '角'].includes(block[5]) ? 0.1 : 1);
        return sum + block[1].length * block[2].length * block[3].length * rate * carriedFactor;
      }, 0);
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`${ratedBlocks.length}段百十个位分别组合，按各段金额或倍数计算后相加`] };
    }
  }
  const blocks = [...text.matchAll(/([福褔体體])\s*百位?\s*[:：]?\s*(\d+)\s*十位?\s*[:：]?\s*(\d+)\s*个位?\s*[:：]?\s*(\d+)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g)];
  if (!blocks.length) return null;
  const money = (value, unit) => chineseAmount(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
  let amount = 0;
  for (const block of blocks) amount += block[2].length * block[3].length * block[4].length * money(block[5], block[6]);
  const remaining = blocks.reduce((value, block) => value.replace(block[0], ' '), text).trim();
  if (extractThreeDigitNumbers(remaining).length) {
    const remainder = autoCalculateBet(remaining, true);
    if (!remainder.confident || remainder.amount === '') return null;
    amount += Number(remainder.amount);
  }
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${blocks.length}段定位与其余投注分别计算`] };
}

function calculateChineseExplicitDirectGroupMoney(text, claimed, lotteryFactor) {
  const match = text.match(/([零〇一二两三四五六七八九十百]+)\s*(毛|角|元|米|块)\s*直\s*([零〇一二两三四五六七八九十百]+)\s*(毛|角|元|米|块)\s*组/);
  if (!match) return null;
  const toMoney = (value, unit) => chineseAmount(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;
  const direct = toMoney(match[1], match[2]);
  const group = toMoney(match[3], match[4]);
  const amount = numbers.length * (direct + group) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}注 ×（直${direct}元 + 组${group}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateTrailingDirectGroupMoney(text, claimed, lotteryFactor) {
  const match = text.match(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*(?:直\s*组|组\s*直|单\s*组)/)
    || text.match(/(?:直\s*组|组\s*直|单\s*组)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!match) return null;
  const numbers = extractThreeDigitNumbers(text);
  if (!numbers.length) return null;
  const rate = chineseAmount(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1);
  const amount = numbers.length * rate * 2 * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${numbers.length}注直组各${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePurchaseOrTwoCodeFixedMoney(text, claimed, lotteryFactor) {
  const purchase = text.match(/(?:独胆\s*\d|\d{4,10}\s*组六)\s*买\s*(\d+(?:\.\d+)?)(?:\s*(毛|角|元|米|块))?(?![\d.]|\s*倍)(?=\s*(?:$|[，,；;。\r\n]|合计|共计|总计|共))/);
  const twoCode = text.match(/\d{2}\s*(?:组三两码|两码组三|二码组三)\s*(?:打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  const match = purchase || twoCode;
  if (!match) return null;
  if (twoCode && extractThreeDigitNumbers(text).length) return null;
  const amount = chineseAmount(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${purchase ? '买入' : '两码组三'}按原文固定金额${amount}元`] };
}

function calculateExplicitGroup3And6Money(text, claimed, lotteryFactor) {
  if (extractThreeDigitNumbers(text).length) return null;
  if ((text.match(/组六/g) || []).length !== 1 || (text.match(/组三/g) || []).length !== 1) return null;
  const match = text.match(/\d{4,10}\s*组六\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*组三\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!match) return null;
  const money = (value, unit) => Number(value) * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const sets = normalizedSingleBetNumberSource(text).match(/(?<!\d)\d{4,10}(?!\d)/g) || [];
  const amount = sets.length * (money(match[1], match[2]) + money(match[3], match[4])) * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${sets.length}套完整号码 ×（组六${money(match[1], match[2])}元 + 组三${money(match[3], match[4])}元）`] };
}

function ambiguousOriginalStake(text) {
  text = text.replace(/&#x(?:20|9);|&#(?:32|9);|&nbsp;/gi, ' ');
  // Commas inside a clearly priced selection list are not missing-rate boundaries.
  text = text.replace(/(?:独胆|独|双飞|飞)\s*\d{1,2}(?:\s*[，,、\-]\s*\d{1,2})+\s*各\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角|倍)/g, clause => clause.replace(/[，,]/g, '、'));
  const unrecognizedSegment = text.split(/[；;\r\n]+/).map(segment => segment.trim()).find(segment => {
    const withoutMetadata = segment.replace(/\d+\s*(?:注|期)/g, '')
      .replace(/福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]/gi, '')
      .replace(/(?:合计|总计|共计|一共|共|合)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '');
    if (!/(?<!\d)\d{1,10}(?!\d)/.test(withoutMetadata)) return false;
    if (/^(?:合计|总计|共计|一共|共)/.test(withoutMetadata) || /^\d{4}年/.test(segment)) return false;
    if (/^[\d\s,，.。/、\-—–+＋:：]+$/.test(withoutMetadata)) return false;
    if (/^(\d)\1\1\s*(?:\d+|[一二两三四五六七八九十]+)\s*倍/.test(withoutMetadata)) return false;
    if (/直|单|组|飞|定位|[一二两]定|百位?|十位?|个位?|独胆|胆|扣|毒|对子|跨|拖|复式|复试|转圈|转子|粘边|沾边|豹子|[和合]值|[Xx*×].*[=＝]/.test(withoutMetadata)) return false;
    const unexplained = withoutMetadata.replace(/[\d\s,，.。/、\-—–+＋:：*×Xx=＝()（）零〇一二两三四五六七八九十百元米块毛角倍各每注打合共总计码🈴]/g, '');
    return unexplained.length > 0;
  });
  if (unrecognizedSegment) return `投注段“${unrecognizedSegment}”含号码但没有识别到对应玩法，请补充该段玩法；整条暂不计算或自动录入。`;
  if (/[沾粘]边[^\r\n]*胆\d+倍/.test(text)) return '粘边赖的胆码和阿拉伯倍率连成同一个数字串，无法唯一拆分；请在胆码与倍率之间加空格，或把倍率写在胆码前。';
  const numeral = '(?:[零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)';
  const boundary = '(?![\\d.]|\\s*(?:倍|毛|角|元|米|块))(?=\\s*(?:$|[)）,，;；。\\r\\n]|合计|共计|总计|共))';
  const missingUnitPatterns = [
    new RegExp(`(?:双飞|飞|对子)\\s*(?:各(?:打)?|打)?\\s*[（(]?\\s*${numeral}${boundary}`),
    new RegExp(`(?:\\d\\s*的\\s*胆|(?:独胆|胆|毒[胆但]?|扣)\\s*\\d)\\s*(?:买|[，,])\\s*${numeral}${boundary}`),
    new RegExp(`(?:和值\\s*[大小单双])\\s*[，,]?\\s*${numeral}${boundary}`),
    new RegExp(`(?:百位|十位|个位)\\s*\\d(?:[ \\t]+${numeral}|[（(]\\s*${numeral}|[零〇一二两三四五六七八九十百]*[十百][零〇一二两三四五六七八九十百]*)${boundary}`),
    new RegExp(`组三\\s*(?:两码|二码)\\s*\\d{2}\\s*[零〇一二两三四五六七八九十百]*[十百][零〇一二两三四五六七八九十百]*${boundary}`),
    /\d+\s*注\s*0?\.\d+(?![\d.]|\s*(?:倍|毛|角|元|米|块))/,
    /(?:百位?|十位?|个位?)\s*\d+\s*\/\s*0?\.\d+(?![\d.]|\s*(?:倍|毛|角|元|米|块))/,
    /\d+\s*十\s*\d+(?:\.\d+)?\s*(?:元|米|块)/,
    /(?:组三|组六)[^\r\n]*\d+\s*快/,
    /\d{3}(?:[\s、.]+\d{3})*\s*组\s*\d+(?![\d.]|\s*(?:倍|毛|角|元|米|块))(?=\s*(?:🈴|合计|共计))/
  ];
  if (/胆|组三|组六|定位|飞|对子/.test(text)) {
    missingUnitPatterns.push(new RegExp(`各\\s*\\d+(?![\\d.]|\\s*(?:倍|毛|角|元|米|块))(?=\\s*(?:$|[,，;；。\\r\\n]|合计|共计|总计|共))`));
  }
  const missingDetails = new Set();
  for (const pattern of missingUnitPatterns) {
    for (const match of text.matchAll(new RegExp(pattern.source, 'g'))) {
      if (/快/.test(match[0])) missingDetails.add(`“${match[0]}”中的“快”不是已确认的金额单位，请确认是否为“块”的笔误。`);
      else if (/\d+\s*十\s*\d/.test(match[0])) missingDetails.add(`“${match[0]}”没有明确直、组玩法，请确认“十”是否为“直”的笔误，并分别注明直、组额度。`);
      else missingDetails.add(`“${match[0]}”未写清计价单位，请补充金额单位（元/米/毛/角）或倍数。`);
    }
  }
  if (missingDetails.size) return [...missingDetails].join('\n');
  if (/(?:组三\s*组六|组六\s*组三)\s*(?:🈴|合计|合)\s*\d/.test(text)) return '组三、组六后的合计金额未说明如何分配，请注明两种玩法各多少，或明确各打同一金额。';
  return '';
}

function calculateSharedTrailingMultilineStake(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const summary = lines.findIndex(line => /^(?:合计|总计|共计|一共|共)\s*\d/.test(line));
  const bettingLines = lines.slice(0, summary < 0 ? lines.length : summary);
  if (summary >= 0 && lines.slice(summary).some(line => !/^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))) return null;
  const lotteryPrefix = bettingLines[0]?.match(/^(福彩体彩|福体|福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*/i);
  const lottery = lotteryPrefix ? lotteryPrefix[1] : '';
  if (lotteryPrefix) {
    bettingLines[0] = bettingLines[0].slice(lotteryPrefix[0].length).trim();
    if (!bettingLines[0]) bettingLines.shift();
  }
  if (!lottery || bettingLines.length < 2) return null;
  const final = bettingLines[bettingLines.length - 1];
  const shared = final.match(/各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块|倍)\s*$/);
  if (!shared) return null;
  const plainLines = bettingLines.map((line, index) => index === bettingLines.length - 1
    ? line.slice(0, shared.index).trim() : line);
  const supported = line => /^(?:和值\s*\d{1,2}(?:[ \t、,，.。/\-]+\d{1,2})*|(?:组三|组六)\s*\d{4,10}|\d{4,10}\s*(?:组三|组六)|(?:双?飞)\s*\d{2}(?:[ \t、,，.。/\-]+\d{2})*)$/.test(line);
  if (!plainLines.every(supported)) return null;
  const stake = `各${shared[1]}${shared[2]}`;
  const parts = plainLines.map(line => autoCalculateBet(`${lottery} ${line} ${stake}`, false));
  if (parts.some(part => !part.confident || part.amount === '')) return null;
  const amount = Number(parts.reduce((sum, part) => sum + Number(part.amount), 0).toFixed(2));
  if (claimed === '' || amount !== Number(claimed)) return { amount: '', claimed, confident: false,
    reasons: [claimed === ''
      ? `末尾“${stake}”如共用于前面各行，逐项计算为${amount}元；原文没有合计，无法确认“各”的覆盖范围。`
      : `末尾“${stake}”如共用于前面各行，逐项计算为${amount}元，但与原文合计${claimed}元不符，不能确认额度范围。`],
    needs: ['请确认末尾“各”是否适用于前面每一行，并补明各段额度；未确认前不自动记录。'] };
  return { amount, claimed, confident: true,
    reasons: [`跨行共用末尾额度${stake}：${plainLines.map((line, index) => `${line}=${parts[index].amount}元`).join('；')}`] };
}

function calculateListedPerNoteMoneyBet(text, claimed, lotteryFactor) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const rateIndex = lines.findIndex(line => /^(?:\d+\s*注\s*)?(?:一注|每注|每一注|各)\s*[零〇一二两三四五六七八九十百\d.]+\s*(?:毛|角|元|米|块)$/.test(line));
  if (rateIndex < 1 || lines.slice(rateIndex + 1).some(line => !/^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))) return null;
  const rate = lines[rateIndex].match(/^(?:(\d+)\s*注\s*)?(?:一注|每注|每一注|各)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)$/);
  if (!rate) return null;
  const selection = lines.slice(0, rateIndex).join(' ');
  const plays = selection.match(/直选|组选|直|组/g) || [];
  if (plays.length !== 1 || lotteryFactor < 1) return null;
  const numberList = selection.replace(/福彩|体彩|排列三|排三|福|褔|体|體|排|3\s*[Dd]/gi, ' ')
    .replace(plays[0], ' ').trim();
  if (!/^\d{3}(?:[\s,，、.。/\-]+\d{3})*$/.test(numberList)) return null;
  const numbers = numberList.match(/\d{3}/g) || [];
  if (rate[1] && Number(rate[1]) !== numbers.length) return { amount: '', claimed, confident: false,
    reasons: [`原文标注${rate[1]}注，实际列出${numbers.length}项（重复号码也逐项计入），注数不一致。`],
    needs: ['请核对号码列表或修正标注注数，不能按标注注数反推金额。'] };
  const unitPrice = chineseAmount(rate[2]) * (['毛', '角'].includes(rate[3]) ? 0.1 : 1);
  const amount = Number((numbers.length * unitPrice * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`实际列出${numbers.length}项${plays[0]}（保留重复号码） × 每注${unitPrice}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateTrailingMetadataListBet(text, claimed, lotteryFactor) {
  const compact = text.replace(/\r?\n/g, ' ').trim();
  const leading = compact.match(/^((?:\d{3}(?:[\s、，,.。+＋\-]+|$))+)(.*)$/);
  if (!leading || lotteryFactor < 1) return null;
  const numbers = leading[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  let metadata = leading[2].trim();
  const noteCount = metadata.match(/(?:注\s*(\d+)|(\d+)\s*注)/);
  const playRate = metadata.match(/(组选|直选|组|直|单)\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?/);
  if (!numbers.length || !noteCount || !playRate) return null;
  metadata = metadata
    .replace(noteCount[0], ' ')
    .replace(playRate[0], ' ')
    .replace(/福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd]/gi, ' ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/[\s、，,.。:：;；]+/g, '');
  if (metadata) return null;
  const statedCount = Number(noteCount[1] || noteCount[2]);
  if (statedCount !== numbers.length) return { amount: '', claimed, confident: false,
    reasons: [`原文标注${statedCount}注，实际列出${numbers.length}项（重复号码也逐项计入），注数不一致。`],
    needs: ['请核对号码列表或修正标注注数，不能按标注注数反推金额。'] };
  const unitPrice = chineseAmount(playRate[2]) * (['毛', '角'].includes(playRate[3]) ? 0.1 : 1);
  const amount = Number((numbers.length * unitPrice * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`实际列出${numbers.length}项${/组/.test(playRate[1]) ? '组选' : '直选'}（保留重复号码） × 每注${unitPrice}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateItemizedDanFixedAmounts(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line
    && !/^(?:合计|总计|共计|一共|共|计)\s*\d/.test(line));
  if (!lines.length) return null;
  const pattern = /^(?:(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*[，,、:：]?\s*)?(\d)\s*的?\s*(?:独胆|胆)\s*[，,、:：]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/i;
  const parsed = lines.map(line => line.match(pattern));
  if (parsed.some(match => !match)) return null;
  let inheritedLottery = '';
  let amount = 0;
  const details = [];
  for (const match of parsed) {
    if (match[1]) inheritedLottery = match[1];
    if (!inheritedLottery) return null;
    const factor = lotteryTargets(inheritedLottery).length;
    const value = chineseAmount(match[3]);
    const stake = match[4] === '倍' ? value * 10 : value * (['毛', '角'].includes(match[4]) ? 0.1 : 1);
    amount += stake * factor;
    details.push(`独胆${match[2]} ${stake}元${factor === 2 ? '×两边' : ''}`);
  }
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`逐行独胆固定金额：${details.join(' + ')}`] };
}

function calculateDanWithPostfixedLotteryAmount(text, claimed) {
  const source = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/[，,、:：;；。]+$/, '')
    .trim();
  const lottery = '(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const value = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  const danFirst = source.match(new RegExp(`^(?:独胆|胆)\\s*(\\d)\\s*[，,、:：]?\\s*${lottery}\\s*各(?:打)?\\s*${value}$`, 'i'));
  const lotteryFirst = source.match(new RegExp(`^${lottery}\\s*[，,、:：]?\\s*(?:独胆|胆)\\s*(\\d)\\s*各(?:打)?\\s*${value}$`, 'i'));
  if (!danFirst && !lotteryFirst) return null;
  const lotteryText = danFirst ? danFirst[2] : lotteryFirst[1];
  const digit = danFirst ? danFirst[1] : lotteryFirst[2];
  const amountText = danFirst ? danFirst[3] : lotteryFirst[3];
  const unit = danFirst ? danFirst[4] : lotteryFirst[4];
  const factor = lotteryTargets(lotteryText).length;
  const amountValue = chineseAmount(amountText);
  const stake = unit === '倍' ? amountValue * 10 : amountValue * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const amount = stake * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`独胆${digit} × ${lotteryTargets(lotteryText).join('、')}各${stake}元`] };
}

function calculateOrderedRotorDirectMoney(text, claimed) {
  const targets = lotteryTargets(text);
  if (!targets.length) return null;
  const body = text
    .replace(/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*[，,、:：]?\s*/i, '')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/[，,、:：;；。]+$/, '')
    .trim();
  const codes = '((?:\\d{3}[\\s、，,.。/\\-]+)*\\d{3})';
  const value = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)';
  const patterns = [
    new RegExp(`^转一?圈\\s*(?:直选|直|单)\\s*(?:各)?\\s*${value}\\s*${codes}$`),
    new RegExp(`^${codes}\\s*转一?圈\\s*(?:直选|直|单)\\s*(?:各)?\\s*${value}$`),
    new RegExp(`^转一?圈\\s*${codes}\\s*(?:直选|直|单)\\s*(?:各)?\\s*${value}$`)
  ];
  const matches = patterns.map(pattern => body.match(pattern));
  const patternIndex = matches.findIndex(Boolean);
  if (patternIndex < 0) return null;
  const matched = matches[patternIndex];
  const codeText = patternIndex === 0 ? matched[3] : matched[1];
  const amountText = patternIndex === 0 ? matched[1] : matched[2];
  const unit = patternIndex === 0 ? matched[2] : matched[3];
  const numbers = codeText.match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!numbers.length) return null;
  const rate = chineseAmount(amountText) * (['毛', '角'].includes(unit) ? 0.1 : 1);
  const permutations = numbers.reduce((total, number) => total
    + (new Set(number).size === 3 ? 6 : new Set(number).size === 2 ? 3 : 1), 0);
  const amount = permutations * rate * targets.length;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`转圈直选${permutations}种排列 × 每注${rate}元${targets.length === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePostfixedLotteryNumberGrid(text, claimed) {
  const body = text.replace(/\s*(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = body.match(/^(.*?)(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*([一二两三四五六七八九十]|\d+)\s*(?:直|单)\s*([一二两三四五六七八九十]|\d+)\s*组$/is);
  if (!match) return null;
  const numberText = match[1].trim();
  if (!/^\d{3}(?:[\s、，,.。/+＋\-]+\d{3})*[\s、，,.。/+＋\-]*$/.test(numberText)) return null;
  const numbers = numberText.match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!numbers.length) return null;
  const directTimes = numericValue(match[3]);
  const groupTimes = numericValue(match[4]);
  const factor = lotteryTargets(match[2]).length;
  const amount = numbers.length * (directTimes + groupTimes) * 2 * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`多行号码网格${numbers.length}注 ×（直选${directTimes}倍 + 组选${groupTimes}倍） × 2元${factor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateSharedWildcardMoney(text, claimed, lotteryFactor) {
  const source = text
    .replace(/(?:合计|共计|总计|一共|共|计)\s*[，,:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd]/gi, ' ')
    .trim();
  const match = source.match(/^((?:[0-9Xx]{3}[\s、，,.。/\-]+)*[0-9Xx]{3})\s*(?:两码定位|定位)?\s*各(?:打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)$/);
  if (!match || lotteryFactor < 1) return null;
  const codes = match[1].match(/(?<![0-9Xx])[0-9Xx]{3}(?![0-9Xx])/g) || [];
  if (!codes.length || codes.some(code => (code.match(/[Xx]/g) || []).length !== 1)) return null;
  const stake = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
  const amount = codes.length * stake * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${codes.length}个两码定位（${codes.map(code => code.toUpperCase()).join('、')}） × 每个${stake}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateTrailingClaimAfterExplicitMultiplier(text, claimed) {
  const commaSubtotal = text.match(/^(.*(?:直|单|组|飞|定位|独胆|跨|转圈|豹子|和值)[^,，\r\n]*\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍)\s*[,，]\s*(\d+(?:\.\d+)?)\s*(元|米|块)?$/s);
  if (commaSubtotal) {
    const calculated = autoCalculateBet(commaSubtotal[1].trim(), false);
    if (calculated.confident && calculated.amount !== '') {
      const statedTotal = Number(commaSubtotal[2]);
      return { ...calculated, claimed: statedTotal,
        reasons: [...(calculated.reasons || []), `逗号后的${statedTotal}${commaSubtotal[3] || '元'}作为原文小计核对，不重复计算`] };
    }
  }
  const compact = text.match(/^(.*(?<!\d)\d{3}(?!\d))\s*各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(直选|直|单|组选|组(?!三|六))\s*(\d+(?:\.\d+)?)\s*(元|米|块)$/s);
  if (compact) {
    const play = /组/.test(compact[3]) ? '组' : '直';
    const perPick = numericValue(compact[2]) * 2;
    const calculated = autoCalculateBet(`${compact[1].trim()} ${play}各${perPick}元`, false);
    if (calculated.confident && calculated.amount !== '') {
      const statedTotal = Number(compact[4]);
      return { ...calculated, claimed: statedTotal,
        reasons: [...(calculated.reasons || []), `末尾${statedTotal}${compact[5]}作为原文合计核对，不按每注金额计算`] };
    }
  }
  const match = text.match(/^(.*(?:[零〇一二两三四五六七八九十百\d]+)\s*倍\s*(?:直组|单组|直选|组选|组六|组三|直|单|组))\s*(\d+(?:\.\d+)?)\s*(元|米|块)$/);
  if (!match || !/\d{3}/.test(match[1])) return null;
  const play = '(?:直组|单组|直选|组选|组六|组三|直|单|组)';
  if (new RegExp(`${play}\\s*[零〇一二两三四五六七八九十百\\d]+\\s*倍\\s*${play}$`).test(match[1])) return null;
  const calculated = autoCalculateBet(match[1].trim(), false);
  if (!calculated.confident || calculated.amount === '') return null;
  const statedTotal = Number(match[2]);
  return { ...calculated, claimed: statedTotal,
    reasons: [...(calculated.reasons || []), `末尾${statedTotal}${match[3]}作为原文合计核对，不按每注金额计算`] };
}

function calculateTrailingParentheticalSubtotal(text, claimed) {
  if (/\r?\n/.test(text)) return null;
  const subtotal = text.match(/^(.*)[（(]\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[）)]\s*$/);
  if (!subtotal || !/(?:直|单)[^\r\n]*\d+(?:\.\d+)?\s*(?:元|米|块)[^\r\n]*(?:组|选)[^\r\n]*\d+(?:\.\d+)?\s*(?:元|米|块)/.test(subtotal[1])
    || /(飞|定位|独胆|拖|复式|复试|转圈)/.test(subtotal[1])) return null;
  const result = autoCalculateBet(subtotal[1].trim(), false);
  if (!result.confident || result.amount === '') return null;
  if (Number(result.amount) !== Number(subtotal[2])) return { amount: '', claimed, confident: false, parentheticalSubtotalMismatch: true,
    reasons: [`括号小计${subtotal[2]}元与直组逐项计算的${result.amount}元不一致。`],
    needs: ['请核对括号小计或各玩法金额；未核实前不自动记录。'] };
  return { ...result, claimed, reasons: [...result.reasons, `括号小计${subtotal[2]}元已核对，不重复计入`] };
}

function calculateHouseMarkedNoteCount(text, claimed) {
  const marker = text.match(/(福彩|[福褔]|体彩|[体體])\s*(?:家\s*(\d+)|(\d+)\s*注)(?=\s*(?:直选|直|组选|组|单))/);
  if (!marker) return null;
  const withoutMarker = text.replace(marker[0], marker[1]);
  const actual = extractThreeDigitNumbers(withoutMarker).length;
  const stated = Number(marker[2] || marker[3]);
  if (!actual || actual !== stated) return { amount: '', claimed, confident: false,
    reasons: [`原文“${marker[0]}”标注${stated}注，实际列出${actual}个三位号码；标注注数不是下注号码。`],
    needs: ['请核对实际号码列表和标注注数；不一致时不能自动记录。'] };
  const result = autoCalculateBet(withoutMarker, false);
  if (!result.confident || result.amount === '') return { amount: '', claimed, confident: false,
    reasons: [`已排除“${marker[0]}”中的标注注数，但剩余玩法仍无法可靠计算。`, ...(result.reasons || [])],
    needs: result.needs?.length ? result.needs : ['请补充该号码列表的具体玩法和每注金额或倍数。'] };
  return { ...result, claimed,
    reasons: [...result.reasons, `“${marker[0]}”仅用于核对注数，不作为投注号码`] };
}

function calculateCompleteIndependentLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const lotteryMarker = /^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])$/i;
  const lotteryPrefix = /^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|排|3\s*[Dd])/i;
  const summary = /^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const play = /直选|直组|直选|直|组选|组六|组三|组|双?飞|独胆|胆|和值|定位|百位|十位|个位/;
  const stake = /(?:\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(?:倍|毛|角|元|米|块|直|组)|(?:直|组)\s*[零〇一二两三四五六七八九十百]+/;
  const bettingLines = lines.filter(line => !lotteryMarker.test(line) && !summary.test(line));
  // 行内另有小计或复合段时，交给既有复合解析器；逐行捷径只处理完整的独立投注行。
  if (bettingLines.length < 2 || !bettingLines.every(line => play.test(line) && stake.test(line) && !/(?:合计|总计|共计|一共|共)\s*\d/.test(line))) return null;
  let carriedLottery = '';
  const parts = [];
  for (const line of lines) {
    if (lotteryMarker.test(line)) {
      carriedLottery = line;
      continue;
    }
    if (summary.test(line)) continue;
    if (!play.test(line) || !stake.test(line)) return null;
    const explicitLottery = line.match(lotteryPrefix);
    if (explicitLottery) carriedLottery = explicitLottery[0];
    if (!carriedLottery) return null;
    const result = autoCalculateBet(explicitLottery ? line : `${carriedLottery} ${line}`, false);
    if (!result.confident || result.amount === '') return { amount: '', claimed, confident: false,
      reasons: [`投注段“${line}”不能独立可靠计算，整条不按部分金额记录。`, ...(result.reasons || [])],
      needs: result.needs?.length ? result.needs : [`请核对“${line}”的玩法、号码和额度。`] };
    parts.push({ line, result });
  }
  const amount = Number(parts.reduce((sum, part) => sum + Number(part.result.amount), 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`按换行分段计算：${parts.map(part => `${part.line}=${part.result.amount}元`).join('；')}`] };
}

function calculateBlankLineCompoundBets(text, claimed) {
  if (/(?:和值|跨度|豹子)/.test(text)
    || !/(?:百位定|十位定|个位定)/.test(text)
    || !/双飞/.test(text)) return null;
  const groups = text.split(/\r?\n\s*\r?\n/).map(group => group.trim()).filter(Boolean);
  if (groups.length < 2) return null;
  const summary = /^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const lotteryMarker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|福|褔|体|體|排/g;
  const lotteryToken = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|福|褔|体|體|排/;
  let carriedLottery = '';
  const parts = [];
  for (const group of groups) {
    const lines = group.split(/\r?\n/).map(line => line.trim().replace(/[，,；;]+$/g, '')).filter(line => line && !summary.test(line));
    if (!lines.length) continue;
    const markers = group.match(lotteryMarker);
    if (markers?.length) carriedLottery = markers.at(-1);
    const scoped = value => lotteryToken.test(value) ? value : `${carriedLottery} ${value}`;
    const individual = lines.map(line => autoCalculateBet(scoped(line), false));
    let amount;
    let detail;
    if (individual.length > 1 && individual.every(result => result.confident && result.amount !== '')) {
      amount = individual.reduce((sum, result) => sum + Number(result.amount), 0);
      detail = lines.map((line, index) => `${line}=${individual[index].amount}元`).join('；');
    } else {
      const whole = autoCalculateBet(scoped(lines.join('\n')), false);
      if (!whole.confident || whole.amount === '') return null;
      amount = Number(whole.amount);
      detail = `${lines.join(' / ')}=${amount}元`;
    }
    parts.push({ amount, detail });
  }
  if (parts.length < 2) return null;
  return { amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`空行分段逐项计算：${parts.map(part => part.detail).join('；')}`] };
}

function calculateMixedSpecialMultilineBets(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const summary = /^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const bettingLines = lines.filter(line => !summary.test(line));
  if (bettingLines.length < 3
    || !bettingLines.some(line => /(?:组六|组三|胆\s*\d+\s*拖)/.test(line))
    || !bettingLines.some(line => /(?:一|1)(?:直|单)(?:一|1)组|豹子/.test(line))) return null;
  const lotteryMarker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|福|褔|体|體|排/g;
  let carriedLottery = '';
  const parts = [];
  for (const rawLine of bettingLines) {
    const markers = rawLine.match(lotteryMarker);
    if (markers?.length) carriedLottery = markers.at(-1);
    if (!carriedLottery) return null;
    const line = rawLine.replace(lotteryMarker, '').trim();
    const directGroup = line.match(/^((?:\d{3}[\s、，,.。/\-]+)*\d{3})(?:一|1)(?:直|单)(?:一|1)组$/);
    let result;
    if (directGroup) {
      const numbers = directGroup[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
      if (!numbers.length) return null;
      const factor = lotteryTargets(carriedLottery).length;
      result = { amount: numbers.length * 4 * factor, confident: true,
        reasons: [`${numbers.length}注 ×（直2元 + 组2元）`] };
    } else {
      result = autoCalculateBet(`${carriedLottery} ${line}`, false);
    }
    if (!result.confident || result.amount === '') return null;
    parts.push({ line: rawLine, result });
  }
  const amount = Number(parts.reduce((sum, part) => sum + Number(part.result.amount), 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`混合玩法逐行计算：${parts.map(part => `${part.line}=${part.result.amount}元`).join('；')}`] };
}

function calculateStructuredGroupAndTwoCodeBlocks(text, claimed, lotteryFactor) {
  const lines = text.split(/\r?\n/).map(line => line.trim().replace(/[。，，；;]+$/g, '')).filter(Boolean);
  if (lines.length < 5 || !/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])?\s*组选$/i.test(lines[0])) return null;
  const groupSubtotalIndex = lines.findIndex((line, index) => index > 0 && (
    /^共?\s*\d+\s*注\s*(?:合|共|计|合计)?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)
    || /^各\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)?\s*(?:合|合计|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)
  ));
  if (groupSubtotalIndex < 2) return null;
  const groupNumbers = lines.slice(1, groupSubtotalIndex).flatMap(line => line.match(/(?<!\d)\d{3}(?!\d)/g) || []);
  const groupResidue = lines.slice(1, groupSubtotalIndex).join(' ')
    .replace(/(?<!\d)\d{3}(?!\d)/g, ' ')
    .replace(/[\s+＋、，,.。\-]+/g, '');
  if (!groupNumbers.length || groupResidue) return null;
  const groupSubtotal = lines[groupSubtotalIndex].match(/^共?\s*(\d+)\s*注\s*(?:合|共|计|合计)?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  const pricedGroupSubtotal = lines[groupSubtotalIndex].match(/^各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*(?:合|合计|共|计)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  const groupRate = pricedGroupSubtotal
    ? chineseAmount(pricedGroupSubtotal[1]) * (['毛', '角'].includes(pricedGroupSubtotal[2]) ? 0.1 : 1)
    : 2;
  const groupAmount = groupNumbers.length * groupRate * lotteryFactor;
  if (groupSubtotal && (Number(groupSubtotal[1]) !== groupNumbers.length || Number(groupSubtotal[2]) !== groupAmount)) return null;
  if (pricedGroupSubtotal && Number(pricedGroupSubtotal[3]) !== groupAmount) return null;
  let amount = groupAmount;
  const details = [`组选${groupNumbers.length}注=${groupAmount}元`];
  let index = groupSubtotalIndex + 1;
  while (index < lines.length) {
    if (/^(?:总合计|总计|合计|共计)(?:款)?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines[index])) {
      index += 1;
      continue;
    }
    const fly = lines[index].match(/^(?:组六\s*)?(?:双飞|飞)\s*((?:\d{2}[\s/、，,.。+＋\-]*)+)$/);
    const group3 = lines[index].match(/^(?:组三\s*(?:两码|二码)|(?:两码|二码)\s*组三)\s*((?:\d{2}[\s/、，,.。+＋\-]*)+)$/);
    if (!fly && !group3 || index + 1 >= lines.length) return null;
    const subtotal = lines[index + 1].match(/^(?:合|共|计|合计|共计)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
    if (!subtotal) return null;
    const pairs = (fly?.[1] || group3?.[1]).match(/\d{2}/g) || [];
    const sectionAmount = pairs.length * 10 * lotteryFactor;
    if (!pairs.length || Number(subtotal[1]) !== sectionAmount) return null;
    amount += sectionAmount;
    details.push(`${fly ? '双飞' : '两码组三'}${pairs.length}组=${sectionAmount}元`);
    index += 2;
  }
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`按玩法区块计算：${details.join('；')}`] };
}

function calculateListedGroupThreeDirectTotal(text, claimed) {
  const match = text.trim().match(/^(?:(福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])\s*)?(\d{3})[\s、，,.。]+(\d{3})[\s、，,.。]+(\d{3})\s*(?:直选|直)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/i);
  if (!match) return null;
  const numbers = match.slice(2, 5);
  const signature = numbers[0].split('').sort().join('');
  if (new Set(numbers).size !== 3 || new Set(signature).size !== 2 || !numbers.every(number => number.split('').sort().join('') === signature)) return null;
  return { amount: Number(match[5]), claimed, confident: true,
    reasons: [`组三三个不同排列未写“各”的直选金额按整行合计：${numbers.join('、')}共${match[5]}元`] };
}

function calculateTrailingLotteryBlocks(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const marker = /^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])$/i;
  if (!lines.length || /^(?:福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])/i.test(lines[0]) || !lines.some(line => marker.test(line))) return null;
  const parts = [];
  let pending = [];
  for (const line of lines) {
    const lottery = line.match(marker);
    if (lottery) {
      if (!pending.length) return null;
      const prefix = lottery[1] === '排' ? '体' : lottery[1];
      const result = autoCalculateBet(`${prefix}\n${pending.join('\n')}`);
      if (!result.confident || result.amount === '') return { ...result, claimed };
      parts.push({ lottery: prefix, amount: Number(result.amount), reasons: result.reasons });
      pending = [];
    } else if (!/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) pending.push(line);
  }
  if (pending.length && parts.length) return { amount: '', claimed, confident: false, reasons: ['段尾彩票分段后仍有未归属的投注，请补充彩票类型。'] };
  if (!parts.length) return null;
  return { amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: parts.map(part => `段尾${part.lottery}归属前面投注：${part.amount}元；${part.reasons.join('；')}`) };
}

function calculateTrailingLotteryMultiline(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const trailing = lines.at(-1).match(/^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*(?:(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/i);
  if (!trailing || !/(?:合计|总计|共计|一共|共|计)\s*\d/.test(lines.at(-1))) return null;
  const lottery = trailing[1];
  const parts = lines.slice(0, -1).map(line => ({ line, result: autoCalculateBet(`${lottery} ${line}`, false) }));
  const failed = parts.find(part => !part.result.confident || part.result.amount === '');
  if (failed) return { amount: '', claimed, confident: false,
    reasons: [`末行彩票已识别为${lottery}，但投注段“${failed.line}”无法可靠计算，整条不按部分金额记录。`, ...(failed.result.reasons || [])],
    needs: failed.result.needs?.length ? failed.result.needs : [`请核对“${failed.line}”的玩法和额度。`] };
  const amount = Number(parts.reduce((sum, part) => sum + Number(part.result.amount), 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`末行${lottery}应用到前面各段：${parts.map(part => `${part.line}=${part.result.amount}元`).join('；')}`] };
}

function calculateSharedDirectGroupRatesByLotteryLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const tail = lines.at(-1).match(/^(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*(?:组选|组)\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*(?:合|合计|总计|共计|一共|共|计)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  if (!tail || (!tail[2] && !tail[1].includes('.')) || (!tail[4] && !tail[3].includes('.'))) return null;
  const directRate = Number(tail[1]) * (['毛', '角'].includes(tail[2]) ? 0.1 : 1);
  const groupRate = Number(tail[3]) * (['毛', '角'].includes(tail[4]) ? 0.1 : 1);
  let carriedLottery = '';
  let amount = 0;
  const details = [];
  for (const line of lines.slice(0, -1)) {
    const marker = line.match(/^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*/i);
    if (marker) carriedLottery = marker[1];
    if (!carriedLottery) return null;
    const numberText = marker ? line.slice(marker[0].length).trim() : line;
    if (!/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(numberText)) return null;
    const numbers = numberText.match(/(?<!\d)\d{3}(?!\d)/g) || [];
    const factor = lotteryTargets(carriedLottery).length;
    amount += numbers.length * (directRate + groupRate) * factor;
    details.push(`${carriedLottery}${numbers.length}注`);
  }
  return { amount: Number(amount.toFixed(2)), claimed: Number(tail[5]), confident: true,
    reasons: [`按各行彩票归属计算：${details.join('；')}；每注直${directRate}元+组${groupRate}元`] };
}

function calculateSharedMultiGroupMultiplierByLotteryLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const tail = lines.at(-1).match(/^(组三|组六)\s*(?:各|打)?\s*([一二两三四五六七八九十]|\d+)\s*倍\s*[。，,;；]?\s*(\d+(?:\.\d+)?)\s*(元|米|块)$/);
  if (!tail) return null;
  const times = numericValue(tail[2]);
  let carriedLottery = '';
  let amount = 0;
  let setCount = 0;
  const details = [];
  for (const line of lines.slice(0, -1)) {
    const marker = line.match(/^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*/i);
    if (marker) carriedLottery = marker[1];
    if (!carriedLottery) return null;
    const numberText = marker ? line.slice(marker[0].length).trim() : line;
    if (!/^\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*[\s、，,.。/\-]*$/.test(numberText)) return null;
    const sets = numberText.match(/(?<!\d)\d{4,10}(?!\d)/g) || [];
    const factor = lotteryTargets(carriedLottery).length;
    amount += sets.length * times * 10 * factor;
    setCount += sets.length * factor;
    details.push(`${carriedLottery}${sets.length}组`);
  }
  if (!setCount) return null;
  return { amount: Number(amount.toFixed(2)), claimed: Number(tail[3]), confident: true,
    reasons: [`按各行彩票归属计算：${details.join('；')}；${tail[1]}共${setCount}组 × ${times}倍 × 10元`] };
}

function calculateMultiPairPositionBet(text, claimed, lotteryFactor) {
  if (!/[两二]码\s*(?:定位|定)/.test(text)) return null;
  const remainder = text
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:毛|角|元|米|块)?/g, '')
    .replace(/(?:各|每组|每注)\s*(?:记|打|买)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)/g, '')
    .replace(/[两二]码\s*(?:定位|定)|(?:百位?|十位?|个位?)\s*[:：]?\s*\d+/g, '')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福体]/g, '')
    .replace(/[\s,，、。;；:：]/g, '');
  if (remainder) return null;
  const positions = [...text.matchAll(/(百位?|十位?|个位?)\s*[:：]?\s*(\d+)/g)]
    .map(match => ({ name: match[1][0], label: match[1], values: match[2] }));
  if (positions.length < 2 || positions.length % 2 !== 0) return null;
  const pairs = [];
  for (let index = 0; index < positions.length; index += 2) {
    const pair = positions.slice(index, index + 2);
    if (pair[0].name === pair[1].name) return null;
    const combinations = pair.reduce((total, position) => total * new Set(position.values).size, 1);
    pairs.push({ pair, combinations });
  }
  const rateMatch = text.match(/(?:各|每组|每注)\s*(?:记|打|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (!rateMatch) return null;
  const rate = chineseAmount(rateMatch[1]) * (['毛', '角'].includes(rateMatch[2]) ? 0.1 : 1);
  const totalCombinations = pairs.reduce((sum, pair) => sum + pair.combinations, 0);
  const amount = totalCombinations * rate * lotteryFactor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`两码定位${pairs.length}组，共${totalCombinations}注 × 每组${rate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculatePerLineMultiplierSingles(text, claimed, lotteryFactor) {
  const lines = text.split(/\r?\n/).map(line => line.trim().replace(/[。，，；;]+$/g, '')).filter(Boolean);
  if (lines.length < 3) return null;
  if (lines.slice(1).some(line => /双飞|飞|两码|二码|定位|独胆|胆拖|和值|跨度/.test(line))) return null;
  const header = lines[0].match(/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*(直选|直|单|组选|组)$/i);
  if (!header) return null;
  const play = /组/.test(header[1]) ? '组' : '直';
  const sharedTail = lines.at(-1).match(/^(\d{3})\s*各?\s*打?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(直选|直|单|组选|组)\s*(?:(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/);
  if (sharedTail && lines.slice(1, -1).every(line => /^\d{3}$/.test(line))) {
    const tailPlay = /组/.test(sharedTail[3]) ? '组' : '直';
    const times = numericValue(sharedTail[2]);
    if (tailPlay === play && Number.isFinite(times) && times > 0) {
      const numbers = [...lines.slice(1, -1), sharedTail[1]];
      const amount = numbers.length * times * 2 * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`${numbers.length}个${play}选号码 × ${times}倍 × 2元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  const items = [];
  for (const line of lines.slice(1)) {
    if (/^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    if (new RegExp(`^(?:都是|全部|全是)\\s*(?:${play === '直' ? '直选|直|单' : '组选|组'})$`).test(line)) continue;
    const item = line.match(/^((?:\d{3}[\s、，,.。+＋\-]+)*\d{3})\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍\s*(直选|直|单|组选|组)?$/);
    if (!item || (item[3] && (/组/.test(item[3]) ? '组' : '直') !== play)) return {
      amount: '', claimed, confident: false,
      reasons: [`逐行${play}选倍率中存在无法归属的内容“${line}”，不能按同一个倍率计算所有号码。`],
      needs: [`请核对“${line}”对应的号码、玩法和倍数。`]
    };
    const times = numericValue(item[2]);
    if (!Number.isFinite(times) || times <= 0) return { amount: '', claimed, confident: false,
      reasons: [`“${line}”的倍数无效。`], needs: ['请填写大于零的明确倍数。'] };
    const numbers = item[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
    items.push(...numbers.map(number => ({ number, times })));
  }
  if (!items.length) return null;
  const amount = Number((items.reduce((sum, item) => sum + item.times * 2, 0) * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`逐行${play}选按各自倍数计算：${items.map(item => `${item.number} ${item.times}倍×2元`).join(' + ')}${lotteryFactor === 2 ? '，福彩体彩两边' : ''}`] };
}

function parseLeadingSinglePriceWithSubtotal(text) {
  // “097.680.一元直8元”：点号仅分号码，前置单价用于逐注计算，
  // 玩法后的金额是整段小计，不能再当作每注单价。
  const match = text.match(/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*[:：]?\s*((?:\d{3}[\s.。、,，\-]+)*\d{3})[\s.。、,，\-]*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*(直选|直|单|组选|组)\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*$/i);
  if (!match) return null;
  const numbers = match[1].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!numbers.length) return null;
  const unitPrice = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
  return { numbers, unitPrice, group: /组/.test(match[4]), claimed: Number(match[5]) };
}

function calculateLeadingSinglePriceWithSubtotal(text, lotteryFactor) {
  const parsed = parseLeadingSinglePriceWithSubtotal(text);
  if (!parsed) return null;
  const { numbers, unitPrice, group, claimed } = parsed;
  const amount = Number((numbers.length * unitPrice * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`实际列出${numbers.length}注${group ? '组选' : '直选'} × 每注${unitPrice}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}；尾部${claimed}元只用于核对小计`] };
}

function parseNamedLeopardSingles(text) {
  if (!/豹子/.test(text) || /全包/.test(text)) return null;
  const normalized = normalizeChineseClaimedTotals(text);
  const markers = normalized.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (markers.length > 1) return null;
  const source = normalized
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .replace(/豹子|各打|各|打|记|买/g, ' ');
  const ratePattern = /([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g;
  const rates = [...source.matchAll(ratePattern)];
  if (rates.length !== 1) return null;
  const selection = source.replace(ratePattern, ' ');
  const numbers = selection.match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!numbers.length || numbers.some(number => new Set(number).size !== 1)
    || /[^\s、，,.。;；:：/\-]/.test(selection.replace(/(?<!\d)\d{3}(?!\d)/g, ''))) return null;
  const stake = chineseAmount(rates[0][1]) * (rates[0][2] === '倍' ? 2 : /毛|角/.test(rates[0][2]) ? 0.1 : 1);
  return { numbers, stake };
}

function calculateBareSingleDoubleFixedAmount(text, claimed) {
  const match = text.match(/^\s*(?:福彩|[福褔]|体彩|[体體]|排列三|排三|排家|排|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*[，,、:：]?\s*(单|双)\s*[，,、:：]?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*$/i);
  if (!match) return null;
  const amount = chineseAmount(match[2]) * (['毛', '角'].includes(match[3]) ? 0.1 : 1);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`“${match[1]}${match[2]}${match[3] || ''}”按整条固定金额${amount}元计入`] };
}

function calculateImplicitSingleDigitDan(text, claimed, lotteryFactor) {
  // 单独的一位选码即独胆；只在整段只有这一个选码且写明下注额/倍数时启用。
  // “买70”是70元，明确写“倍”才按独胆每倍10元换算。
  const withoutClaim = text.replace(/\s*(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = withoutClaim.match(/^(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd]|三\s*[DdBb]|三[弟地])\s*[:：]?\s*([0-9](?![0-9])(?:[\s、，,./-]+[0-9](?![0-9]))*)\s*(买|各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/i);
  if (!match || (!match[2] && !match[4])) return null;
  const digits = match[1].match(/\d/g) || [];
  if (digits.length > 1 && match[2] !== '各') return null;
  if (!match[4] && match[2] !== '买' && match[2] !== '各') return null;
  const value = chineseAmount(match[3]);
  const stake = value * (match[4] === '倍' ? 10 : ['毛', '角'].includes(match[4]) ? 0.1 : 1);
  const amount = Number((stake * digits.length * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`一位选码${digits.join('、')}按${digits.length}个独胆计算：${match[4] === '倍' ? `各${value}倍 × 每倍10元` : `各${stake}元`}${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateHangingDanBet(text, claimed, lotteryFactor) {
  // “吊5.0.2个50”即三个独立独胆各50元；点号是胆码分隔符，不是小数。
  const body = text.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = body.match(/^(?:(?:福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排家|3\s*[Dd])\s*[:：]?\s*)?(?:胆\s*吊|吊(?:\s*胆)?)\s*([0-9](?:\s*[.。/、，,\-\s]+\s*[0-9])+)(?:\s*(?:个|各)(?:打)?)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/i);
  if (!match) return null;
  const digits = match[1].match(/\d/g) || [];
  const value = chineseAmount(match[2]);
  // 无单位的小额可能是倍数也可能是金额，不能用原文合计倒推。
  if (!match[3] && value < 10) return null;
  const each = value * (match[3] === '倍' ? 10 : ['毛', '角'].includes(match[3]) ? 0.1 : 1);
  const amount = Number((digits.length * each * lotteryFactor).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`“吊”按独胆：${digits.join('、')}共${digits.length}个胆码 × 每个${each}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

function calculateExclamationCompound(text, claimed) {
  const segments = text.split(/[！!]+/).map(part => part.trim()).filter(Boolean);
  if (segments.length < 2) return null;
  let prefix = lotteryTargets(text).map(target => target === '福彩' ? '福' : '体').join('');
  const parts = [];
  for (const segment of segments) {
    if (/^(?:总合计|合计|总计|共计|一共|共)(?:款)?\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(segment)) continue;
    if (/福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd]/i.test(segment)) {
      prefix = lotteryTargets(segment).map(target => target === '福彩' ? '福' : '体').join('');
    }
    if (/^(?:福彩|福|体彩|体|排列三|排三|3\s*[Dd])$/i.test(segment)) continue;
    const result = autoCalculateBet(`${prefix} ${segment}`);
    if (!result.confident || result.amount === '') {
      return { amount: '', claimed, confident: false,
        reasons: [`“${segment}”无法可靠计算，不能只记录其他分段。`], needs: result.needs || result.reasons };
    }
    parts.push({ segment, amount: Number(result.amount) });
  }
  if (!parts.length) return null;
  return { amount: Number(parts.reduce((total, part) => total + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`逐段计算：${parts.map(part => `${part.segment} = ${part.amount}元`).join('；')}`] };
}

function parseSharedMixedGroupRates(text) {
  const lines = normalizeChineseClaimedTotals(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  while (lines.length && /^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1))) lines.pop();
  const inlineTail = (lines.at(-1) || '').match(/^(\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*)\s*((?:组三|组六).+)$/);
  if (inlineTail) lines.splice(lines.length - 1, 1, inlineTail[1], inlineTail[2]);
  const tail = lines.at(-1) || '';
  const ratePattern = /(组三|组六)\s*(?:各打|各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/g;
  const rates = [...tail.matchAll(ratePattern)];
  if (rates.length !== 2 || new Set(rates.map(rate => rate[1])).size !== 2
    || /[^\s、，,。;；]/.test(tail.replace(ratePattern, ''))) return null;
  let lottery = '';
  const parts = [];
  const marker = /^(?:(?:福彩体彩|福体|福彩|褔|福|体彩|體|体|排列三|排三|排|3\s*[Dd])\s*)+/i;
  for (const line of lines.slice(0, -1)) {
    const prefix = line.match(marker);
    if (prefix) lottery = prefix[0];
    const selection = prefix ? line.slice(prefix[0].length).trim() : line;
    if (!lottery) return null;
    if (!selection && prefix) continue;
    if (!/^\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*[\s、，,.。/\-]*$/.test(selection)) return null;
    const result = calculateMultiGroupBet(`${selection} ${tail}`, '', lotteryTargets(lottery).length);
    if (!result?.confident) return null;
    parts.push({ selection, lottery: lottery.trim(), amount: result.amount });
  }
  if (!parts.length) return null;
  return { parts, rates: rates.map(rate => ({ label: rate[1], stake: chineseAmount(rate[2]) * (rate[3] === '倍' ? 10 : /毛|角/.test(rate[3]) ? 0.1 : 1) })) };
}

function calculateSharedMixedGroupRates(text, claimed) {
  const parsed = parseSharedMixedGroupRates(text);
  if (!parsed) return null;
  const { parts } = parsed;
  return { amount: Number(parts.reduce((total, part) => total + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`前面所有选码共用末行两种玩法，倍率与金额分别计算：${parts.map(part => `${part.lottery}${part.selection}=${part.amount}元`).join('；')}`] };
}

function calculateTrailingGroupMultiplierLists(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const summary = lines.findIndex(line => /^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d/.test(line));
  const bettingLines = lines.slice(0, summary < 0 ? lines.length : summary);
  if (bettingLines.length < 3 || (summary >= 0 && lines.slice(summary).some(line => !/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)))) return null;
  const tail = bettingLines.at(-1).match(/^(组六|组三)\s*([零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍$/);
  if (!tail) return null;
  const marker = /福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd]/gi;
  const prefixes = [...bettingLines[0].matchAll(marker)].map(match => match[0]);
  if (!prefixes.length) return null;
  const lottery = lotteryTargets(prefixes.join('')).includes('体彩') ? '体' : '福';
  bettingLines[0] = bettingLines[0].replace(marker, '').trim();
  const selections = bettingLines.slice(0, -1);
  if (!selections.every(line => /^\d{3,10}$/.test(line) && new Set(line).size === line.length)) return null;
  const times = chineseAmount(tail[2]);
  const stake = times * 2;
  const parts = selections.map(selection => {
    const count = tail[1] === '组六'
      ? selection.length * (selection.length - 1) * (selection.length - 2) / 6
      : selection.length * (selection.length - 1);
    return { selection, count, amount: count * stake };
  });
  const amount = Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2));
  if (claimed !== '' && amount !== Number(claimed)) return { amount: '', claimed, confident: false,
    reasons: [`末行“${tail[1]}${times}倍”共用于前面${selections.length}组号码，逐项计算为${amount}元，但与原文合计${claimed}元不符。`],
    needs: ['请核对末行玩法倍率或原文合计；不一致时不自动记录。'] };
  return { amount, claimed, confident: true,
    reasons: [`跨行号码共用末行${tail[1]}${times}倍：${parts.map(part => `${part.selection}${part.count}注=${part.amount}元`).join('；')}`] };
}

function calculateExclamationHeaderNumbers(text, claimed) {
  if (!/[！!]/.test(text)) return null;
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const play = '(直组|单组|一直一组|一单一组|直选|直|组选|组)';
  const value = '([零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const pattern = new RegExp(`${lottery}\\s*${play}\\s*${value}\\s*倍\\s*[！!]\\s*(\\d{3})(?!\\d)`, 'gi');
  const matches = [...text.matchAll(pattern)];
  if (!matches.length) return null;
  const residue = text.replace(pattern, ' ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/[\s、，,.。/\-;；:：！!]+/g, '');
  if (residue) return null;
  const parts = matches.map(match => ({
    source: `${match[1]} ${match[4]} ${match[2]}${match[3]}倍`,
    result: autoCalculateBet(`${match[1]} ${match[4]} ${match[2]}${match[3]}倍`, false)
  }));
  if (parts.some(part => !part.result.confident || part.result.amount === '')) return null;
  const amount = parts.reduce((total, part) => total + Number(part.result.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`玩法标题与感叹号后号码分别配对：${parts.map(part => `${part.source}=${part.result.amount}元`).join('；')}`] };
}

function calculateSharedBasicHeaderLists(text, claimed) {
  if (/组三|组六|沾边|粘边/.test(text)) return null;
  const lines = normalizeStatedArithmeticTotals(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const headerPattern = /^(?:(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*[,，:：]?\s*)?(直选|组选|直|组)\s*(?:各|每注)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/;
  const lotteryPattern = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*[,，:：]?$/;
  const first = lines.find(line => !lotteryPattern.test(line));
  if (!first || !headerPattern.test(first)) return null;
  let lottery = '福';
  let active = null;
  const groups = [];
  for (const line of lines) {
    const lotteryOnly = line.match(lotteryPattern);
    if (lotteryOnly) { lottery = lotteryOnly[1]; active = null; continue; }
    const header = line.match(headerPattern);
    if (header) {
      lottery = header[1] || lottery;
      const stake = chineseAmount(header[3]) * (header[4] === '倍' ? 2 : ['毛', '角'].includes(header[4]) ? 0.1 : 1);
      active = { lottery, play: header[2], stake, count: 0 };
      groups.push(active);
      continue;
    }
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    if (/^\d{3}(?:[\s,，、.。\/\-]+\d{3})*[\s,，、.。\/\-]*$/.test(line) && active) {
      active.count += (line.match(/\d{3}/g) || []).length;
      continue;
    }
    if (/直|组|飞|定位|胆|跨度|和值|豹子/.test(line)) return null;
    return { amount: '', claimed, confident: false, reasons: [`共享玩法标题下的“${line}”无法确定归属，不能只计算前面的号码。`], needs: ['请核对号码或为新一段补充玩法和单价。'] };
  }
  if (!groups.length || groups.some(group => !group.count || !(group.stake > 0))) return null;
  const amount = groups.reduce((total, group) => total + group.count * group.stake * lotteryTargets(group.lottery).length, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: groups.map(group => `${group.lottery}${group.play}共${group.count}注 × 每注${group.stake}元${lotteryTargets(group.lottery).length === 2 ? ' × 福体两边' : ''}；中途小计不终止标题作用范围，也不重复计入金额`) };
}

function calculateLeadingBasicHeaderNumberList(text, claimed) {
  if (/\r?\n/.test(text)) return null;
  const match = text.match(/^\s*(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])?\s*(直组|单组|一直一组|一单一组|直选|组选|直|组)\s*(?:各\s*)?([一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍\s*((?:\d{3}\s*[、，,。./-]\s*)*\d{3}(?:\s*[、，,。./-]\s*\d{3})*)\s*$/i);
  if (!match) return null;
  const count = match[4].match(/\d{3}/g)?.length || 0;
  if (!count) return null;
  const times = chineseAmount(match[3]);
  const both = /直组|单组|一直一组|一单一组/.test(match[2]);
  const factor = /福体|福彩体彩/.test(match[1] || '') ? 2 : 1;
  const amount = count * times * 2 * (both ? 2 : 1) * factor;
  const lotteryLabel = match[1] || '福';
  return {
    amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${lotteryLabel}${match[2]}${times}倍在号码列表前：${count}注 × ${both ? '（直2元 + 组2元）' : '每注2元'}${factor === 2 ? ' × 福彩体彩两边' : ''}`]
  };
}

function calculateScopedGroupHeaderLists(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const lotteryPattern = /^(福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])$/i;
  const headerPattern = /^(组三|组六)\s*(?:各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块)$/;
  if (lines.filter(line => headerPattern.test(line)).length < 2) return null;
  let lottery = '福';
  let active = null;
  const sections = [];
  for (const line of lines) {
    const lotteryMatch = line.match(lotteryPattern);
    if (lotteryMatch) {
      lottery = lotteryMatch[1];
      active = null;
      continue;
    }
    const header = line.match(headerPattern);
    if (header) {
      const stake = chineseAmount(header[2]) * (header[3] === '倍' ? 10 : 1);
      active = { lottery, play: header[1], stake, sets: [] };
      sections.push(active);
      continue;
    }
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    if (!active || !/^\d{3,10}(?:[\s,，、.。\/\-]+\d{3,10})*$/.test(line)) return null;
    active.sets.push(...line.match(/\d{3,10}/g));
  }
  if (sections.some(section => !section.sets.length || !(section.stake > 0))) return null;
  const amount = sections.reduce((total, section) => total + section.sets.length * section.stake * lotteryTargets(section.lottery).length, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: sections.map(section => `${section.lottery}${section.play}${section.sets.length}组 × ${section.stake}元`) };
}

function calculatePostfixedLotterySegments(text, claimed) {
  const marker = '(福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const numbers = '((?:\\d{3}[\\s、，,.。/\\-]+)*\\d{3})';
  const value = '(?:[零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const play = `((?:${value}\\s*(?:单|直)\\s*${value}\\s*(?:组选|组)|(?:一直一组|一单一组|直组|单组)(?:\\s*各?\\s*${value}\\s*(?:倍|毛|角|元|米|块))?|(?:直选|直|单|组选|组)\\s*(?:各?\\s*)?${value}\\s*(?:倍|毛|角|元|米|块)))`;
  const pattern = new RegExp(`${numbers}\\s*${marker}\\s*${play}`, 'gi');
  const matches = [...text.matchAll(pattern)];
  if (matches.length < 2) return null;
  const residue = text.replace(pattern, ' ')
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ')
    .replace(/[\s、，,.。/\-;；:：]+/g, '');
  if (residue) return null;
  const parts = matches.map(match => ({
    lottery: match[2],
    source: `${match[2]} ${match[1]} ${match[3]}`,
    result: autoCalculateBet(`${match[2]} ${match[1]} ${match[3]}`, false)
  }));
  if (parts.some(part => !part.result.confident || part.result.amount === '')) return null;
  const amount = parts.reduce((total, part) => total + Number(part.result.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`按盘别分别计算：${parts.map(part => `${part.source}=${part.result.amount}元`).join('；')}`] };
}

function calculateLotteryRowsWithSharedPlay(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const marker = /^(福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*((?:\d{3}[\s、，,.。/\-]+)*\d{3})\s*$/i;
  const tail = lines.at(-1);
  if (!/^(?:(?:[一二两三四五六七八九十]+|\d+)\s*(?:单|直)\s*(?:[一二两三四五六七八九十]+|\d+)\s*(?:组选|组)|(?:一直一组|一单一组|直组|单组)|(?:直选|直|单|组选|组)\s*(?:各?\s*)?(?:[零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))$/.test(tail)) return null;
  const rows = lines.slice(0, -1).map(line => line.match(marker));
  if (rows.length < 2 || rows.some(row => !row)) return null;
  const parts = rows.map(row => ({
    lottery: row[1],
    source: `${row[1]} ${row[2]} ${tail}`,
    result: autoCalculateBet(`${row[1]} ${row[2]} ${tail}`, false)
  }));
  if (parts.some(part => !part.result.confident || part.result.amount === '')) return null;
  const amount = parts.reduce((total, part) => total + Number(part.result.amount), 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`按盘别共用玩法计算：${parts.map(part => `${part.source}=${part.result.amount}元`).join('；')}`] };
}

function calculateLotteryMarkedDirectGroupLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line));
  if (lines.length < 2) return null;
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const numbers = '((?:\\d{3}[\\s、，,.。/\\-]+)*\\d{3})';
  const value = '([零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const linePattern = new RegExp(`^${lottery}\\s*${numbers}\\s*${value}\\s*(?:单|直选|直)\\s*${value}\\s*(?:组选|组)\\s*(?:合计|总计|共计|一共|共|计)?\\s*\\d*(?:\\.\\d+)?\\s*(?:元|米|块)?$`, 'i');
  const parts = lines.map(line => line.match(linePattern));
  if (parts.some(part => !part)) return null;
  const details = parts.map(part => {
    const count = part[2].match(/\d{3}/g).length;
    const directTimes = chineseAmount(part[3]);
    const groupTimes = chineseAmount(part[4]);
    const factor = lotteryTargets(part[1]).length;
    return { lottery: part[1], count, directTimes, groupTimes, factor,
      amount: count * (directTimes + groupTimes) * 2 * factor };
  });
  if (details.some(detail => !(detail.directTimes > 0) || !(detail.groupTimes > 0))) return null;
  const amount = details.reduce((total, detail) => total + detail.amount, 0);
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`按每行盘别与倍率计算：${details.map(detail => `${detail.lottery}${detail.count}注 ×（直${detail.directTimes}倍 + 组${detail.groupTimes}倍）=${detail.amount}元`).join('；')}`] };
}

function calculatePrefixedGroupDirectNumbers(text, claimed) {
  const source = text.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const value = '([零〇一二两三四五六七八九十]+|\\d+)';
  const numbers = '((?:\\d{3}(?:[\\s、，,。-]+|$))+)' ;
  const pattern = new RegExp(`^${lottery}?\\s*${value}\\s*(?:组选|组)\\s*${value}\\s*(?:直选|直)\\s*${numbers}$`, 'i');
  const match = source.match(pattern);
  if (!match) return null;
  const selections = match[4].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!selections.length || selections.join(' ').length === 0) return null;
  const groupTimes = chineseAmount(match[2]);
  const directTimes = chineseAmount(match[3]);
  if (!(groupTimes > 0) || !(directTimes > 0)) return null;
  const factor = lotteryTargets(match[1] || source).length;
  const amount = selections.length * (directTimes + groupTimes) * 2 * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`前置组直倍率：${selections.length}注 ×（组${groupTimes}倍 + 直${directTimes}倍）=${amount}元`] };
}

function calculateTrailingGroupDirectNumbers(text, claimed) {
  const source = text.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const value = '([零〇一二两三四五六七八九十]+|\\d+)';
  const numbers = '((?:\\d{3}(?:[\\s、，,。-]+))*\\d{3})';
  const pattern = new RegExp(`^${lottery}?\\s*${numbers}\\s*${value}\\s*(?:组选|组)\\s*${value}\\s*(?:直选|直)$`, 'i');
  const match = source.match(pattern);
  if (!match) return null;
  const selections = match[2].match(/(?<!\d)\d{3}(?!\d)/g) || [];
  if (!selections.length) return null;
  const groupTimes = chineseAmount(match[3]);
  const directTimes = chineseAmount(match[4]);
  if (!(groupTimes > 0) || !(directTimes > 0)) return null;
  const factor = lotteryTargets(match[1] || source).length;
  const amount = selections.length * (directTimes + groupTimes) * 2 * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`后置组直倍率：${selections.length}注 ×（组${groupTimes}倍 + 直${directTimes}倍）=${amount}元`] };
}

function parseExplicitGroupSelectionMoney(text) {
  const source = text.replace(/\s*(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const lottery = '(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\\s*[Dd])';
  const value = '([零〇一二两三四五六七八九十]+|\\d+(?:\\.\\d+)?)';
  const unit = '(毛|角|元|米|块)?';
  const pattern = new RegExp(`^${lottery}?\\s*(?:组选|组六|组三|组)\\s*(\\d{3}(?:[、，,。\\s-]+\\d{3})*)\\s*(?:(各打|每注|打|各)\\s*)?(?:一(?:注|组|码)?\\s*)?${value}\\s*${unit}$`, 'i');
  const match = source.match(pattern);
  if (!match || (!match[3] && !match[5])) return null;
  const selections = match[2].match(/\d{3}/g) || [];
  if (!selections.length) return null;
  const stake = chineseAmount(match[4]) * (['毛', '角'].includes(match[5]) ? 0.1 : 1);
  const factor = lotteryTargets(match[1] || source).length;
  return { selections, stake, factor, lottery: match[1] || lotteryTargets(source)[0] };
}

function calculateExplicitGroupSelectionMoney(text, claimed) {
  const parsed = parseExplicitGroupSelectionMoney(text);
  if (!parsed) return null;
  const { selections, stake, factor, lottery } = parsed;
  const amount = selections.length * stake * factor;
  return { amount: Number(amount.toFixed(2)), claimed, confident: true,
    reasons: [`${lottery}组选${selections.join('、')}，明确每注${stake}元：${selections.length}注=${amount}元`] };
}

function calculateLotterySeparatedBasicLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const marker = /^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])$/i;
  const prefix = /^(福体|福彩体彩|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])\s*[，,、:：]?\s*/i;
  if (!lines.some(line => marker.test(line))) return null;

  let lottery = '';
  const parts = [];
  for (const line of lines) {
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    if (marker.test(line)) {
      lottery = line === '排' ? '体' : line;
      continue;
    }
    const marked = line.match(prefix);
    if (marked) {
      lottery = marked[1] === '排' ? '体' : marked[1];
      const rest = line.slice(marked[0].length).trim();
      if (!rest) continue;
      const result = autoCalculateBet(`${lottery} ${rest}`, false);
      if (!result.confident || result.amount === '') return null;
      parts.push({ line, amount: Number(result.amount), reasons: result.reasons });
      continue;
    }
    if (!lottery) return null;
    const result = autoCalculateBet(`${lottery} ${line}`, false);
    if (!result.confident || result.amount === '') return null;
    parts.push({ line, amount: Number(result.amount), reasons: result.reasons });
  }
  if (!parts.length) return null;
  return {
    amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)),
    claimed,
    confident: true,
    reasons: [`按福体分段逐行计算：${parts.map(part => `${part.line}=${part.amount}元`).join('；')}`]
  };
}

function calculateMixedDanTuoMultiline(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line));
  if (lines.length < 4) return null;
  const marker = /^(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*[,，:：]?\s*/i;
  let lottery = '';
  const body = [];
  for (const line of lines) {
    const matched = line.match(marker);
    if (matched) {
      const current = matched[1];
      if (lottery && current !== lottery) return null;
      lottery = current;
      const rest = line.slice(matched[0].length).trim();
      if (rest) body.push(rest);
    } else body.push(line);
  }
  if (!lottery) return null;
  const dantuo = body.filter(line => /^(?:胆\s*)?\d+\s*拖\s*\d+$/.test(line));
  const sharedPlay = body.find(line => /^(?:组六|组三)\s*(?:各(?:打)?|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)?$/.test(line));
  if (!dantuo.length || !sharedPlay) return null;
  const remaining = body.filter(line => !dantuo.includes(line) && line !== sharedPlay);
  if (!remaining.length) return null;
  const factor = lotteryTargets(lottery).length;
  const dantuoResult = calculateDanTuoBet(`${lottery} ${dantuo.join(' ')} ${sharedPlay}`, '', factor);
  if (!dantuoResult?.confident || dantuoResult.amount === '') return null;
  const parts = [{ line: `${dantuo.join('、')} ${sharedPlay}`, amount: Number(dantuoResult.amount) }];
  for (const line of remaining) {
    const result = autoCalculateBet(`${lottery} ${line}`, false);
    if (!result.confident || result.amount === '') return null;
    parts.push({ line, amount: Number(result.amount) });
  }
  return { amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`胆拖共享额度及后续玩法逐行计算：${parts.map(part => `${part.line}=${money(part.amount)}元`).join('；')}`] };
}

function calculateBareFixedDanAndSumLines(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    .filter(line => !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line));
  if (!lines.length) return null;
  const marker = /^(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])\s*[,，:：]?\s*/i;
  let inheritedLottery = '';
  const parts = [];
  for (const line of lines) {
    const matched = line.match(marker);
    if (matched) inheritedLottery = matched[1];
    const body = (matched ? line.slice(matched[0].length) : line).trim();
    if (!inheritedLottery) return null;
    const dan = body.match(/^(?:胆\s*)?(\d)\s*(?:的\s*)?胆\s*[,，:：]?\s*(\d+(?:\.\d+)?)$/);
    const sum = body.match(/^和值\s*([大小单双])\s*[,，:：]?\s*(\d+(?:\.\d+)?)$/);
    if (!dan && !sum) return null;
    const amount = Number((dan ? dan[2] : sum[2])) * lotteryTargets(inheritedLottery).length;
    parts.push({ label: dan ? `独胆${dan[1]}` : `和值${sum[1]}`, amount });
  }
  return { amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed, confident: true,
    reasons: [`独立固定金额逐项计算：${parts.map(part => `${part.label}${money(part.amount)}元`).join(' + ')}`] };
}

function calculateExplicitInheritedMultilineBets(text, claimed) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2 || !/(?:🈴|合计|总计|共计|一共|共)\s*[:：]?\s*\d/.test(text)) return null;
  const lotteryMarker = /^(福彩体彩|福体|福彩|福|褔|体彩|体|體|排列三|排三|排|3\s*[Dd])/i;
  const summaryLine = /^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  let lottery = '';
  const parts = [];
  for (const source of lines) {
    if (summaryLine.test(source)) continue;
    let line = source.replace(/🈴\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
    const marked = line.match(lotteryMarker);
    if (marked) {
      lottery = marked[1];
      line = line.slice(marked[0].length).trim();
    }
    if (!lottery || !line) return null;
    const supported = /(直|组|飞|豹子|和值|胆|定位|跨)/.test(line)
      || /^(?:\d{3}[\s、，,.。/-]+)+\d{3}\s*[一二两三四五六七八九十\d]+倍$/.test(line);
    if (!supported) return null;
    const result = autoCalculateBet(`${lottery} ${line}`, true);
    if (!result.confident || result.amount === '') return null;
    parts.push({ line: source, amount: Number(result.amount) });
  }
  if (parts.length < 2) return null;
  const amount = Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2));
  return { amount, claimed, confident: true,
    reasons: [`跨行继承盘别逐项计算：${parts.map(part => `${part.line}=${part.amount}元`).join('；')}`] };
}

function parseGroupDanFlyCombination(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markerPattern = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers = normalized.match(markerPattern) || [];
  if (markers.length !== 1) return null;
  const lottery = markers[0];
  const body = normalized.replace(markerPattern, ' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').replace(/\\/g, ' ').trim();
  const value = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const pattern = new RegExp(`^(\\d{4,10})\\s*(组三|组六)\\s*${value}\\s*(组三|组六)\\s*${value}\\s*(?:独|毒)?胆(?:码)?\\s*(\\d)\\s*(?:各打|打|各)?\\s*${value}\\s*(?:双飞|飞)\\s*(\\d{2})\\s*(?:各打|打|各)?\\s*${value}\\s*$`);
  const m = body.match(pattern);
  if (!m || m[2] === m[5] || m[11][0] === m[11][1]) return null;
  const stake = (n,u) => chineseAmount(n) * (u === '倍' ? 10 : /毛|角/.test(u) ? 0.1 : 1);
  const entries = [
    {original:`${lottery}${m[1]}${m[2]}${m[3]}${m[4]}`,amount:stake(m[3],m[4])},
    {original:`${lottery}${m[1]}${m[5]}${m[6]}${m[7]}`,amount:stake(m[6],m[7])},
    {original:`${lottery}独胆${m[8]} ${m[9]}${m[10]}`,amount:stake(m[9],m[10])},
    {original:`${lottery}${m[11]}双飞${m[12]}${m[13]}`,amount:stake(m[12],m[13])}
  ];
  const factor = lotteryTargets(lottery).length;
  return {parts:entries.map(part=>({...part,amount:Number((part.amount*factor).toFixed(2))})),claimed:extractClaimedAmount(normalized)};
}

function parseScopedDanAndGroupAmounts(text) {
  const normalized = normalizeChineseClaimedTotals(normalizeBetAliases(text));
  if (!/独胆/.test(normalized)) return null;
  const lines = normalized.split(/[\r\n;；]+/).map(line => line.trim()).filter(Boolean);
  const marker = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*/i;
  const value = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  const danPattern = new RegExp(`^独胆\\s*(\\d(?:[、，,./\\-]\\d)*)(?!\\d)\\s*(?:各打|各|打|记|买)?\\s*${value}$`);
  const groupPattern = new RegExp(`^(组三|组六)\\s*(?:各打|各|打|记|买)?\\s*${value}`);
  const parts = [];
  let lottery = '';
  for (const line of lines) {
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    const prefix = line.match(marker);
    if (prefix) lottery = prefix[1];
    if (!lottery) return null;
    const body = (prefix ? line.slice(prefix[0].length) : line).trim();
    if (!body) continue;
    const dan = body.match(danPattern);
    if (dan) {
      const stake = chineseAmount(dan[2]) * (dan[3] === '倍' ? 10 : /毛|角/.test(dan[3] || '') ? 0.1 : 1);
      parts.push({ lottery, type: 'dan', selections: dan[1].match(/\d/g), stake });
      continue;
    }
    const selection = body.match(/^(\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*)\s*/);
    if (!selection) return null;
    let rest = body.slice(selection[0].length);
    let rateCount = 0;
    while (rest) {
      rest = rest.replace(/^[\s、，,.。:：]+/, '');
      if (!rest) break;
      const rate = rest.match(groupPattern);
      if (!rate) return null;
      const stake = chineseAmount(rate[2]) * (rate[3] === '倍' ? 10 : /毛|角/.test(rate[3] || '') ? 0.1 : 1);
      parts.push({ lottery, type: rate[1] === '组三' ? 'group3' : 'group6', selections: selection[1].match(/\d{4,10}/g), stake });
      rest = rest.slice(rate[0].length);
      rateCount++;
    }
    if (!rateCount) return null;
  }
  return parts.some(part => part.type === 'dan') ? parts : null;
}

function parseSharedTailGroupAmount(text) {
  const normalized = normalizeChineseClaimedTotals(normalizeBetAliases(text));
  const body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const tail = body.match(/(组三|组六)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?$/);
  if (!tail) return null;
  const lines = body.slice(0, tail.index).trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  let lottery = '';
  const parts = [];
  for (const line of lines) {
    const marker = line.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*/i);
    if (marker) lottery = marker[1];
    const selection = (marker ? line.slice(marker[0].length) : line).trim();
    if (!lottery || !/^\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*$/.test(selection)) return null;
    parts.push({ lottery, selections: selection.match(/\d{4,10}/g), explicitLottery: Boolean(marker) });
  }
  const stake = chineseAmount(tail[2]) * (tail[3] === '倍' ? 10 : /毛|角/.test(tail[3] || '') ? 0.1 : 1);
  if (tail[3] === '倍' && parts.some(part => !part.explicitLottery)) return null;
  return { parts, stake, group3: tail[1] === '组三', claimed: extractClaimedAmount(normalized) };
}

function parseCompleteGroupMoneyBlocks(text) {
  const normalized = normalizeChineseClaimedTotals(normalizeBetAliases(text))
    .replace(/((?:转圈|转子|全倒)\s*(?:直选|直|单)?\s*(?:各打|各|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块))\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=\s*(?:$|\r?\n|合计|总计|共计|共))/g, '$1 合计$2$3')
    .replace(/(一直一组|一单一组|一组一直|一组一单)\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=\s*(?:$|\r?\n|合计|总计|共计|共))/g, '$1 合计$2$3');
  const marker = /福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(marker) || []).length > 1 || (!/[\r\n]/.test(normalized) && !/转圈|转子|全倒/.test(normalized))) return null;
  const body = normalized.replace(marker, ' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
  const parts = [];
  let pending = '';
  for (const line of body.split(/\r?\n/).map(line => line.trim()).filter(Boolean)) {
    pending = `${pending} ${line}`.trim();
    if (/^\d{3}(?:[\s、，,.。/\-]+\d{3})*$/.test(pending)) continue;
    const rotor = pending.match(/^(\d{3}(?:[\s、，,.。/\-]+\d{3})*)\s*(?:转圈|转子|全倒)\s*(?:直选|直|单)?\s*(?:各打|各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)$/);
    if (rotor) {
      const numbers = rotor[1].match(/\d{3}/g);
      const stake = chineseAmount(rotor[2]) * (rotor[3] === '倍' ? 2 : /毛|角/.test(rotor[3]) ? 0.1 : 1);
      const count = numbers.reduce((sum, number) => sum + (new Set(number).size === 3 ? 6 : new Set(number).size === 2 ? 3 : 1), 0);
      parts.push({ type: 'rotor', numbers, stake, count }); pending = ''; continue;
    }
    const basic = parseSharedDirectGroupRates(pending);
    if (basic) { parts.push({ type: 'basic', ...basic }); pending = ''; continue; }
    const selection = pending.match(/^(\d{4,10})\s*/);
    if (!selection) return null;
    let rest = pending.slice(selection[0].length);
    const rates = [];
    while (rest) {
      rest = rest.replace(/^[\s、，,.。]+/, '');
      if (!rest) break;
      const rate = rest.match(/^(组三|组六)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
      if (!rate) return null;
      rates.push({ label: rate[1], stake: chineseAmount(rate[2]) * (/毛|角/.test(rate[3]) ? 0.1 : 1) });
      rest = rest.slice(rate[0].length);
    }
    if (!rates.length) return null;
    parts.push({ type: 'pool', selection: selection[1], rates }); pending = '';
  }
  return !pending && (parts.length >= 2 || (parts.length === 1 && parts[0].type === 'rotor')) ? { parts, factor: lotteryTargets(normalized).length, claimed: extractClaimedAmount(normalized) } : null;
}

function parsePrefixedBasicTrailingRates(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  let rest = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?/g, ' ');
  const pattern = /^(?:(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*)?(直选|组选|直|单|组(?![三六]))\s*[:：]?\s*(\d{3}(?!\d)(?:[\s、，,.。/\-]+\d{3}(?!\d))*)[ \t]*[.。]?\s*(?:各打|各记|各买|每注|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)/i;
  const parts = [];
  let lottery = '福';
  while ((rest = rest.replace(/^[\s、，,;；!！]+/, ''))) {
    const match = rest.match(pattern);
    if (!match) return null;
    lottery = match[1] || lottery;
    const stake = chineseAmount(match[4]) * (match[5] === '倍' ? 2 : /毛|角/.test(match[5]) ? 0.1 : 1);
    if (!(stake > 0)) return null;
    parts.push({ lottery, numbers: match[3].match(/\d{3}/g), direct: /组/.test(match[2]) ? 0 : stake, group: /组/.test(match[2]) ? stake : 0 });
    rest = rest.slice(match[0].length);
  }
  return parts.length ? { parts, claimed: extractClaimedAmount(normalized) } : null;
}

function parseScopedBasicHeaderLists(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markers = [...normalized.matchAll(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi)];
  if (markers.length > 1 && !normalized.slice(0, markers[0].index).trim()) {
    const scoped = [];
    for (let index = 0; index < markers.length; index++) {
      const segment = normalized.slice(markers[index].index, markers[index + 1]?.index ?? normalized.length);
      const rates = parseSharedDirectGroupRates(segment);
      if (!rates) break;
      scoped.push({ lottery: markers[index][0], numbers: rates.numbers, direct: rates.direct, group: rates.group });
    }
    if (scoped.length === markers.length) return { parts: scoped, claimed: extractClaimedAmount(normalized) };
  }
  if (!/[\r\n]/.test(normalized)) return null;
  const marker = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*/i;
  const parts = [];
  let lottery = '福', active = null;
  for (let line of normalized.split(/\r?\n/).map(line => line.trim()).filter(Boolean)) {
    if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line)) continue;
    const tag = line.match(marker);
    if (tag) { lottery = tag[1]; line = line.slice(tag[0].length); active = null; }
    if (!line) continue;
    if (/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(line)) {
      if (!active) return null;
      active.numbers.push(...line.match(/\d{3}/g));
      continue;
    }
    // Parse a complete rate-only header independently, before legacy number rewriting.
    const rates = parseSharedDirectGroupRates(`000 ${line}`);
    if (!rates || rates.numbers.length !== 1 || rates.numbers[0] !== '000') return null;
    active = { lottery, direct: rates.direct, group: rates.group, numbers: [] };
    parts.push(active);
  }
  if (!parts.length || parts.some(part => !part.numbers.length)) return null;
  return { parts, claimed: extractClaimedAmount(normalized) };
}

function parseExplicitLotterySections(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markers = [...normalized.matchAll(/福彩体彩|福体|福彩(?:\s*3\s*[Dd])?|体彩(?:排列三)?|排列三|排三|3\s*[Dd]|[福褔体體排]/gi)];
  if (!markers.length || normalized.slice(0, markers[0].index).trim()) return null;
  const sections = markers.map((marker, index) => {
    const original = normalized.slice(marker.index, markers[index + 1]?.index ?? normalized.length).trim().replace(/[;；]+$/, '').trim();
    return { original, lottery: marker[0], body: original.slice(marker[0].length) };
  });
  // Only self-contained play sections qualify. Shared trailing play headers use their dedicated parser.
  if (sections.some(section => !/直|组|单|胆|飞|定位|百位|十位|个位|跨度|跨|和值|合值|豹子|转圈|转子/.test(section.body))) return null;
  let incompleteSection = false;
  const parts = sections.flatMap(section => {
    if (parseSharedDirectGroupRates(section.original)) return [section];
    const lines = section.body.split(/[\r\n;；]+|(?<=[组单直倍元米块])\s+(?=\d{3}(?!\d))/)
      .map(statement => statement.trim()).filter(statement => statement && !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(statement));
    const statements = [];
    for (let index = 0; index < lines.length; index++) {
      let statement = lines[index];
      const header = parseSharedDirectGroupRates(`000 ${statement}`);
      if (header?.numbers.length === 1 && header.numbers[0] === '000') {
        while (index + 1 < lines.length && /^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(lines[index + 1])) {
          statement += `\n${lines[++index]}`;
        }
      }
      statements.push(statement);
    }
    if (statements.length < 2) return [section];
    if (statements.some(statement => /^(?:组三|组六)\s*(?:各打|各|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)?$/.test(statement))) {
      incompleteSection = true;
      return [];
    }
    if (statements.some(statement => !/直|组|单|胆|飞|定位|百位|十位|个位|跨度|跨|和值|合值|豹子|转圈|转子/.test(statement))) {
      incompleteSection = true;
      return [];
    }
    const candidates = statements.map(body => ({ body, lottery: section.lottery, original: `${section.lottery} ${body}` }));
    if (candidates.some(candidate => !autoCalculateBet(candidate.original, false).confident)) {
      incompleteSection = true;
      return [];
    }
    return candidates;
  });
  if (incompleteSection || parts.length < 2) return null;
  const results = parts.map(section => autoCalculateBet(section.original, false));
  if (results.some(result => !result.confident || result.amount === '')) return null;
  return parts.map((section, index) => ({ ...section, amount: results[index].amount, reasons: results[index].reasons }));
}

function parseScopedRowsWithSharedRates(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const lines = normalized.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const marker = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*/i;
  const numbersOnly = /^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/;
  const totalOnly = /^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const rows = [];
  let currentLottery = '';
  let sharedRates = null;
  let index = 0;
  for (; index < lines.length; index++) {
    const line = lines[index];
    const rates = parseSharedDirectGroupRates(`000 001 ${line}`);
    if (rates && rates.numbers.join(' ') === '000 001') { sharedRates = rates; break; }
    const tag = line.match(marker);
    if (tag) currentLottery = tag[1] === '排' ? '体' : tag[1];
    const values = tag ? line.slice(tag[0].length).trim() : line;
    if (!currentLottery || !numbersOnly.test(values)) return null;
    rows.push({ lottery: currentLottery, numbers: values.match(/\d{3}/g) });
  }
  if (!sharedRates || rows.length < 2 || new Set(rows.map(row => row.lottery)).size < 2) return null;
  const parts = rows.map(row => ({ ...row, direct: sharedRates.direct, group: sharedRates.group }));
  const remaining = lines.slice(index + 1).filter(line => !totalOnly.test(line));
  if (remaining.length) {
    const suffix = remaining.join('\n');
    const first = suffix.match(marker);
    const prefixed = first ? suffix : `${currentLottery} ${suffix}`;
    const simple = parseAdjacentNumberPlaySegments(prefixed);
    if (simple) parts.push(...simple);
    else {
      for (const line of remaining) {
        const tag = line.match(marker);
        if (tag) currentLottery = tag[1] === '排' ? '体' : tag[1];
        const source = tag ? line : `${currentLottery} ${line}`;
        const result = autoCalculateBet(source, false);
        if (!result.confident || result.amount === '') return { parts, incomplete: true, claimed: extractClaimedAmount(normalized) };
        parts.push({ lottery: currentLottery, original: source, amount: Number(result.amount) });
      }
    }
  }
  return { parts, claimed: extractClaimedAmount(normalized) };
}

function parseTrailingBasicLotteryLists(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  let claimed = extractClaimedAmount(normalizeBetAliases(normalized));
  const lines = normalized.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const playLine = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*(.+)$/i;
  const numberLine = /^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/;
  const totalLine = /^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/;
  const parts = [];
  let numbers = [];
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    if (totalLine.test(line)) continue;
    if (numberLine.test(line)) {
      numbers.push(...line.match(/\d{3}/g));
      continue;
    }
    const marker = line.match(playLine);
    if (!marker || !numbers.length) return parts.length ? { parts, incomplete: true, claimed } : null;
    let lottery = marker[1];
    let playText = marker[2];
    const rateOnly = /^(?:(?:[零〇一二两三四五六七八九十百]+|\d{1,2})\s*(?:直选|组选|直|单|组)|(?:直选|组选|直|单|组)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))$/;
    while (lineIndex + 1 < lines.length) {
      const nextLine = lines[lineIndex + 1];
      const nextMarker = nextLine.match(playLine);
      const sameLottery = nextMarker
        && lotteryTargets(nextMarker[1]).join(',') === lotteryTargets(lottery).join(',');
      const nextRate = sameLottery ? nextMarker[2] : nextLine;
      if (!rateOnly.test(nextRate)) break;
      playText += ` ${nextRate}`;
      lineIndex++;
    }
    let example = `000 001 ${playText}`;
    let rates = parseSharedDirectGroupRates(example) || parseAdjacentNumberPlaySegments(example)?.[0];
    if (!rates && lottery === '排三') {
      lottery = '排';
      example = `000 001 三${playText}`;
      rates = parseSharedDirectGroupRates(example) || parseAdjacentNumberPlaySegments(example)?.[0];
    }
    if (!rates || rates.numbers.join(' ') !== '000 001') return parts.length ? { parts, incomplete: true, claimed } : null;
    if (claimed === '' && rates.claimed !== undefined && rates.claimed !== '') claimed = rates.claimed;
    lottery = lottery === '排' ? '体' : lottery;
    parts.push({ lottery, numbers, direct: rates.direct, group: rates.group });
    numbers = [];
  }
  return parts.length ? { parts, incomplete: numbers.length > 0, claimed } : null;
}

function findConcatenatedSingleNumbers(value) {
  const text = String(value || '');
  if (!/(?:直选|直|单|组选|组(?![三六]))/.test(text)) return [];
  const found = [];
  let offset = 0;
  const lines = text.split('\n');
  for (const [lineIndex, line] of lines.entries()) {
    const tokens = [...line.matchAll(/(?<!\d)\d{3,}(?!\d)/g)];
    const numbersOnly = /^(?:(?:福彩|体彩|福|体)\s*)?[\d\s、，,.。/+＋-]+$/.test(line);
    const hasSingles = tokens.some(token => token[0].length === 3) || (numbersOnly && [lines[lineIndex - 1], lines[lineIndex + 1]].some(neighbor => neighbor && /(?<!\d)\d{3}(?!\d)/.test(neighbor)));
    if (hasSingles) for (const token of tokens) {
      if (token[0].length < 4) continue;
      const start = token.index, end = start + token[0].length;
      const before = line.slice(Math.max(0, start - 10), start), after = line.slice(end);
      // 算式右侧是报出的金额，不是连写的投注号码。
      if (/(?:\d+(?:\.\d+)?\s*(?:\\?\*|×|x|X|＋|\+)\s*)+\d+(?:\.\d+)?\s*[=＝]\s*$/.test(line.slice(0, start)) && /^\s*(?:元|米|块)?\s*(?:$|[，,。；;！!])/.test(after)) continue;
      // “合3590”是尾部合计，不是连写号码；仅在合计确实位于段尾时豁免。
      if (/(?:(?<![总合])合|总(?:的)?)\s*[:：]?\s*$/.test(before) && /^\s*(?:元|米|块)?\s*(?:(?:福彩|福体|福彩体彩|福|体彩|体|排列三|排三|排|3\s*[Dd])\s*)?(?:$|[！!；;。])/.test(after)) continue;
      if (token[0].length % 3 !== 0 && new Set(token[0]).size === token[0].length && /^\s*[/／]\s*(?:\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(?:元|米|块|毛|角)\s*$/.test(after) && /^\s*$/.test(before)) continue;
      if (/^\s*(?:年|月|日|时|分|秒|注|倍|元|米|块|毛|角|期)/.test(after) || /(?:合计|总计|共计|金额|百位|十位|个位|定位|拖|托)\s*[:：]?\s*$/.test(before)) continue;
      if (/^\s*(?:(?:\d{4,10})[ \t、，,.。/+-]*)*(?:组六|组三|复式|复试|拖|托|定位)/.test(after) || /^\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角|倍)\s*(?:组六|组三|复式|复试)/.test(after) || /(?:组六|组三|复式|复试|拖|托|定位|百位|十位|个位)\s*[:：]?\s*$/.test(before)) continue;
      found.push({ start: offset + start, end: offset + end, value: token[0], suggestion: token[0].length % 3 === 0 ? token[0].match(/\d{3}/g).join(' ') : '' });
    }
    offset += line.length + 1;
  }
  return found;
}

function normalizeNumberListSeparators(value) {
  return String(value).replace(/(?:(?:福彩|福)\s*)?三[地弟]/g, '福彩').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi, ' ').replace(/\\\*/g, '*').split(/(\r?\n)/).map(line => {
    if (/^\s*(?:合计|总计|共计|一共|共|计|合)\s*[:：]?/.test(line) || /和值|跨度|跨/.test(line)) return line;
    if (/^\s*(?:\d+(?:\.\d+)?\s*[+＋×*]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/.test(line)) return line;
    line=line.replace(/([*Xx]\d{2}|\d[*Xx]\d|\d{2}[*Xx])(?:\s*[*×]\s*|\s+-\s+)(?=([*Xx]\d{2}|\d[*Xx]\d|\d{2}[*Xx]))/g,'$1 ');
    if(/双飞|飞/.test(line))line=line.replace(/(?<![\d*Xx])\d{2}(?:\s*\*\s*\d{2})+(?![\d*Xx])/g,match=>match.replace(/\s*\*\s*/g,' '));
    return line.replace(/(?<![\dXx*])([\dXx*]{2,4})([^\p{L}\p{N}\s*Xx]+)(?=([\dXx*]{2,4})(?![\dXx*]))/gu,
      (whole, left, separator, right, offset, source) => {
        const afterRight = source.slice(offset + whole.length + right.length);
        if (/^[.,，、/\-]+$/.test(separator)) return whole;
        if (/^[+＋]$/.test(separator) && /^\s*(?:$|合计|总计|共计|共|元|米|块|毛|角|倍)/.test(afterRight)) return whole;
        return left.length === right.length && /\d/.test(left) && /\d/.test(right) ? `${left} ` : whole;
      });
  }).join('');
}

function normalizeAuditNotation(value) {
  return normalizeShortClaimedTotals(normalizeNumberListSeparators(String(value).replace(/\bP\s*3\b/gi, '排三').replace(/((?:独胆|胆码|胆)\s*\d)\s*一\s*(\d{2,})(元|米|块)?(?=\s*(?:$|[\r\n，,；;]|合计|共计|总计|共))/g, (m, digit, amount, unit) => `${digit} ${amount}${unit || '元'}`).replace(/🈴\uFE0F?/gu, '合计').replace(/(?<![\d.])0\.50*\s*毛(?:钱)?/g, '0.5元'))).replace(/\\(?=\s*\r?\n)/g, '').replace(/(?:福彩|福)(?:排列三|排三|排)(?![列三])|(?:排列三|排三|排)(?:福彩|福)/g, '福体').replace(/定位\s*(?:2|二|两)\s*[第定]/g, '两码定位').replace(/(?<!\d)(?:1|一)\s*定码/g, '一码定位').replace(/(?<!\d)(?:2|二|两)\s*定码/g, '两码定位').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi, ' ').replace(/半\s*倍/g, ' 0.5倍')
    .replace(/(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*((?:\d{3}(?:[ \t、，,.。/+＋-]+\d{3})*)?)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)?\s*[+＋]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/gi,
      (match, marker, numbers, direct, directUnit, group, groupUnit, offset, source) => numbers || /(?<!\d)\d{3}\s*$/.test(source.slice(0, offset))
        ? `${marker}${numbers ? ` ${numbers} ` : ''}直${direct}${directUnit || groupUnit}组${group}${groupUnit}` : match)
    .replace(/(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*((?:\d{3}(?:[ \t、，,.。/+＋-]+\d{3})*)?)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*[+＋]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍)?(?=\s*(?:$|[\r\n；;]|合计|总计|共计|共))/gi,
      (match, marker, numbers, direct, group, offset, source) => numbers || /(?<!\d)\d{3}\s*$/.test(source.slice(0, offset))
        ? `${marker}${numbers ? ` ${numbers} ` : ''}直${direct}倍组${group}倍` : match)
    .replace(/((?:直选|组选|单|直|组(?![三六]))\s*)(0?\.\d+)(?![\d.]|\s*(?:倍|毛|角|元|米|块))(?=\s*(?:合计|总计|共计|一共|共|$|[，,；;\r\n]))/g, '$1$2元')
    .replace(/(?<!\d)(\d{3,10})[ \t]*[.。]?[ \t]*百十个[ \t]*各[ \t]*(\d+(?:\.\d+)?)[ \t]*(毛|角|元|米|块)/g, '百$1 十$1 个$1各$2$3')
    .replace(/(?<!\d)(\d)\s*胆\s*[拖托]\s*(?=\d)/g, '胆$1拖')
    .replace(/(?<=\d)\s*托\s*(?=\d)/g, '拖')
    .replace(/(?:一直一组|一单一组|一组一直|一组一单)\s*(?:1|一)\s*(元|米|块)(?=\s*(?:$|[\r\n，,；;]|合计|总计|共计|一共|共))/g, '直组各1$1')
    .replace(/(?<!\d)(\d{2})\s*[,，]\s*(?=双?飞)/g, '$1 ')
    .replace(/^([ \t]*(?:(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])[ \t]*)?)(?:(\d{2}(?:[ \t、，,.\/\-]+\d{2})*)[ \t]*(?:两码|二码)?组六|(?:两码|二码)?组六[ \t]+(\d{2}(?:[ \t、，,.\/\-]+\d{2})*))[ \t]*(?:各打|各|打)?[ \t]*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)[ \t]*(倍|毛|角|元|米|块)?(?=[ \t]*(?:$|合计|总计|共计|共))/gi,
      (original, lottery, before, after, value, unit) => {
        if (!unit && chineseAmount(value) < 10) return original;
        const pairs = (before || after).match(/\d{2}/g).join(' ');
        return `${lottery}${pairs} 双飞各${value}${unit || '元'}`;
      })
    .replace(/独胆[ \t]*(\d)[ \t]*[，,、:：][ \t]*(\d{2,}(?:\.\d+)?)(?=[ \t]*(?:$|[\r\n，,、；;]|福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排]|合计|总计|共计|共))/g, '独胆$1 $2元')
    .replace(/(?<!独)(?:胆|胆码)\s*(\d)\s*[,，]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '独胆$1 $2$3')
    .replace(/(?<!独)(?:胆|胆码)\s*(\d)\s*[-－—]\s*([1-9]\d+(?:\.\d+)?)(?=\s*(?:$|[\r\n]|合计|总计|共))/g, '独胆$1 $2元')
    .replace(/((?:元|米|块|毛|角|倍))\s*[,，]\s*(\d+(?:\.\d+)?)\s*$/, '$1 合计$2');
}

function parseDirectMultiAndGroup6(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];if(markers.length!==1)return null;
  const lottery=markers[0];
  const body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').replace(/[，,。；;：:]/g,' ').replace(/(?<=\d)\s*打(?=\s)/g,' ').trim();
  const number='(\\d{4,10}(?:\\s+\\d{4,10})*)',playsText='(?:(?:复试|复式)\\s*(?:和|与|及|加)?\\s*组六|组六\\s*(?:和|与|及|加)\\s*(?:复试|复式))',rate='(各(?:打)?)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  let m=body.match(new RegExp(`^${number}\\s*${playsText}\\s*${rate}$`));
  if(!m){const reverse=body.match(new RegExp(`^${playsText}\\s*${number}\\s*${rate}$`));if(!reverse)return null;m=reverse;}
  const selections=m[1].match(/\d{4,10}/g),unique=selections.map(value=>new Set(value).size);
  if(unique.some(size=>size<4)||(!m[2]&&m[4]!=='倍'))return null;
  const stake=chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1);if(!(stake>0))return null;
  return {lottery,selections,stake,missingOdds:unique.some(size=>!plays.directMulti.prizeBySize[size]),claimed:extractClaimedAmount(normalized)};
}

function parseWildcardAndFlySections(text) {
  const normalized=normalizeChineseClaimedTotals(String(text)).replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' ').replace(/\\(?=\s*\r?\n)/g,'').replace(/\\\*/g,'*').replace(/\*/g,'X');
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];if(markers.length!==1)return null;
  const lottery=markers[0];
  const body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim().replace(/^[\s、，,:：]+/,'');
  const s='[\\s、，,.。/\\-]*',codes='([0-9Xx]{3}(?:[\\s、，,.。/\\-]+[0-9Xx]{3})*)',pairs='(\\d{2}(?:[\\s、，,.。/\\-]+\\d{2})*)',rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const pattern=new RegExp(`^(?:两码定位|二码定位|2码定位|两定|二定)${s}${codes}${s}(?:各打|各|打)?\\s*${rate}${s}${pairs}${s}(?:双飞|飞)${s}(?:各打|各|打)?\\s*${rate}$`,'i');
  const m=body.match(pattern);if(!m)return null;
  const selections=m[1].match(/[0-9Xx]{3}/g).map(x=>x.toUpperCase()),fly=m[4].match(/\d{2}/g);
  if(selections.some(code=>(code.match(/X/g)||[]).length!==1)||fly.some(pair=>pair[0]===pair[1]))return null;
  const stake=(n,u)=>chineseAmount(n)*(u==='倍'?10:/毛|角/.test(u)?0.1:1);
  return {lottery,selections,positionStake:stake(m[2],m[3]),fly,flyStake:stake(m[5],m[6]),claimed:extractClaimedAmount(normalized)};
}

function parseImplicitSingleDirect(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];if(markers.length!==1)return null;
  const body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim().replace(/^[\s、，,:：]+/,'');
  const match=body.match(/^(\d{3}(?:[\s、，,.。/\-]+\d{3})*)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/);
  if(!match)return null;
  const stake=chineseAmount(match[2])*(match[3]==='倍'?2:/毛|角/.test(match[3])?0.1:1);if(!(stake>0))return null;
  return {lottery:markers[0],numbers:match[1].match(/\d{3}/g),stake,claimed:extractClaimedAmount(normalized)};
}

function parseAdjacentMultiGroups(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  let rest=normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim();
  const marker=/^(福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*/i;
  const segment=/^(\d{4,10})\s*(组三|组六)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?/;
  let lottery='';const parts=[];
  while(rest){
    rest=rest.replace(/^[\s、，,.。;；:：\\]+/,'');if(!rest)break;
    const prefix=rest.match(marker);if(prefix){lottery=prefix[1];rest=rest.slice(prefix[0].length);}
    if(!lottery)return null;
    const match=rest.match(segment);if(!match)return null;
    const selection=match[1],size=new Set(selection).size;
    if(size<4)return null;
    const value=chineseAmount(match[3]);if(!match[4]&&value<10)return null;
    const stake=value*(match[4]==='倍'?10:/毛|角/.test(match[4]||'')?0.1:1);if(!(stake>0))return null;
    parts.push({lottery,selection,play:match[2],stake,amount:Number((stake*lotteryTargets(lottery).length).toFixed(2))});
    rest=rest.slice(match[0].length);
  }
  return parts.length>=2?{parts,claimed:extractClaimedAmount(normalized)}:null;
}

function parseSharedFlyEachAmount(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];if(markers.length>1)return null;
  const lottery=markers[0]||'';
  let body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim().replace(/^[\s、，,:：]+/,'');
  const pairList='(\\d{2}(?:[\\s、，,.。/／\\-]+\\d{2})+)';
  const rate='(?:各(?:打)?|个打)\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  let m=body.match(new RegExp(`^${pairList}\\s*${rate}\\s*(?:双飞|飞)$`)),pairs,value,unit;
  if(m)[,pairs,value,unit]=m;
  else {m=body.match(new RegExp(`^${pairList}\\s*(?:双飞|飞)\\s*${rate}$`));if(m)[,pairs,value,unit]=m;
    else {m=body.match(new RegExp(`^(?:双飞|飞)\\s*${pairList}\\s*${rate}$`));if(!m)return null;[,pairs,value,unit]=m;}}
  const selections=pairs.match(/\d{2}/g);if(selections.some(pair=>pair[0]===pair[1]))return null;
  const stake=chineseAmount(value)*(unit==='倍'?10:/毛|角/.test(unit||'')?0.1:1);if(!(stake>0))return null;
  return {lottery,selections,stake,claimed:extractClaimedAmount(normalized)};
}

function parseDanAndUnspecifiedGroup3(text) {
  if (!/\r?\n/.test(text)) return null;
  const normalized=normalizeChineseClaimedTotals(String(text)).replace(/\\(?=\s*\r?\n)/g,'');
  const lines=normalized.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const marker=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?\s*/i;
  const parts=[];let lottery='';
  for(const line of lines){
    if(/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const prefix=line.match(marker);if(prefix)lottery=prefix[1];
    if(!lottery)return null;
    const body=(prefix?line.slice(prefix[0].length):line).trim();
    const dan=body.match(/^(?:([0-9])\s*的\s*胆|(?:独|毒)?胆(?:码)?\s*([0-9]))\s*[,，:：]?\s*(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    const group=body.match(/^组三\s*[,，:：]?\s*(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    const category=body.match(/^和值\s*([大小单双])\s*[,，:：]?\s*(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角)?$/);
    const sum=body.match(/^和值\s*(\d{1,2})(?:\s*点)?(?:\s*[,，:：]\s*|\s+)(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(!dan&&!group&&!category&&!sum)return null;
    if(sum&&Number(sum[1])>27)return null;
    const number=dan?dan[3]:group?group[1]:category?category[2]:sum[2],unit=dan?dan[4]:group?group[2]:category?category[3]:sum[3],stake=chineseAmount(number)*(unit==='倍'?10:/毛|角/.test(unit||'')?0.1:1);
    if(!(stake>0))return null;
    parts.push({lottery,type:dan?'胆':group?'组三全包':category?`和值${category[1]}`:'和值',selection:dan?(dan[1]||dan[2]):sum?sum[1]:'',stake,amount:Number((stake*lotteryTargets(lottery).length).toFixed(2))});
  }
  if(!parts.some(part=>part.type==='胆')||!parts.some(part=>part.type==='组三全包'))return null;
  return {parts,claimed:extractClaimedAmount(normalized)};
}

function parseDirectNumberDashMoney(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];if(markers.length!==1)return null;
  const body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim().replace(/^[\s、，,:：]+/,'');
  const match=body.match(/^(?:直选|直|单)\s*(\d{3})\s*(?:一|[-—－])\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角)$/);
  if(!match)return null;
  const stake=chineseAmount(match[2])*(/毛|角/.test(match[3])?0.1:1);if(!(stake>0))return null;
  return {lottery:markers[0],number:match[1],stake,claimed:extractClaimedAmount(normalized)};
}

function parseImplicitMultiGroup6(text) {
  const normalized=normalizeChineseClaimedTotals(String(text));
  const markerPattern=/福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers=normalized.match(markerPattern)||[];
  if(markers.length>1)return null;
  const lottery=markers[0]||'';
  const body=normalized.replace(markerPattern,' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim().replace(/^[\s、，,:：]+/,'');
  const match=body.match(/^(\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*)\s*(?:组(?![三六]))?\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/);
  if(!match)return null;
  const selections=match[1].match(/\d{4,10}/g);
  if(selections.some(selection=>new Set(selection).size<4))return null;
  const stake=chineseAmount(match[2])*(match[3]==='倍'?10:/毛|角/.test(match[3])?0.1:1);
  if (!(stake>0)) return null;
  return {lottery,selections,stake,claimed:extractClaimedAmount(normalized)};
}

function parseMultilineSumList(text) {
  const normalized = normalizeChineseClaimedTotals(String(text)).replace(/\\(?=\s*\r?\n)/g, '');
  const markerPattern = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  const markers = normalized.match(markerPattern) || [];
  if (markers.length > 1) return null;
  const lottery = markers[0] || '福';
  const body = normalized.replace(markerPattern, ' ').replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const picks = '(\\d{1,2}(?:[\\s、，,.。/+＋;；\\-]+\\d{1,2})*)';
  const price = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const action = '(?:各打|各|打|记|买)';
  const prefix = body.match(new RegExp(`^和值\\s*[:：]?\\s*(?:${action}\\s*)?${price}\\s*${picks}$`));
  const match = prefix ? [prefix[0], prefix[3], prefix[1], prefix[2]]
    : body.match(new RegExp(`^和值\\s*[:：]?\\s*${picks}(?:\\s*${action}\\s*|\\s+)${price}$`))
      || body.match(new RegExp(`^${picks}\\s*和值\\s*[:：]?\\s*(?:${action}\\s*)?${price}$`));
  if (!match) return null;
  const sums = match[1].match(/\d{1,2}/g).map(Number);
  if (sums.some(sum => sum > 27)) return null;
  const stake = chineseAmount(match[2]) * (match[3] === '倍' ? 10 : /毛|角/.test(match[3]) ? 0.1 : 1);
  return {lottery,sums,stake,claimed:extractClaimedAmount(normalized)};
}

function parseBareSingleSumMoney(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markers = normalized.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (markers.length > 1) return null;
  const body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[，,:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ').trim();
  const match = body.match(/^(\d{1,2})\s*和值\s*(?:打|记|买)?\s*([1-9]\d+(?:\.\d+)?)$/);
  if (!match || Number(match[1]) > 27) return null;
  return { sum: Number(match[1]), stake: Number(match[2]) };
}

function parseSharedSingleDanDrag(text) {
  const marker = '(?:福彩体彩|福体|福(?:彩)?\\s*3\\s*[Dd]|福彩|体彩|排列三|排三|3\\s*[Dd]|三\\s*[DdBb]|三[弟地]|[福褔体體排])';
  const markerRegex = new RegExp(marker, 'gi'), markerMatches = [...String(text).matchAll(markerRegex)];
  if (markerMatches.length > 1) return null;
  const input = markerMatches.length ? `${markerMatches[0][0]} ${String(text).slice(0, markerMatches[0].index)} ${String(text).slice(markerMatches[0].index + markerMatches[0][0].length).replace(/^\s*[:：]/, ' ')}` : String(text);
  const pattern = new RegExp(`^\\s*(${marker})?\\s*[:：]?\\s*(?:胆码?|胆)?\\s*(\\d{2,10}|\\d(?:[ \\t]*[~～至-][ \\t]*\\d|(?:[ \\t]*[、，,./][ \\t]*|[ \\t]+)\\d)+)\\s*(?:胆[拖托]|[拖托])(?:码)?\\s*(\\d{2,10})\\s*(组三|组六)?\\s*各(?:打|买|记)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(元|米|块|毛|角|倍)(?:\\s*(?:合计|总计|共计|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$`, 'i');
  const match = input.match(pattern);
  if (!match) return null;
  const raw = match[2], range = raw.match(/^(\d)\s*[~～至]\s*(\d)$/);
  let digits;
  if (range) {
    const start = Number(range[1]), end = Number(range[2]);
    if (start > end) return null;
    digits = Array.from({length:end - start + 1}, (_, index) => String(start + index));
  } else {
    if (/[~～至]/.test(raw)) return null;
    digits = raw.match(/\d/g);
  }
  const stake = chineseAmount(match[5]) * (match[6] === '倍' ? 10 : /毛|角/.test(match[6]) ? 0.1 : 1);
  const targets = lotteryTargets(match[1] || '福');
  return { amount: Number((digits.length * stake * targets.length).toFixed(2)), claimed: match[7] ? Number(match[7]) : '', confident: true,
    danTuoParts: match[4] ? digits.map(digit => ({lottery: match[1] || '福', selection: `${digit}拖${match[3]}`, play: match[4], stake})) : [],
    reasons: [`${digits.map(digit => `${digit}拖${match[3]}`).join('、')}各${stake}元${match[4] ? `，${match[4]}` : '；未注明组三或组六，中奖玩法待确认'}`] };
}

function calculateCountedListWithTrailingPlay(text) {
  const lines = String(text).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length < 3) return null;
  const claimed = extractClaimedAmount(normalizeChineseClaimedTotals(text));
  if (/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1))) lines.pop();
  if (lines.length < 3) return null;
  const count = lines.at(-2).match(/^(?:(\d+)\s*注|注\s*[:：]?\s*(\d+))$/);
  const play = lines.at(-1).match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(直选|组选|直组|单组|组选直选|直选组选|直|单|组)\s*(?:各(?:打)?|打)?\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角|倍)$/i);
  if (!count || !play) return null;
  const source = lines.slice(0, -2).join(' ');
  if (!/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(source)) return null;
  const numbers = source.match(/\d{3}/g) || [];
  const statedCount = Number(count[1] || count[2]);
  if (numbers.length !== statedCount) return {amount:'',claimed,confident:false,
    reasons:[`原文写${statedCount}注，实际找到${numbers.length}个号码。`],needs:['请核对号码和注数。']};
  const rate = Number(play[3]) * (play[4] === '倍' ? 2 : /毛|角/.test(play[4]) ? 0.1 : 1);
  const both = /直组|单组|组选直选|直选组选/.test(play[2]);
  const amount = Number((numbers.length * rate * (both ? 2 : 1) * lotteryTargets(play[1]).length).toFixed(2));
  return {amount,claimed,confident:true,numbers,lottery:play[1],rate,direct:both || !/组/.test(play[2]),group:both || /组/.test(play[2]),reasons:[`${numbers.length}注${both ? '直选和组选各' : /组/.test(play[2]) ? '组选各' : '直选各'}${rate}元${lotteryTargets(play[1]).length === 2 ? '，福彩体彩各算一次' : ''}`]};
}

function parseSharedThreeGroupPlays(value) {
  const text = normalizeAuditNotation(String(value));
  const marker = '(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const re = new RegExp(`^\\s*${marker}\\s*[,，:：]?\\s*(\\d{3,9})\\s*((?:(?:组六|组三|复试|复式)[\\s、，,]*){3})各(?:打|记|买)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(元|米|块|毛|角)(?:\\s*[,，]\\s*(?:(?:合计|总计|共计|一共|共)\\s*)?(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$`, 'i');
  const match = text.match(re); if (!match) return null;
  const labels = match[3].match(/组六|组三|复试|复式/g).map(label => /复/.test(label) ? '复式' : label);
  if (new Set(labels).size !== 3) return null;
  const selection = match[2], size = new Set(selection).size;
  if (selection.length !== size || size < 3 || !plays.group3Multi.prizeBySize[size] || (size > 3 && (!plays.directMulti.prizeBySize[size] || !plays.group6Multi.prizeBySize[size]))) return null;
  const stake = chineseAmount(match[4]) * (/毛|角/.test(match[5]) ? 0.1 : 1);
  return {lottery:match[1],selection,size,stake,claimed:match[6] == null ? '' : Number(match[6])};
}

function parseListRateBeforePlayWithTotal(value) {
  const text = normalizeAuditNotation(String(value));
  const marker = '(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const list = '(\\d{3}(?:[\\s、，,.。/\\-]+\\d{3})*)';
  const rate = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(元|米|块|毛|角)';
  const tail = `${rate}\\s*(直选|组选|直|单|组)\\s*(?:(?:合计|总计|共计|一共|共)\\s*)?(\\d+(?:\\.\\d+)?)\\s*(元|米|块)`;
  let m=text.match(new RegExp(`^\\s*${list}\\s*${marker}\\s*${tail}\\s*$`,'i'));
  if(m) m=[m[0],m[2],m[1],...m.slice(3)];
  else m=text.match(new RegExp(`^\\s*${marker}\\s*${list}\\s*${tail}\\s*$`,'i'));
  if(!m)return null;
  const numbers=m[2].match(/\d{3}/g),stake=chineseAmount(m[3])*(/毛|角/.test(m[4])?0.1:1);
  return {lottery:m[1],numbers,stake,group:/组/.test(m[5]),claimed:Number(m[6])};
}

function parseCompactDanAndLeopard(value) {
  const text=normalizeAuditNotation(String(value));
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  const end='(?:\\s*[,，]?\\s*(?:合计|总计|共计|一共|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$';
  let m=text.match(new RegExp(`^\\s*${marker}\\s*(\\d{2,10})\\s*(?:独胆|胆码|胆)\\s*各(?:打|记|买)?\\s*${rate}${end}`,'i'));
  if(m){const stake=chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4]||'')?0.1:1);return {lottery:m[1],type:'dan',digits:[...m[2]],stake,claimed:m[5]==null?'':Number(m[5])};}
  m=text.match(new RegExp(`^\\s*${marker}\\s*豹子全包\\s*(各(?:打|记|买)?|打|记|买)?\\s*${rate}${end}`,'i'));
  if(!m)return null;
  const stake=chineseAmount(m[3])*(m[4]==='倍'?20:/毛|角/.test(m[4]||'')?0.1:1)*(m[2]?.startsWith('各')&&m[4]!=='倍'?10:1);
  return {lottery:m[1],type:'leopard',stake,claimed:m[5]==null?'':Number(m[5])};
}

function parseSharedDanRateAndDigits(value) {
  const text=normalizeAuditNotation(String(value));
  const lottery='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const digits='(\\d(?:[^\\p{L}\\p{N}]+\\d)+)';
  const rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const end='(?:\\s*(?:合计|总计|共计|一共|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$';
  let m=text.match(new RegExp(`^\\s*${lottery}\\s*(?:独胆|胆码|胆)\\s*(?:各(?:打)?|打)?\\s*${rate}\\s*${digits}${end}`,'iu'));
  if(m)return {lottery:m[1],digits:m[4].match(/\d/g),stake:chineseAmount(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3])?0.1:1),claimed:m[5]==null?'':Number(m[5])};
  m=text.match(new RegExp(`^\\s*${lottery}\\s*${digits}[^\\p{L}\\p{N}]*各(?:打|记|买)?\\s*${rate}\\s*(?:独胆|胆码|胆)${end}`,'iu'));
  if(m)return {lottery:m[1],digits:m[2].match(/\d/g),stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1),claimed:m[5]==null?'':Number(m[5])};
  return null;
}

function parseEachBareTwoCodeFly(value) {
  const text=normalizeAuditNotation(String(value));
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])?';
  const codes='(\\d{2}(?:[\\s\\p{P}\\p{S}]+\\d{2})*)';
  const price='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  const end='(?:\\s*[,，]?\\s*(?:合计|总计|共计|一共|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$';
  const m=text.match(new RegExp(`^\\s*${marker}\\s*${codes}\\s*(?:双飞|飞)?\\s*(?:各|个|每个|每注)\\s*(?:打|记|买)?\\s*${price}${end}`,'iu'));
  if (!m) {
    const bare = text.match(new RegExp(`^\\s*${marker}\\s*[:：]?\\s*(\\d{2}(?:[\\s、，,.。/\\-]+\\d{2})+)${end}`,'iu'));
    if (!bare) return null;
    return { lottery: bare[1] || '福彩', selections: bare[2].match(/\d{2}/g),
      stake: plays.doubleFly.base, claimed: bare[3] == null ? '' : Number(bare[3]) };
  }
  const selections=m[2].match(/\d{2}/g);
  const stake=chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4]||'')?0.1:1);
  return {lottery:m[1] || '福彩',selections,stake,claimed:m[5]==null?'':Number(m[5])};
}

function parseSharedRatePositionRows(value) {
  const text=normalizeAuditNotation(String(value));
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(lines.length<2)return null;
  const header=lines.shift().match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(?:直选|直)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/i);
  if(!header)return null;
  const claimed=extractClaimedAmount(text);
  if(/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1)))lines.pop();
  if(!lines.length)return null;
  const rows=[];
  for(const line of lines){
    const m=line.match(/^百(?:位)?\s*[:：]?\s*(\d+)\s*[,，、;；]?\s*十(?:位)?\s*[:：]?\s*(\d+)\s*[,，、;；]?\s*个(?:位)?\s*[:：]?\s*(\d+)$/);
    if(!m)return null;
    rows.push({hundreds:m[1],tens:m[2],ones:m[3],count:m[1].length*m[2].length*m[3].length});
  }
  const stake=chineseAmount(header[2])*(header[3]==='倍'?2:/毛|角/.test(header[3])?0.1:1);
  return {lottery:header[1],stake,rows,claimed};
}

function parsePositionDashPriceRows(value) {
  const text=normalizeAuditNotation(String(value)).replace(/\\\*/g,'*');
  const lines=text.split(/\r?\n/).map(line=>line.trim().replace(/[，,、。；;]+$/, '').trim()).filter(Boolean);
  if(lines.length<2)return null;
  const header=lines.shift().match(/^(福彩体彩|福体|福彩(?:\s*(?:3\s*[Dd]|三[弟地]))?|体彩|排列三|排三|3\s*[Dd]|三[弟地]|[福褔体體排])\s*(?:大定位|两码定位|二码定位|2码定位)\s*[:：]?$/i);
  if(!header)return null;
  if(!lines.some(line=>/^[0-9Xx*]{3}\s*(?:[-—－:：=＝]|各打|打|记|买)/i.test(line)))return null;
  const claimed=extractClaimedAmount(text);
  if(/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1)))lines.pop();
  if(!lines.length)return {incomplete:true,claimed};
  const rows=[];
  for(const line of lines){
    const m=line.match(/^([0-9Xx*]{3})\s*(?:[-—－:：=＝]|各打|打|记|买)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/i);
    if(!m)return {incomplete:true,claimed};
    const code=m[1].toUpperCase().replaceAll('*','X');
    const wildcards=code.split('X').length-1;
    if(wildcards<1||wildcards>2)return {incomplete:true,claimed};
    const stake=chineseAmount(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3]||'')?0.1:1);
    rows.push({code,stake,play:wildcards===2?'pos1':'pos2'});
  }
  return {lottery:header[1],rows,claimed};
}

function parseTrailingFixedDans(value) {
  const text=String(value).trim(),tail=text.match(/(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*$/i);if(!tail)return null;
  const body=text.slice(0,tail.index);if((body.match(/独胆/g)||[]).length<2)return null;
  const rows=[];let remaining=body;
  while(remaining){remaining=remaining.replace(/^[\s、，,；;。]+/,'');if(!remaining)break;
    const shared=remaining.match(/^独胆\s*(\d(?:\s*[、，,]\s*\d)+)\s*[、，,]?\s*各(?:打|记|买)?\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)?/);
    if(shared){const stake=Number(shared[2])*(/毛|角/.test(shared[3]||'')?0.1:1);for(const digit of shared[1].match(/\d/g))rows.push({digit,stake});remaining=remaining.slice(shared[0].length);continue;}
    const m=remaining.match(/^独胆\s*(\d)\s*[、，,]\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)?/);if(!m)return {incomplete:true};rows.push({digit:m[1],stake:Number(m[2])*(/毛|角/.test(m[3]||'')?0.1:1)});remaining=remaining.slice(m[0].length);
  }
  return rows.length?{lottery:tail[1],rows}:null;
}

function parseMixedRotorRows(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text),lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.filter(x=>/组[三六]\s*(?:直选|直)/.test(x)).length<2||!lines.some(x=>/组三\s*(?:直选|直)/.test(x)))return null;
  const rows=[];let lottery='';
  for(let line of lines){const mark=line.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*/i);if(mark){lottery=mark[1];line=line.slice(mark[0].length).trim();}
    if(!line||/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const dan=line.match(/^(?:独胆|胆)\s*(\d)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍(?:\s*(?:合计|共计|共)?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?$/);
    if(dan&&lottery){rows.push({lottery,pool:dan[1],play:'singleDigit',stake:10*chineseAmount(dan[2]),subtotal:dan[3]==null?null:Number(dan[3])});continue;}
    const m=line.match(/^(\d{2,10})\s*(组六|组三)\s*(?:直选|直)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍(?:\s*(?:合计|共计|共)?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?$/);
    if(!m||!lottery)return {incomplete:true,claimed};const play=m[2]==='组六'?'circle6':'circle3',size=m[1].length,base=plays[play].baseBySize[size];
    if(new Set(m[1]).size!==size||!base)return {incomplete:true,claimed};rows.push({lottery,pool:m[1],play,stake:base*chineseAmount(m[3]),subtotal:m[4]==null?null:Number(m[4])});
  }
  return rows.length?{rows,claimed}:{incomplete:true,claimed};
}

function parseMixedTwoCodeGroups(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text),lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length<2||!lines.some(x=>/\d{2}[-－—、，,.。/]\d{2}.*(?:组六组三|组三组六)/.test(x)))return null;
  const first=lines[0].match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(\d{2}(?:[\s、，,.。/\-]+\d{2})*)\s*(?:组六组三|组三组六)\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?))?$/i);
  if(!first)return {incomplete:true,claimed};const codes=first[2].match(/\d{2}/g);if(codes.some(x=>x[0]===x[1]))return {incomplete:true,claimed};
  const remaining=lines.slice(1).filter(x=>!/^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(x));
  if(remaining.length!==1)return {incomplete:true,claimed};
  const m=remaining[0].match(/^(\d{3}(?:[\s、，,.。/\-]+\d{3})*)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角)\s*(?:直组|单组|组直|组单)(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?))?$/);
  if(!m)return {incomplete:true,claimed};return {lottery:first[1],codes,groupStake:Number(first[3])*(/毛|角/.test(first[4])?0.1:1),numbers:m[1].match(/\d{3}/g),basicStake:chineseAmount(m[2])*(/毛|角/.test(m[3])?0.1:1),claimed};
}

function parseTrailingLotteryPositionAndGroups(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.filter(x=>/^(?:合|合计|共|计)\s*\d+(?:\.\d+)?\s*[,，]/.test(x)).length<2||!lines.some(x=>/^(?:福体|福彩体彩)\s*[:：]?\s*\d{4,10}\s*(?:组六|组三|[四五六七八九十\d]+码)/.test(x)))return null;
  const parts=[];let position={};
  for(const line of lines){
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    let m=line.match(/^(百|十|个)(?:位)?\s*[:：]?\s*(\d+)$/);
    if(m){if(position[m[1]])return {incomplete:true,claimed};position[m[1]]=m[2];continue;}
    m=line.match(/^(?:合|合计|共|计)\s*(\d+(?:\.\d+)?)\s*[,，]\s*(福彩|体彩|排列三|排三|[福体排])\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/);
    if(m){if(!position.百||!position.十||!position.个)return {incomplete:true,claimed};parts.push({type:'position',lottery:m[2],position,stake:Number(m[3])*(m[4]==='倍'?2:/毛|角/.test(m[4])?0.1:1),subtotal:Number(m[1])});position={};continue;}
    m=line.match(/^(福彩体彩|福体)\s*[:：]?\s*(\d{4,10})\s*(组六|组三|([四五六七八九十\d]+)码)\s*各(?:打|买|记)?\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(m){if(Object.keys(position).length)return {incomplete:true,claimed};const key=m[3]==='组三'?'group3Multi':'group6Multi';if(new Set(m[2]).size!==m[2].length||!plays[key].prizeBySize[m[2].length])return {incomplete:true,claimed};parts.push({type:key,lottery:m[1],pool:m[2],declaredSize:m[4]?chineseAmount(m[4]):null,stake:Number(m[5])*(m[6]==='倍'?10:/毛|角/.test(m[6]||'')?0.1:1)});continue;}
    return {incomplete:true,claimed};
  }
  return Object.keys(position).length||parts.length<3?{incomplete:true,claimed}:{parts,claimed};
}

function normalizeChatDanDrag(value) {
  const text = String(value);
  const bare = /^(体彩(?:排三|排列三)?|排列三|排三|福彩|[福褔体體])\s*[:：]?\s*(\d\s*拖\s*\d{2,9})\s+([一二两三四五六七八九十百\d]+\s*倍)(?=\s*(?:$|合计|总计|共计|共))/;
  return text.replace(bare, '$1 $2组六各$3')
    .replace(/((?:\d\s*拖\s*\d+[ \t、，,]*)+)\s*\r?\n[ \t]*(?:都是|均为)打?组六(?:的)?\s*(?:各打|各|打)?\s*(?=[一二两三四五六七八九十百\d])/g, '$1\n组六各');
}

function isUnpricedGroupDanDrag(text) {
  return /^(?:(?:福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*)?\d\s*拖\s*\d+(?:[\s、，,]+\d\s*拖\s*\d+)*\s*(?:都是|均为)?打?组六(?:的)?\s*$/.test(text.trim());
}

function parseListedStickyBets(value) {
  const text = normalizeBasicPlayColloquialisms(value).replace(/[沾粘]边(?:赖)?/g, '粘边赖').trim();
  const header = text.match(/^(福彩体彩|福体|福彩|体彩(?:排三|排列三)?|排列三|排三|[福褔体體排])\s*[:：]?\s*/);
  const body = text.slice(header?.[0].length || 0);
  const claimed = extractClaimedAmount(text);
  const lottery = header?.[1] || '福彩';
  const playsForRows = [];
  const groups = body.match(/^粘边赖\s*(组三|组六)\s*\r?\n([0-9]{1,7}(?:\s*[/／、，,]\s*[0-9]{1,7})+)\s*各\s*([一二两三四五六七八九十百\d]+)\s*倍(?:\s*(?:合计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/);
  const independent = body.match(/^一码\s*粘边赖\s*(\d(?:[\s/／、，,]+\d)+)\s*((?:(?:组三|组六)\s*[一二两三四五六七八九十百\d]+\s*倍\s*)+)$/);
  const headed = body.match(/^(组三|组六)\s*粘边赖\s*([一二两三四五六七八九十百\d]+)\s*倍\s*\r?\n((?:胆\s*\d[ \t]*\r?\n)+)[ \t]*\d+\s*[×*xX]\s*\d+\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  if (groups) playsForRows.push({ label: groups[1], times: chineseAmount(groups[3]), picks: groups[2].split(/\s*[/／、，,]\s*/) });
  if (independent) {
    for (const [, label, rate] of independent[2].matchAll(/(组三|组六)\s*([一二两三四五六七八九十百\d]+)\s*倍/g)) {
      playsForRows.push({ label, times: chineseAmount(rate), picks: independent[1].match(/\d/g) });
    }
  }
  if (headed) playsForRows.push({ label: headed[1], times: chineseAmount(headed[2]), picks: headed[3].match(/\d/g) });
  if (!playsForRows.length) return null;
  const parts = playsForRows.flatMap(({ label, times, picks }) => picks.map(pick => {
    const play = label === '组三' ? plays.sticky3 : plays.sticky6;
    const digits = [...new Set(pick)];
    return { label, play, digits, times, base: play.baseByCount[digits.length] };
  }));
  return { lottery, claimed: headed ? Number(headed[4]) : claimed, parts };
}

function rewriteStructuredCommonBets(value) {
  const raw=String(value).replace(/\\(?=\s*\r?\n)/g,'').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' '),text=raw.trim();
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])',amt='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  const pricedPositionHeader = text.match(/^(福彩|体彩|排列三|排三|福体|福彩体彩|[福褔体體排])\s*[:：]?\s*(?:复试|复式)\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)\s+(百位?\s*[:：]?\s*\d+)\s+(十位?\s*[:：]?\s*\d+)\s+(个位?\s*[:：]?\s*\d+)(?:\s*(?:合计|总计|共计|共)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?$/);
  if (pricedPositionHeader) {
    const [, lottery, rate, unit, hundreds, tens, ones, total] = pricedPositionHeader;
    return {
      parts: [`${lottery} ${hundreds} ${tens} ${ones} 各${rate}${unit}`],
      claimed: total == null ? '' : Number(total)
    };
  }
  const basicAndLeopard = text.match(/^(?:(福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*)?(\d{3}(?:[\s、，,.。/+＋-]+\d{3})*)\s*([零〇一二两三四五六七八九十百\d]+\s*(?:直|单)\s*[零〇一二两三四五六七八九十百\d]+\s*组)\s*[,，;；]?\s*((\d)\5\5)\s*([零〇一二两三四五六七八九十百\d]+)\s*倍\s*(福彩|体彩|排列三|排三|[福褔体體排])?\s*$/);
  if (basicAndLeopard && (!basicAndLeopard[1] || !basicAndLeopard[7])) {
    const [, prefix, picks, play, leopard, , times, suffix] = basicAndLeopard;
    const lottery = prefix || suffix || '福彩';
    return {
      parts: [`${lottery} ${picks.match(/\d{3}/g).join(' ')} ${play}`, `${lottery} ${leopard} 直${times}倍`],
      claimed: ''
    };
  }
  const rotorHeaderSections = text.split(/\r?\n(?=[ \t]*(?:福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])\s*(?:直选|直|单)\s*\d)/);
  const rotorSections = rotorHeaderSections.map(section => section.trim().match(
    /^(福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)\s*(?:转子|转圈|全倒)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍\s*\r?\n\s*(\d{3}(?:[\s、，,.。/+＋;；-]+\d{3})*)\s*$/));
  if (rotorSections.every(Boolean)) return {
    parts: rotorSections.flatMap(([, lottery, stake, unit, times, picks]) => {
      const numbers = picks.match(/\d{3}/g).join(' ');
      return [`${lottery} ${numbers} 直各${stake}${unit}`, `${lottery} ${numbers} 转子各${times}倍`];
    }),
    claimed: ''
  };
  const trailingCombo = text.match(/^(\d{3})\s*(福彩|体彩|排三|排列三|[福褔体體排])\s*(一直一组|一单一组)\s*\r?\n(\d{4,10})\s*(福彩|体彩|排三|排列三|[福褔体體排])\s*(组三|组六)\s*([一二两三四五六七八九十百\d]+)\s*倍$/);
  if (trailingCombo) {
    const [, single, singleLottery, basic, pool, poolLottery, group, times] = trailingCombo;
    return { parts: [`${singleLottery}${single}${basic}`, `${poolLottery}${pool}${group}${times}倍`], claimed: '' };
  }
  const positionSubtotal = text.match(/^(福彩|体彩|排列三|排三|三[弟地]|[福褔体體排])\s*定位\s*百位?\s*(\d+)\s*十位?\s*(\d+)\s*个位?\s*(\d+)\s*(一直|一单)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)$/);
  if (positionSubtotal) {
    const [, lottery, hundreds, tens, ones, , total] = positionSubtotal;
    return { parts: [`${lottery}百位${hundreds} 十位${tens} 个位${ones}各2元`], claimed: Number(total) };
  }
  let m=text.match(new RegExp(`^${marker}\\s*(组三组六|组六组三)\\s*(\\d{3,10})\\s*[,，、]?\\s*各(?:买|打|记)?\\s*${amt}(?:\\s*(?:合计|总计|共计|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?$`,'i'));
  if(m)return {parts:[`${m[1]}${m[3]}${m[2]}各${m[4]}${m[5]||''}`],claimed:m[6]==null?'':Number(m[6])};
  m=text.match(new RegExp(`^(\\d{3}(?:[\\s、，,.。/\\-+]+\\d{3})*)\\s*${marker}\\s*(组选|组|直选|直|单)\\s*${amt}\\s*(\\d+)\\s*注\\s*(\\d+(?:\\.\\d+)?)\\s*(元|米|块)$`,'i'));
  if(m){const numbers=m[1].match(/\d{3}/g);if(numbers.length!==Number(m[6]))return {incomplete:true,claimed:Number(m[7])};return {parts:[`${m[2]}${numbers.join(' ')}${m[3]}${m[4]}${m[5]||''}`],claimed:Number(m[7])};}
  m=text.match(new RegExp(`^${marker}\\s*[:：]?\\s*(\\d)\\s*[-－—~～]\\s*(\\d)\\s*胆拖\\s*(\\d{2,9})\\s*(组六|组三)\\s*各(?:买|打|记)?\\s*${amt}$`,'i'));
  if(m){if(m[2]===m[3]||m[4].includes(m[2])||m[4].includes(m[3]))return {incomplete:true,claimed:''};return {parts:[`${m[1]}${m[2]}拖${m[4]} ${m[3]}拖${m[4]}${m[5]}各${m[6]}${m[7]||''}`],claimed:''};}
  const scoped = text.split(/\r?\n(?=(?:福彩|体彩|排列三|排三|[福褔体體排])[ \t]*[:：]?[ \t]*\r?\n)/);
  if (scoped.length > 1) {
    const positionSections = scoped.map(section => section.trim().match(
      /^(福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*百(?:位)?\s*[:：]?\s*(\d+)\s*十(?:位)?\s*[:：]?\s*(\d+)\s*个(?:位)?\s*[:：]?\s*(\d+)\s+([\d.]+)\s*(倍|元|米|块|毛|角)(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?))?(?:\s*\r?\n(?:总计|合计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/));
    if (positionSections.every(Boolean)) return {
      parts: positionSections.map(([, lottery, hundreds, tens, ones, rate, unit]) => `${lottery}百位${hundreds} 十位${tens} 个位${ones} ${rate}${unit}`),
      subtotals: positionSections.map(section => section[7] == null ? null : Number(section[7])),
      claimed: extractClaimedAmount(text)
    };
    const mixedSections = scoped.map(section => section.trim().match(
      /^(福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*(\d{3}(?:[\s、，,.。/\-]+\d{3})*)\s+(直组\s*\d+(?:\.\d+)?\s*(?:米|元|毛|角|块))\s+(\d{4,10})\s*(组六|组三)\s*(\d+(?:\.\d+)?)\s*(米|元|毛|角|块|快)?(?:\s*\r?\n(?:总计|合计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?)?$/));
    if (mixedSections.every(Boolean)) return {
      parts: mixedSections.flatMap(([, lottery, numbers, rates, pool, play, stake, unit]) =>
        [`${lottery} ${numbers.replace(/\s+/g, ' ')} ${rates}`, `${lottery} ${pool}${play}${stake}${unit === '快' ? '块' : unit || '元'}`]),
      claimed: extractClaimedAmount(text)
    };
  }
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),head=lines[0]?.match(new RegExp(`^${marker}$`,'i'));
  if(!head||lines.length<7||!/^百(?:位)?\s*\d+$/.test(lines[1])||!/^十(?:位)?\s*\d+$/.test(lines[2])||!/^个(?:位)?\s*\d+$/.test(lines[3]))return null;
  const claimed=extractClaimedAmount(text),positionRate=lines[4].match(/^([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?))?$/);
  if(!positionRate)return {incomplete:true,claimed};
  const parts=[`${head[1]}${lines[1]}${lines[2]}${lines[3]} ${positionRate[1]}${positionRate[2]}`],subtotals=[positionRate[3]==null?null:Number(positionRate[3])];let pending=[];
  for(const line of lines.slice(5)){
    if(/^(?:合计|总计|共计|一共|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(/^\d{3}(?:[\s、，,.。/\-+]+\d{3})*[\s、，,.。/\-+]*$/.test(line)){pending.push(...line.match(/\d{3}/g));continue;}
    const rate=line.match(/^([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?\s*(?:直|单)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?\s*组(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?))?$/);
    if(!rate||!pending.length)return {incomplete:true,claimed};parts.push(`${head[1]}${pending.join(' ')} ${rate[1]}${rate[2]||''}直${rate[3]}${rate[4]||''}组`);subtotals.push(rate[5]==null?null:Number(rate[5]));pending=[];
  }
  return pending.length||parts.length<2?{incomplete:true,claimed}:{parts,subtotals,claimed};
}

function parseTwoCodeGroupAndFly(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const body=text.replace(/(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').trim();
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])?';
  const pairs='(\\d{2}(?:[\\s、，,.。/\\-+]+\\d{2})*)';
  const playsText='(?:组三(?:双飞|飞)|(?:双飞|飞)组三)';
  const price='各(?:打|记|买)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  let m=body.match(new RegExp(`^\\s*${marker}\\s*${pairs}\\s*${marker}\\s*${playsText}\\s*${price}\\s*$`,'i'));
  if(m){if(m[1]&&m[3])return {incomplete:true,claimed};return build(m[1]||m[3],m[2],m[4],m[5]);}
  m=body.match(new RegExp(`^\\s*${marker}\\s*${playsText}\\s*${pairs}\\s*${price}\\s*$`,'i'));
  if(m)return build(m[1],m[2],m[3],m[4]);
  return null;
  function build(lottery,raw,amount,unit){const codes=raw.match(/\d{2}/g);if(codes.some(x=>x[0]===x[1]))return {incomplete:true,claimed};return {lottery:lottery||'福彩',codes,stake:chineseAmount(amount)*(unit==='倍'?10:/毛|角/.test(unit||'')?0.1:1),claimed};}
}

function parseSingleFlyAmountRows(value) {
  const text=String(value).replace(/\\(?=\s*\r?\n)/g,'').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' '),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=lines.shift()?.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])?\s*单飞\s*[:：]?$/i);if(!header)return null;
  const rows=[];
  for(const line of lines){
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const m=line.match(/^(\d)\s*(?:二|=|＝|:|：|\/|／|-)\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(!m)return {incomplete:true,claimed};rows.push({digit:m[1],stake:Number(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3]||'')?0.1:1)});
  }
  return rows.length?{lottery:header[1]||'福彩',rows,claimed}:{incomplete:true,claimed};
}

function parseStarPositionRows(value) {
  const text=String(value).replace(/\\(?=\s*\r?\n)/g,'').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' '),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.some(line=>/(?:\d{2}星|\d星\d|星\d{2})/.test(line)))return null;
  let lottery='';const rows=[];
  for(let line of lines){
    const head=line.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]?\s*/i);if(head){lottery=head[1];line=line.slice(head[0].length).trim();}
    if(!line||/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const m=line.match(/^((?:\d{2}星|\d星\d|星\d{2}))\s*(?:二|=|＝|:|：|\/|／|-)\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(!m)return {incomplete:true,claimed};rows.push({lottery:lottery||'福彩',code:m[1].replace('星','X'),stake:Number(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3]||'')?0.1:1)});
  }
  return rows.length?{rows,claimed}:{incomplete:true,claimed};
}

function parseGuardGroupWithSharedFly(value) {
  const text=normalizeAuditNotation(String(value)).replace(/[\s、，,；;。]+/g,'');
  const claimed=extractClaimedAmount(text);
  const header=text.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])(\d{4,10})(?:二|=|＝)(\d+(?:\.\d+)?)(元|米|块)?防(?:组三)?(\d+(?:\.\d+)?)(元|米|块)?([0-9一二三四五六七八九零])飞([0-9一二三四五六七八九零])(?:二|=|＝)(\d+(?:\.\d+)?)(元|米|块)?/i);
  if(!header){if(/^(?:福彩|福|体彩|体|排三|排列三)\d{4,10}(?:二|=|＝)\d+防/.test(text)&&/飞/.test(text))return {incomplete:true,claimed};return null;}
  const pool=header[2],anchor=String(chineseAmount(header[7])),first=String(chineseAmount(header[8]));
  if(new Set(pool).size!==pool.length||!plays.group6Multi.prizeBySize[pool.length]||!plays.group3Multi.prizeBySize[pool.length]||anchor===first)return {incomplete:true,claimed};
  const flies=[{pair:anchor+first,stake:Number(header[9])}];let remaining=text.slice(header[0].length);
  while(remaining){if(/^(?:合计|总计|共计|一共|共)\d+(?:\.\d+)?(?:元|米|块)?$/.test(remaining))break;
    const m=remaining.match(/^飞([0-9一二三四五六七八九零])(?:二|=|＝)(\d+(?:\.\d+)?)(?:元|米|块)?/);if(!m)return {incomplete:true,claimed};
    const digit=String(chineseAmount(m[1]));if(anchor===digit)return {incomplete:true,claimed};flies.push({pair:anchor+digit,stake:Number(m[2])});remaining=remaining.slice(m[0].length);
  }
  return {lottery:header[1],pool,group6:Number(header[3]),group3:Number(header[5]),flies,claimed};
}

function parsePlusSeparatedRateBlocks(value) {
  const text=String(value).replace(/\\(?=\s*\r?\n)/g,'').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' ');
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),claimed=extractClaimedAmount(text);
  const header=lines.shift()?.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]?$/i);
  const rateStart=/^(?:直组|单组|组直|组单|\d+(?:\.\d+)?(?:倍|元|米|块)?(?:直|单))/;
  const firstRate=lines.findIndex(x=>rateStart.test(x));
  if(!header||!lines.some(line=>/^\d{3}\s*[+＋]\s*\d{3}\b/.test(line))||firstRate<0||!lines.slice(firstRate+1).some(x=>/^\d{3}(?:[\s、，,.。/+＋-]+\d{3})*[\s、，,.。/+＋-]*$/.test(x)))return null;
  const parts=[];let numbers=[];
  const valuePattern='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)';
  const unit='(倍|元|米|块|毛|角)?';
  const stake=(n,u)=>chineseAmount(n)*(u==='倍'||(!u&&!n.includes('.'))?2:/毛|角/.test(u||'')?0.1:1);
  for(const line of lines){
    if(/^(?:总)?(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(/^\d{3}(?:[\s、，,.。/+＋-]+\d{3})*[\s、，,.。/+＋-]*$/.test(line)){numbers.push(...line.match(/\d{3}/g));continue;}
    let m=line.match(new RegExp(`^(?:直组|单组|组直|组单)\\s*${valuePattern}\\s*(倍|元|米|块|毛|角)(?:\\s*(?:[=＝]|合计|共)?\\s*(\\d+(?:\\.\\d+)?))?$`));
    let direct,group,subtotal;if(m){direct=group=stake(m[1],m[2]);subtotal=m[3];}else{
      m=line.match(new RegExp(`^${valuePattern}\\s*${unit}\\s*(?:直|单)\\s*${valuePattern}\\s*${unit}\\s*组(?:\\s*(?:[=＝]|合计|共)?\\s*(\\d+(?:\\.\\d+)?))?$`));
      if(!m)return {incomplete:true,claimed};direct=stake(m[1],m[2]);group=stake(m[3],m[4]);subtotal=m[5];
    }
    if(!numbers.length)return {incomplete:true,claimed};parts.push({numbers,direct,group,subtotal:subtotal==null?null:Number(subtotal)});numbers=[];
  }
  return numbers.length||parts.length<2?{incomplete:true,claimed}:{lottery:header[1],parts,claimed};
}

function parseBasicListWithTrailingLotteryTotal(value) {
  const text=String(value).replace(/\\(?=\s*\r?\n)/g,'').replace(/&#(?:x0?9|x20|9|32);|&nbsp;/gi,' ');
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const marker=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]?$/i;
  const lottery=lines.shift();if(!lottery||!marker.test(lottery)||lines.length<3)return null;
  const tail=lines.pop().match(/^(?:各)?(?:一直一组|一组一直|一单一组|一组一单)\s*(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*([0-9]+(?:\.[0-9]+)?)\s*(?:元|米|块)?$/i);
  if(!tail)return null;
  const first=lotteryTargets(lottery),second=lotteryTargets(tail[1]);
  if(first.length!==second.length||first.some(x=>!second.includes(x)))return {incomplete:true,claimed:Number(tail[2])};
  const numbers=[];for(const line of lines){if(!/^\d{3}(?:[\s、，,.。/+＋-]+\d{3})*[\s、，,.。/+＋-]*$/.test(line))return {incomplete:true,claimed:Number(tail[2])};numbers.push(...line.match(/\d{3}/g));}
  return numbers.length?{lottery,numbers,claimed:Number(tail[2])}:{incomplete:true,claimed:Number(tail[2])};
}

function parsePrefixGroupSlashPrice(value) {
  const text=normalizeAuditNotation(String(value));
  const m=text.match(/^\s*(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(组六|组三)\s*(\d{4,10})\s*[/／]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?(?:\s*(?:合计|总计|共计|一共|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?\s*$/i);
  if(!m)return null;
  const play=m[2]==='组六'?'group6Multi':'group3Multi';if(new Set(m[3]).size!==m[3].length||!plays[play].prizeBySize[m[3].length])return {incomplete:true,claimed:m[6]==null?'':Number(m[6])};
  return {lottery:m[1],play,pool:m[3],stake:chineseAmount(m[4])*(m[5]==='倍'?10:/毛|角/.test(m[5]||'')?0.1:1),claimed:m[6]==null?'':Number(m[6])};
}

function parseScopedBasicGroupFly(value) {
  const text=normalizeAuditNotation(String(value)).replace(/^总(?=[ \t]*[:：]?[ \t]*\d+(?:\.\d+)?[ \t]*(?:元|米|块)?[ \t]*$)/gm,'总计'),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const marker=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]\s*/i;
  const labels=lines.map(x=>x.match(marker)).filter(Boolean);
  if(labels.length<2||new Set(labels.flatMap(x=>lotteryTargets(x[1]))).size<2||!/(?:各)?(?:一直一组|一组一直|一单一组|一组一单)/.test(text)||!/(?:双飞|飞)\s*\d{1,2}/.test(text))return null;
  let lottery='',pending=[];const parts=[];
  for(let line of lines){
    const label=line.match(marker);if(label){if(pending.length)return {incomplete:true,claimed};lottery=label[1];line=line.slice(label[0].length).trim();}
    if(!line||/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(!lottery)return {incomplete:true,claimed};
    if(/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(line)){pending.push(...line.match(/\d{3}/g));continue;}
    if(/^(?:各)?(?:一直一组|一组一直|一单一组|一组一单)$/.test(line)){if(!pending.length)return {incomplete:true,claimed};parts.push({lottery,type:'basic',numbers:pending});pending=[];continue;}
    if(pending.length)return {incomplete:true,claimed};
    let m=line.match(/^(\d{4,10})\s*(组六组三|组三组六|组六|组三)\s*(各)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(m){const pool=m[1],size=pool.length;if(new Set(pool).size!==size)return {incomplete:true,claimed};const stake=chineseAmount(m[4])*(m[5]==='倍'?10:/毛|角/.test(m[5]||'')?0.1:1);for(const play of m[2].match(/组三|组六/g)){const key=play==='组六'?'group6Multi':'group3Multi';if(!plays[key].prizeBySize[size])return {incomplete:true,claimed};parts.push({lottery,type:key,pool,stake});}continue;}
    m=line.match(/^(?:双飞|飞)\s*(\d{1,2}(?:[\s、，,.。/\-]+\d{1,2})*)\s*各(?:打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?$/);
    if(m){const pairs=m[1].match(/\d{1,2}/g);if(pairs.some(x=>x.length===2&&x[0]===x[1]))return {incomplete:true,claimed};parts.push({lottery,type:'fly',pairs,stake:chineseAmount(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3]||'')?0.1:1)});continue;}
    return {incomplete:true,claimed};
  }
  return pending.length||!parts.length?{incomplete:true,claimed}:{parts,claimed};
}

function parseRepeatedBasicBlocks(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]?$/i;
  if(lines.filter(x=>header.test(x)).length<2||lines.filter(x=>/^(?:直组|单组|直|单)\s*(?:\d|[零〇一二两三四五六七八九十])/.test(x)).length<2)return null;
  const parts=[];let lottery='',numbers=[],reportedAddends=[];
  const amount='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
  const stake=(n,u)=>chineseAmount(n)*(u==='倍'||(!u&&!n.includes('.'))?2:/毛|角/.test(u||'')?0.1:1);
  for(let line of lines){
    if(header.test(line)){if(numbers.length)return {incomplete:true,claimed};lottery=line;continue;}
    const fly=line.match(/^(福彩|福|体彩|体|排列三|排三)?\s*(\d{2}(?:[.。、,，/\s-]+\d{2})*)[\s.。、,，]*?(?:双飞|飞)\s*(?:各(?:打|记|买)?)?\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?:\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?$/);
    if(fly){if(numbers.length)return {incomplete:true,claimed};lottery=fly[1]||lottery;if(!lottery)return {incomplete:true,claimed};parts.push({lottery,numbers:[],direct:0,group:0,flies:fly[2].match(/\d{2}/g),flyStake:Number(fly[3]),subtotal:fly[5]==null?null:Number(fly[5])});continue;}
    const inline=line.match(/^(福彩|福|体彩|体|排列三|排三)?\s*(\d{3}(?:[\s、，,.。/\-]+\d{3})*)[\s、，,.。/\-]*((?:直|单).+)$/);
    if(inline){if(inline[1])lottery=inline[1];if(!lottery)return {incomplete:true,claimed};numbers.push(...inline[2].match(/\d{3}/g));line=inline[3];}
    const leopard=line.match(/^(福彩|福|体彩|体|排三|排列三)?\s*豹子\s*(\d+(?:\.\d+)?|一|二|两|三)\s*(元|米|块)\s*(?:合计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(leopard&&!numbers.length){const unit=chineseAmount(leopard[2]);parts.push({lottery:leopard[1]||lottery,numbers:[],direct:0,group:0,leopard:unit*10,subtotal:Number(leopard[4])});continue;}
    const sumFormula = line.match(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*(\d+(?:\.\d+)?(?:\s*[+＋]\s*\d+(?:\.\d+)?)+)\s*[=＝]\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/);
    if (sumFormula) {
      reportedAddends = sumFormula[1].split(/[+＋]/).map(Number);
      continue;
    }
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*(?:\d+(?:\.\d+)?\s*[+＋×*]\s*)*\d+(?:\.\d+)?(?:\s*[=＝]\s*\d+(?:\.\d+)?)?\s*(?:元|米|块)?$/.test(line))continue;
    const numberLine=line.match(/^(福彩|福|体彩|体|排列三|排三)?\s*(\d{3}(?:[\s、，,.。/\-]+\d{3})*)[\s、，,.。/\-]*$/);
    if(numberLine){if(numberLine[1])lottery=numberLine[1];if(!lottery)return {incomplete:true,claimed};numbers.push(...numberLine[2].match(/\d{3}/g));continue;}
    const subtotal=line.match(/(?:合计|总计|共计|共)\s*(?:(?:\d+(?:\.\d+)?\s*[+＋×*]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*)?(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*$/);
    if(subtotal)line=line.slice(0,subtotal.index).trim();
    let m=line.match(new RegExp(`^(?:直组|单组|组直|组单)\\s*(?:各)?\\s*${amount}$`));
    let direct,group;if(m){direct=group=stake(m[1],m[2]);}else{
      m=line.match(new RegExp(`^(?:直|单)\\s*${amount}\\s*(?:组选|组)\\s*${amount}$`));
      if(!m)return {incomplete:true,claimed};direct=stake(m[1],m[2]);group=stake(m[3],m[4]);
    }
    if(!lottery||!numbers.length)return {incomplete:true,claimed};
    parts.push({lottery,numbers,direct,group,subtotal:subtotal?Number(subtotal[1]):null});numbers=[];
  }
  return numbers.length||!parts.length?{incomplete:true,claimed}:{parts,claimed,reportedAddends};
}

function parseSeparatePositionMulti(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=/^(福彩|体彩|福|体|排三|排列三|3\s*[Dd])$/i;
  if(lines.filter(x=>header.test(x)).length<2||!lines.some(x=>/个(?:位)?\s*\d+\s*(?:复试|复式)/.test(x)))return null;
  const parts=[];let lottery='',positions={};
  for(const line of lines){
    if(header.test(line)){if(Object.keys(positions).length)return {incomplete:true,claimed};lottery=line;continue;}
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const m=line.match(/^(百|十|个)(?:位)?\s*[:：]?\s*(\d+)(?:\s*(?:复试|复式)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角))?$/);
    if(!m||!lottery||positions[m[1]])return {incomplete:true,claimed};
    positions[m[1]]=m[2];
    if(m[3]){if(!positions.百||!positions.十||!positions.个)return {incomplete:true,claimed};parts.push({lottery,positions,stake:chineseAmount(m[3])*(m[4]==='倍'?2:/毛|角/.test(m[4])?0.1:1)});positions={};}
  }
  return Object.keys(positions).length||parts.length<2?{incomplete:true,claimed}:{parts,claimed};
}

function parseHeadedListsWithDantuo(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!/\d\s*拖\s*\d/.test(text)||lines.filter(x=>/^(?:福|福彩|体|体彩)?(?:直组|单组|组直|组单|组选|直选|组|直|单)\s*(?:各\s*)?(?:\d+\.\d+|[一二两三四五六七八九十]+|\d+)\s*(?:元|米|块|毛|角|=|＝)/.test(x)).length<2)return null;
  const parts=[];let lottery='';
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])?';
  const rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)(元|米|块|毛|角)?';
  const label='(直组|单组|组直|组单|组选|直选|组|直|单)';
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    let m=line.match(new RegExp(`^${marker}\\s*${label}\\s*(?:各\\s*)?${rate}(?:\\s*(?:[=＝]\\s*)?(\\d+(?:\\.\\d+)?))?$`));
    let nums=null,play,value,unit,subtotal;
    if(m){if(m[1])lottery=m[1];play=m[2];value=m[3];unit=m[4];subtotal=m[5];
      nums=[];
      while (/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(lines[i+1] || '')) {
        nums.push(...lines[++i].match(/\d{3}/g));
      }
      if (!nums.length) return {incomplete:true,claimed};
    }else{
      m=line.match(new RegExp(`^${marker}\\s*(\\d{3}(?:[\\s、，,.。/\\-]+\\d{3})*)\\s*${label}\\s*${rate}(?:\\s*[=＝]\\s*(\\d+(?:\\.\\d+)?))?$`));
      if(m){if(m[1])lottery=m[1];nums=m[2].match(/\d{3}/g);play=m[3];value=m[4];unit=m[5];subtotal=m[6];}
    }
    if(nums){if(!lottery||(!unit&&!value.includes('.')))return {incomplete:true,claimed};const stake=chineseAmount(value)*(/毛|角/.test(unit||'')?0.1:1),direct=/直|单/.test(play),group=/组/.test(play);parts.push({type:'numbers',lottery,nums,stake,direct,group,subtotal:subtotal==null?null:Number(subtotal)});continue;}
    m=line.match(/^(\d)跨\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
    if(m&&lottery){parts.push({type:'special',lottery,source:`${lottery}${m[1]}跨${m[2]}元`});continue;}
    const dan = line.match(new RegExp(`^${marker}\\s*((?:胆\\s*)?\\d+拖\\d+.*)$`));
    if (dan && (dan[1] || lottery)) {
      lottery = dan[1] || lottery;
      parts.push({ type: 'special', lottery, source: `${lottery}${dan[2]}` });
      continue;
    }
    return {incomplete:true,claimed};
  }
  return parts.length?{parts,claimed}:null;
}

function parsePricedGroupRows(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=lines.shift()?.match(/^(福彩\s*3\s*[Dd]|福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]?$/i);
  if(!header||lines.filter(x=>/^组(?:选)?(?=\s*\d{3})/.test(x)).length<2)return null;
  const parts=[];
  for(let line of lines){
    line=line.replace(/[。；;]+$/,'');
    if(/^(?:此单|本单)?(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const m=line.match(/^组(?:选)?\s*(\d{3}(?:[\s.。·、，,/／-]+\d{3})*)[\s.。·、，,]*?(?:计\s*(\d+)\s*注[\s.。·、，,]*)?(?:各打|各|打)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|组|元|米|块|毛|角)(?:[\s.。·、，,]*(?:计|合计|共计|共)\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)?)?$/);
    if(!m)return {incomplete:true,claimed};
    const numbers=m[1].match(/\d{3}/g);
    if(m[2]&&Number(m[2])!==numbers.length)return {incomplete:true,claimed};
    const stake=chineseAmount(m[3])*((m[4]==='倍'||m[4]==='组')?2:/毛|角/.test(m[4])?0.1:1);
    const subtotal=m[5]==null?null:Number(m[5])*( /毛|角/.test(m[6]||'')?0.1:1);
    if(!(stake>0))return {incomplete:true,claimed};
    parts.push({numbers,stake,subtotal});
  }
  return parts.length?{lottery:header[1],parts,claimed}:null;
}

function parseDistinctDirectMulti(value) {
  const text=normalizeAuditNotation(String(value)),claimed=extractClaimedAmount(text);
  let body=text.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/,'').replace(/\s+/g,'');
  const marker=body.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])[,，:：]?/i);
  if(!marker)return null;
  body=body.slice(marker[0].length);
  const annotation=body.match(/[（(]([零〇一二两三四五六七八九十]+|\d+)(?:个)?(?:号|码)[）)]/);
  if(annotation)body=body.replace(annotation[0],'');
  const play='(?:(?:单选|直选|单|直)组六(?:复试|复式)|组六(?:复试|复式)(?:单选|直选|单|直))';
  const rate='(?:各打|各|每注|打)?([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)(倍|元|米|块|毛|角)';
  let m=body.match(new RegExp(`^${play}[，,、:：]?(\\d{3,10})[，,、:：]?${rate}$`));
  if(!m)m=body.match(new RegExp(`^(\\d{3,10})[，,、:：]?${play}[，,、:：]?${rate}$`));
  if(!m)return null;
  const digits=m[1],size=digits.length;
  if(new Set(digits).size!==size||(annotation&&chineseAmount(annotation[1])!==size))return {incomplete:true,claimed};
  const stake=chineseAmount(m[2])*(m[3]==='倍'?2:/毛|角/.test(m[3])?0.1:1);
  return {lottery:marker[1],digits,stake,count:size*(size-1)*(size-2),claimed};
}

function parseGroupSixDirectRotors(value) {
  const text=normalizeAuditNotation(String(value)).trim();
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const selections='(\\d{3}(?:[\\s、，,.。/\\-]+\\d{3})*)';
  const stake='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const subtotal='(?:\\s*[,，]?\\s*(?:(?:合计|总计|共计|一共|共)\\s*)?(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?';
  const m=text.match(new RegExp(`^${marker}\\s*${selections}[\\s、，,.。/\\-]*组六\\s*(?:直选|直|单)\\s*(?:各打|各|打)?\\s*${stake}${subtotal}\\s*$`,'i'));
  if(!m)return null;
  const numbers=m[2].match(/\d{3}/g);
  if(numbers.some(number=>new Set(number).size!==3))return null;
  const perNumber=chineseAmount(m[3])*(m[4]==='倍'?12:/毛|角/.test(m[4])?0.6:6);
  return {lottery:m[1],numbers,stake:perNumber,claimed:m[5]==null?'':Number(m[5])};
}

function parseExplicitSingleSelectRows(value) {
  const text=String(value||'').replace(/\\(?=\s*\r?\n)/g,'').trim();
  const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const marker=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：,，]?\s*/i;
  const rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const nums='(\\d{3}(?:[\\s、，,.。/＋+!！-]+\\d{3})*)';
  let lottery='福彩',parts=[],pending=null,claimed=extractClaimedAmount(text),recognized=false;
  const stake=(n,u)=>chineseAmount(n)*(u==='倍'?2:/毛|角/.test(u)?0.1:1);
  for(let line of lines){
    if(/^(?:合计|总计|共计|共|合)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    const mark=line.match(marker);if(mark){if(pending)return null;lottery=mark[1];line=line.slice(mark[0].length).trim();if(!line)continue;}
    if(pending){if(!new RegExp(`^${nums}$`).test(line))return null;parts.push({lottery:pending.lottery,numbers:line.match(/\d{3}/g),direct:pending.direct,group:0});pending=null;recognized=true;continue;}
    let m=line.match(new RegExp(`^单(?:选)?\\s*(?:各(?:打|买|记)?)?\\s*${rate}\\s*${nums}$`));
    if(m){parts.push({lottery,numbers:m[3].match(/\d{3}/g),direct:stake(m[1],m[2]),group:0});recognized=true;continue;}
    m=line.match(new RegExp(`^单(?:选)?\\s*(?:各(?:打|买|记)?)?\\s*${rate}$`));
    if(m){pending={lottery,direct:stake(m[1],m[2])};continue;}
    m=line.match(new RegExp(`^${nums}\\s*单选\\s*(?:各)?\\s*${rate}\\s*组选\\s*(?:各)?\\s*${rate}$`));
    if(m){parts.push({lottery,numbers:m[1].match(/\d{3}/g),direct:stake(m[2],m[3]),group:stake(m[4],m[5])});recognized=true;continue;}
    const segment=new RegExp(`\\s*${nums}\\s*单选\\s*(?:各)?\\s*${rate}\\s*`,'y');
    let pos=0,rows=[];while(pos<line.length){segment.lastIndex=pos;const part=segment.exec(line);if(!part||part.index!==pos)break;rows.push({lottery,numbers:part[1].match(/\d{3}/g),direct:stake(part[2],part[3]),group:0});pos=segment.lastIndex;}
    if(pos===line.length&&rows.length>=2){parts.push(...rows);recognized=true;continue;}
    return null;
  }
  return recognized&&!pending&&parts.length?{parts,claimed}:null;
}

function parseBasicHeadedBlocks(value) {
  const text=normalizeAuditNotation(String(value));
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const marker=lines.shift()?.match(/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[,，:：]?$/i);
  if(!marker)return null;
  const claimed=extractClaimedAmount(text);
  if(/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1)))lines.pop();
  const isHeader=line=>/^(?:直选|组选|直|单|组)\s*[:：]?$/i.test(line);
  if(lines.filter(isHeader).length<2)return null;
  if(lines.some(line=>!isHeader(line)&&/[^\d\s、，,.。/\-零〇一二两三四五六七八九十百元米块毛角倍各每注个打记买]/.test(line)))return null;
  const parts=[];let current=null;
  const finish=()=>{
    if(!current)return false;
    const body=current.lines.join(' ').trim();
    const price=body.match(/(?:各(?:打|记|买)?|每注|每个|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)\s*$/);
    if(!price)return false;
    const numbersText=body.slice(0,price.index).trim();
    if(!/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(numbersText))return false;
    const numbers=numbersText.match(/\d{3}/g);
    const stake=chineseAmount(price[1])*(price[2]==='倍'?2:/毛|角/.test(price[2])?0.1:1);
    parts.push({group:/组/.test(current.play),numbers,stake});return true;
  };
  for(const line of lines){
    if(isHeader(line)){if(current&&!finish())return {incomplete:true,claimed};current={play:line,lines:[]};}
    else if(current)current.lines.push(line);else return null;
  }
  if(!current||!finish())return {incomplete:true,claimed};
  return {lottery:marker[1],parts,claimed};
}

function parseNumberBlocksWithLotteryRates(value) {
  const text=normalizeAuditNotation(String(value));
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const claimed=extractClaimedAmount(text);
  if(/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(lines.at(-1)||''))lines.pop();
  const numberLine=/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/;
  const sharedRate = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(?:直组|单组|组直|组单)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/i;
  const rateLine=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(直选|组选|直|单|组)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)$/i;
  if(!numberLine.test(lines[0]||''))return null;
  const rateStart=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*(?:直选|组选|直|单|组)/i;
  if(lines.filter(line=>numberLine.test(line)).length<2||lines.filter(line=>rateStart.test(line)).length<2)return null;
  const blocks=[];let current=null;
  for(const line of lines){
    if(numberLine.test(line)){
      if(!current||current.rates.length){current={numbers:[],rates:[]};blocks.push(current);}
      current.numbers.push(...line.match(/\d{3}/g));continue;
    }
    const shared = line.match(sharedRate);
    if (shared && current?.numbers.length) {
      const stake = chineseAmount(shared[2]) * (shared[3] === '倍' ? 2 : /毛|角/.test(shared[3]) ? 0.1 : 1);
      current.rates.push({ lottery: shared[1], group: false, stake }, { lottery: shared[1], group: true, stake });
      continue;
    }
    const m=line.match(rateLine);
    if(!m||!current||!current.numbers.length)return {incomplete:true,claimed};
    current.rates.push({lottery:m[1],group:/组/.test(m[2]),stake:chineseAmount(m[3])*(m[4]==='倍'?2:/毛|角/.test(m[4])?0.1:1)});
  }
  if(blocks.length<2)return null;
  if(blocks.some(block=>!block.numbers.length||!block.rates.length))return {incomplete:true,claimed};
  return {blocks,claimed};
}

function parseLabeledMultiPositionSections(value) {
  const text=normalizeAuditNotation(String(value)).replace(/\\\*/g,'*');
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const section=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*[:：]\s*/i;
  const labels=lines.map(line=>line.match(section)).filter(Boolean).map(match=>match[1]);
  if(labels.length<2||new Set(labels.flatMap(label=>lotteryTargets(label))).size<2)return null;
  if(!/(?:复试|复式|组六|组三)/.test(text)||!/(?:两码定位|二码定位|2码定位|大定位)/.test(text))return null;
  const claimed=extractClaimedAmount(text),parts=[];let lottery='';
  for(let line of lines){
    const label=line.match(section);if(label){lottery=label[1];line=line.slice(label[0].length).trim();}
    if(!line||/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(!lottery)return {incomplete:true,claimed};
    line=line.replace(/[。；;]+\s*$/,'').trim();
    const price='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
    const multi=line.match(new RegExp(`^(复试|复式|组六|组三)\\s*(\\d{4,10}(?:[\\s、，,.。/\\-]+\\d{4,10})*)\\s*(?:各打|各|打|记|买)\\s*${price}$`));
    const position=line.match(new RegExp(`^(?:两码定位|二码定位|2码定位|大定位)\\s*([0-9Xx*]{3}(?:[\\s、，,.。/\\-]+[0-9Xx*]{3})*)\\s*(?:各打|各|打|记|买)\\s*${price}$`,'i'));
    if(multi){
      const selections=multi[2].match(/\d{4,10}/g),play=/复/.test(multi[1])?'directMulti':multi[1]==='组六'?'group6Multi':'group3Multi';
      if(selections.some(code=>new Set(code).size!==code.length||!plays[play].prizeBySize[code.length]))return {incomplete:true,claimed};
      parts.push({lottery,play,selections,stake:chineseAmount(multi[3])*(multi[4]==='倍'?10:/毛|角/.test(multi[4])?0.1:1)});
    } else if(position){
      const selections=position[1].match(/[0-9Xx*]{3}/g).map(code=>code.toUpperCase().replace('*','X'));
      if(selections.some(code=>(code.match(/X/g)||[]).length!==1))return {incomplete:true,claimed};
      parts.push({lottery,play:'pos2',selections,stake:chineseAmount(position[2])*(position[3]==='倍'?10:/毛|角/.test(position[3])?0.1:1)});
    } else return {incomplete:true,claimed};
  }
  return parts.length?{parts,claimed}:null;
}

function parseSharedRatesAndImplicitGroup(value) {
  const text=normalizeAuditNotation(String(value));
  const lines=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const marker=/^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])$/i;
  if(lines.length<4||!marker.test(lines[0]))return null;
  const v='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)',u='(倍|元|米|块|毛|角)?';
  const header=lines[1].match(new RegExp(`^(\\d{3})\\s*[/／]\\s*${v}\\s*${u}\\s*(直|单)\\s*${v}\\s*${u}\\s*组$`));
  if(!header)return null;
  const nums=[header[1]],groups=[];let groupsStarted=false;
  for(const line of lines.slice(2)){
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(/^\d{3}$/.test(line)&&!groupsStarted){nums.push(line);continue;}
    const group=line.match(new RegExp(`^(\\d{4,10})\\s*[/／]\\s*${v}\\s*(元|米|块|毛|角|倍)$`));
    if(!group||group[1].length%3===0||new Set(group[1]).size!==group[1].length||!plays.group6Multi.prizeBySize[group[1].length])return {incomplete:true,claimed:extractClaimedAmount(text)};
    groupsStarted=true;groups.push({selection:group[1],stake:chineseAmount(group[2])*(group[3]==='倍'?10:/毛|角/.test(group[3])?0.1:1)});
  }
  if(nums.length<2)return null;
  const stake=(n,unit)=>chineseAmount(n)*(unit==='倍'||!unit?2:/毛|角/.test(unit)?0.1:1);
  return {lottery:lines[0],nums,groups,direct:stake(header[2],header[3]),group:stake(header[5],header[6]),claimed:extractClaimedAmount(text)};
}

function parseSeparatedLotteryItems(value) {
  const text=normalizeAuditNotation(String(value)).replace(/双\s*[，,、.。:：;；]+\s*飞/g,'双飞');
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=/^(福彩|体彩|福|体|排三|排列三|3\s*[Dd])\s*[:：]?$/i;
  const labels=lines.filter(x=>header.test(x));
  if(labels.length<2||new Set(labels.flatMap(x=>lotteryTargets(x))).size<2||!/(?:两码|二码|2码)/.test(text)||!/双飞/.test(text))return null;
  const claimed=extractClaimedAmount(text),parts=[];let lottery='';
  const price='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  for(let line of lines){
    if(header.test(line)){lottery=line.replace(/[:：\s]/g,'');continue;}
    line=line.replace(/[，,。；;]+$/,'').trim();
    if(/^(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line))continue;
    if(!lottery)return {incomplete:true,claimed};
    let m=line.match(new RegExp(`^(?:两码|二码|2码)?\\s*(\\d{2})\\s*(?:双飞|飞)\\s*(?:各打|各|打|记)?\\s*${price}$`));
    if(!m)m=line.match(new RegExp(`^(?:两码|二码|2码)?\\s*(\\d{2})\\s*(?:各打|各|打|记)?\\s*${price}\\s*(?:双飞|飞)$`));
    if(m){if(m[1][0]===m[1][1])return {incomplete:true,claimed};parts.push({lottery,play:'doubleFly',selection:m[1],stake:chineseAmount(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3])?0.1:1)});continue;}
    m=line.match(new RegExp(`^(百|十|个)位?\\s*(\\d)\\s*(?:各打|各|打|记)?\\s*${price}$`));
    if(m){parts.push({lottery,play:'pos1',position:m[1],selection:m[2],stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1)});continue;}
    m=line.match(new RegExp(`^(?:胆码|独胆|胆)\\s*(\\d)\\s*(?:各打|各|打|记)?\\s*${price}$`));
    if(m){parts.push({lottery,play:'singleDigit',selection:m[1],stake:chineseAmount(m[2])*(m[3]==='倍'?10:/毛|角/.test(m[3])?0.1:1)});continue;}
    m=line.match(new RegExp(`^(?:[四五六七八九十4-9]码)?\\s*(\\d{4,10})\\s*(组六|组三)\\s*(?:各打|各|打|记)?\\s*${price}$`));
    if(m){const play=m[2]==='组六'?'group6Multi':'group3Multi';if(new Set(m[1]).size!==m[1].length||!plays[play].prizeBySize[m[1].length])return {incomplete:true,claimed};parts.push({lottery,play,selection:m[1],stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1)});continue;}
    return {incomplete:true,claimed};
  }
  return parts.length&&parts.every(part=>part.stake>0)?{parts,claimed}:{incomplete:true,claimed};
}

function parseStandalonePositionList(value) {
  const text=normalizeAuditNotation(String(value)).replace(/\\\*/g,'*').replace(/[。；;]+\s*$/,'').trim();
  const marker='(福彩体彩|福体|福彩|体彩|排列三|排三|3\\s*[Dd]|[福褔体體排])';
  const codes='([0-9Xx*]{3}(?:[\\s、，,.。/\\-]+[0-9Xx*]{3})*)';
  const price='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)';
  const m=text.match(new RegExp(`^${marker}\\s*[:：]?\\s*(?:两码定位|二码定位|2码定位|大定位)\\s*${codes}\\s*(?:各打|各|打|记|买)\\s*${price}(?:\\s*(?:合计|总计|共计|一共|共)\\s*(\\d+(?:\\.\\d+)?)\\s*(?:元|米|块)?)?\\s*$`,'i'));
  if(!m)return null;
  const codesList=m[2].match(/[0-9Xx*]{3}/g).map(code=>code.toUpperCase().replace('*','X'));
  if(codesList.some(code=>(code.match(/X/g)||[]).length!==1))return null;
  return {lottery:m[1],codes:codesList,stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1),claimed:m[5]==null?'':Number(m[5])};
}

function calculateCountedDirectGroupWithTrailingPool(text) {
  const body = normalizeChineseClaimedTotals(text);
  const match = body.match(/^\s*(福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])\s+(\d{3})[ \t]*\/[ \t]*(\d{1,2})[ \t]*(?:直|单)[ \t]*(\d{1,2})[ \t]*组((?:[ \t]*\r?\n[ \t]*\d{3})+)[ \t]*\r?\n(?:[ \t]*\r?\n)*[ \t]*(\d{4,10})[ \t]*\/[ \t]*(\d+(?:\.\d+)?)[ \t]*(?:元|米|块)(?:[ \t]*\r?\n[ \t]*(?:合计|总计|共计|一共|共|计)[ \t]*[:：]?[ \t]*\d+(?:\.\d+)?[ \t]*(?:元|米|块)?)?\s*$/);
  if (!match) return null;
  const [, lottery, firstNumber, directTimes, groupTimes, remainingNumbers, pool, stake] = match;
  const numbers = [firstNumber, ...remainingNumbers.match(/\d{3}/g)];
  const sections = [
    `${lottery} ${numbers.join(' ')}各${directTimes}倍直选各${groupTimes}倍组选`,
    `${lottery}${pool}组六复式${stake}元`
  ];
  const results = sections.map(section => autoCalculateBet(section, false));
  if (results.some(result => !result.confident || result.amount === '')) return null;
  const parts = sections.map((original, index) => ({ original, amount: results[index].amount }));
  return {
    amount: Number(parts.reduce((total, part) => total + part.amount, 0).toFixed(2)),
    claimed: extractClaimedAmount(body),
    confident: true,
    parts,
    reasons: [
      `${numbers.length}个号码 ×（直选${Number(directTimes) * 2}元 + 组选${Number(groupTimes) * 2}元）= ${parts[0].amount}元`,
      `${pool}按默认组六复式计固定金额，共${parts[1].amount}元`
    ]
  };
}

function calculateItemizedWildcardPosition(text) {
  const normalized = normalizeChineseClaimedTotals(text);
  const header = normalized.match(/^\s*(福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])[ \t]*(?:大定位|两码定位|二码定位|2码定位)[ \t]*[:：]?[ \t]*\r?\n/);
  if (!header) return null;
  const body = normalized.slice(header[0].length)
    .replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '');
  const parts = [];
  for (const line of body.trim().split(/\r?\n/)) {
    const row = line.trim().match(/^([\d*Xx×]{3})[ \t]*[-－—][ \t]*(\d+(?:\.\d+)?)[ \t]*(元|米|块|毛|角)$/);
    if (!row || !/^\d{2}$/.test(row[1].replace(/[*Xx×]/g, ''))) return null;
    const stake = Number(row[2]) * (/[毛角]/.test(row[3]) ? 0.1 : 1);
    parts.push({ original: `${header[1]}两码定位 ${row[1].replace(/×/g, 'X')} 各${stake}元`, amount: stake * lotteryTargets(header[1]).length });
  }
  return {
    amount: Number(parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)),
    claimed: extractClaimedAmount(normalized),
    confident: true,
    parts,
    reasons: parts.map(part => `${part.original} = ${money(part.amount)}元`)
  };
}

function parseListedDirectPriceFormula(text) {
  const match = String(text || '').trim().match(/^((?:\d{3}[\s、，,.。/;；!！-]+)*\d{3})\s*(福彩|福|褔|体彩|体|排列三|排三|3\s*[Dd])\s*[-:：]?\s*(?:直选|直|单)\s*(\d+)\s*(?:注|组)?\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*$/i);
  if (!match) return null;
  const numbers = match[1].match(/\d{3}/g) || [];
  return {numbers, lottery: match[2], count: Number(match[3]), price: Number(match[4]), claimed: Number(match[5])};
}

function parsePricedListsAndRotors(text) {
  const lines = String(text || '').trim().split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const title = lines[0].match(/^(?:老板)?(福彩|福|体彩|体|排列三|排三|3D)(?:三)?组六$/i);
  if (title) {
    const rows = lines.slice(1).map(line => line.match(/^(\d{4,10})\s*组六\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/));
    if (rows.every(Boolean)) return {type:'group', claimed:'', rows: rows.map(m => ({lottery:title[1],pool:m[1],stake:Number(m[2])}))};
  }
  const scoped = [];
  let claimed = '';
  for (const line of lines) {
    const total = line.match(/^(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if (total) { claimed = Number(total[1]); continue; }
    const m = line.match(/^((?:\d{3}[\s、，,.。+＋/\-]+)*\d{3})\s*(福彩|福|体彩|体|排列三|排三|3D)\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)(倍|元|米|块)?$/i);
    if (!m) { scoped.length = 0; break; }
    scoped.push({numbers:m[1].match(/\d{3}/g),lottery:m[2],stake:Number(m[3]) * (m[4] && m[4] !== '倍' ? 1 : 2)});
  }
  if (scoped.length >= 2) return {type:'direct',claimed,rows:scoped};
  const first = lines[0].match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*((?:\d{3}[\s、，,.。+＋/\-]+)*\d{3})\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?|一|二|两|三)倍\s*(\d+(?:\.\d+)?)?$/i);
  if (first && lines.length === 2) {
    const rotor = lines[1].match(/^(\d{2,3})\s*组三直\s*(\d+(?:\.\d+)?|一|二|两|三)倍\s*(\d+(?:\.\d+)?)?$/);
    if (rotor && new Set(rotor[1]).size === 2) return {type:'directRotor',claimed:'',lottery:first[1],numbers:first[2].match(/\d{3}/g),stake:numericValue(first[3])*2,pool:rotor[1],rotorStake:numericValue(rotor[2])*2,subtotals:[first[4],rotor[3]]};
  }
  return null;
}

function normalizeBasicMultipliers(text) {
  return text.replace(/((?:(?<!\d)\d{3}(?!\d)[ \t]*(?:(?:福彩|体彩|排列三|排三|[福褔体體排])[ \t]*[:：]?[ \t]*)?|^[ \t]*)(?:直选|组选|直组|单组|直|单|组(?![三六]))[ \t]*)(\d+|[零〇一二两三四五六七八九十百]+)(?:[ \t]*倍)?(?=[ \t]*(?:[。,.，;；][ \t]*)?(?:\r?$|(?:合计|总计|共计|一共|共)[ \t]*[:：]?[ \t]*\d))/gm,
    (_, play, count) => `${play}${chineseAmount(count)}倍`);
}

function normalizeStandaloneGroupAmount(text) {
  const marker = '((?:福彩体彩|福体|福彩|体彩(?:排列三)?|排列三|排三|[福褔体體排])\\s*[:：]?[ \t]*)?';
  const picks = '(\\d{4,10}(?:[\\s、，,./+＋;；-]+\\d{4,10})*)';
  const play = '(组六|组三)';
  const rate = '([0-9０-９]{1,3}(?:[,，][0-9０-９]{3})+(?:\\.\\d+)?|[0-9０-９]+(?:\\.\\d+)?|[一二两三四五六七八九]千[零〇一二两三四五六七八九十百]*)[ \t]*(元|米|块|毛|角|倍)?';
  const end = '[ \t]*[。.,，；;]?(?=[ \t]*(?:\\r?$|(?:合计|总计|共计|一共|共)\\s*\\d))';
  const action = '(?:各打|各|打|记|买)';
  const suffix = new RegExp(`^[ \t]*${marker}${picks}\\s*${play}\\s*[:：]?[ \t]*(?:${action}[ \t]*)?${rate}${end}`, 'gm');
  const prefix = new RegExp(`^[ \t]*${marker}${play}\\s*[:：]?\\s*${picks}(?:\\s*${action}\\s*|\\s+)${rate}${end}(?![ \t]*\\r?\\n[ \t]*\\d{4,10}[ \t]+\\d+(?:\\.\\d+)?(?:[ \t]*(?:元|米|块))?[ \t]*$)`, 'gm');
  const header = new RegExp(`^[ \t]*${marker}${play}[ \t]*[:：]?[ \t]*${rate}[ \t]*\\r?\\n[ \t]*${picks}${end}`, 'gm');
  const format = (lottery, pools, label, value, unit) => {
    let amount = value.normalize('NFKC').replace(/[,，]/g, '');
    if (amount.includes('千')) {
      const [thousands, remainder] = amount.split('千');
      amount = chineseAmount(thousands) * 1000 + (remainder ? chineseAmount(remainder.replace(/^[零〇]/, '')) : 0);
    }
    return `${(lottery || '').replace(/[:：]/g, ' ').trim()} ${pools.replace(/[+＋;；]/g, ' ')} ${label}${amount}${unit || '元'}`.trim();
  };
  return text.replace(header, (_, lottery, label, amount, unit, pools) => format(lottery, pools, label, amount, unit))
    .replace(suffix, (original, lottery, pools, label, amount, unit) =>
      (unit && !/[+＋;；]/.test(pools) && /^[0-9]+(?:\.\d+)?$/.test(amount)) || (/各/.test(original) && !/[+＋;；]/.test(pools) && /^\d{1,3}(?:\.\d+)?$/.test(amount) && !/[：:。.,，；;]$/.test(original))
        ? original : format(lottery, pools, label, amount, unit))
    .replace(prefix, (original, lottery, label, pools, amount, unit) =>
      unit && !/[+＋;；]/.test(pools) && /^[0-9]+(?:\.\d+)?$/.test(amount) ? original : format(lottery, pools, label, amount, unit));
}

function normalizeBasicPlayColloquialisms(text) {
  text = String(text || '').replace(/^\s*((?:福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*[:：,，]?\s*)(\d{4,10})\s*([四五六七八九十]|10|[4-9])码(?=\s*各\s*\d)/gmi, (all,marker,pool,size)=>chineseAmount(size)===pool.length?`${marker}${pool}组六`:all);
  text = String(text || '').replace(/^\s*(\d{4,10})\s*(福彩|福|体彩|体|排三|排列三|3D)\s*(组六|组三)\s*(\d+(?:\.\d+)?)(元|米|块)?\s*$/gmi, '$2$1$3$4元');
  text = String(text || '').replace(/((?:个|个位)\s*\d+)\s*定位\s*(\d+(?:\.\d+)?)\s*毛/g, (_,position,price)=>`${position}直${price.includes('.')?Number(price):Number(price)/10}元`);
  text = String(text || '').replace(/((?:直选|直|单)\s*)([零〇一二两三四五六七八九十\d]+)\s*倍\s*共\s*([零〇一二两三四五六七八九十\d]+)\s*倍(?=\s*(?:共|合计|总计|共计)\s*\d)/g, '$1$3倍');
  text = String(text || '').replace(/^\s*((?:福彩|福|体彩|体|排三|排列三|3D)\s*\d{4,10}\s*(?:组六|组三))\s*下\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/gmi, '$1$2元');
  text = String(text || '').replace(/^(福彩|福|体彩|体|排三|排列三)\s*组\s*6\s*(\d{4,10})\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*(?:\r?\n\s*)?(?:(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/gm, (_,lottery,pool,amount,total)=>`${lottery}${pool}组六${amount}元${total==null?'':`合计${total}元`}`);
  text = String(text || '').replace(/^\s*((?:百|十|个)位?\s*[:：]?\s*\d+)\s*[.。]\s*$/gm, '$1');
  text = String(text || '').replace(/^(福彩|福|体彩|体|排三|排列三)\s*(\d{3})\s*直选\s*(?:复式|复试)\s*([一二两三四五六七八九十\d]+)倍\s*((?:合计|总计|共计|共)\s*\d+(?:\.\d+)?(?:元|米|块)?)?\s*$/gm, (all,lottery,digits,times,total)=>new Set(digits).size===3?`${lottery}${digits}转圈直${times}倍${total||''}`:all);
  text = String(text || '').replace(/^\s*((?:福彩|福|体彩|体|排三|排列三)?\s*\d+\s*拖\s*\d+\s*组六\s*)(\d+(?:\.\d+)?)\s*$/gm, '$1$2元');
  text = String(text || '').replace(/^\s*((?:百|十|个)位?\s*\d+\s*(?:百|十|个)位?\s*\d+\s*(?:百|十|个)位?\s*\d+)\s*合\s*(\d+(?:\.\d+)?)\s*[,，]?\s*(福彩|福|体彩|体|排三|排列三)\s*(\d+\.\d+)\s*$/g, '$3 $1 $4元 合计$2');
  text = String(text || '').replace(/^\s*(福彩|福|体彩|体|排三|排列三)\s*[,，:：]?\s*组三\s*[,，:：]?\s*(\d+(?:\.\d+)?)\s*(元|米|块)?\s*$/gm, '$1组三全包$2元');
  return normalizeBasicMultipliers(normalizeStandaloneGroupAmount(normalizeWelfare3DMarker(text))
    .replace(/每组[ \t]*单选[ \t]*单复式/g, '转圈各')
    .replace(/([零〇一二两三四五六七八九十百\d]+)\s*值(?=\s*(?:俩|两|[零〇一二三四五六七八九十百\d]+)?\s*(?:组|选|倍|$))/g, '$1直')
    .replace(/([零〇一二两三四五六七八九十百\d]+[ \t]*(?:直选|直|单)[ \t]*[零〇一二两三四五六七八九十百\d]+[ \t]*)徂/g, '$1组')
    .replace(/((?<!\d)[1一][ \t]*(?:直|单)[ \t]*[1一][ \t]*组)[ \t]*(?:\r?\n[ \t]*)?(\d+(?:\.\d+)?[ \t]*(?:元|米|块)?)(?:[ \t]*[.。；;，,])?(?=[ \t]*\r?$)(?!(?:[ \t]*\r?\n)+[ \t]*\d{3}(?!\d))/gm, '$1 合计$2')
    .replace(/((?:直选|直组|单组|组选|直|单|组)[ \t]*)\.(?=\d)/g, (_, play) => `${play}0.`)
    .replace(/((?:直选|直组|单组|组选|直|单|组)[ \t]*)[零〇]点([零〇一二两三四五六七八九]+)/g,
      (_, play, digits) => `${play}0.${[...digits].map(chineseAmount).join('')}`)
    .replace(/((?:直选|直|单)[ \t]*)(\d+(?:\.\d+)?)[ \t]*((?:组选|组)[ \t]*)(\d+(?:\.\d+)?)(?=[ \t]*(?:\r?$|合计|总计|共计|一共|共))/gm,
      (match, direct, directRate, group, groupRate) => directRate.includes('.') || groupRate.includes('.')
        ? `${direct}${directRate}${directRate.includes('.') ? '元' : '倍'} ${group}${groupRate}${groupRate.includes('.') ? '元' : '倍'}` : match)
    .replace(/((?:和值|跨度)\s*\d{1,2}[ \t]+|(?:组三\s*组六|组六\s*组三)[ \t]*(?:各[ \t]*)?)(0?\.\d+)(?=[ \t]*(?:\r?$|合计|总计|共计|一共|共))/gm, '$1$2元')
    .replace(/^[ \t]*((?:(?:福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])[ \t]*)?\d{3}(?:[ \t、，,./-]+\d{3})*[ \t]*(?:各[ \t]*|[ \t]+)0?\.\d+)(?=[ \t]*(?:\r?$|合计|总计|共计|一共|共))/gm, '$1元')
    .replace(/俩(?=\s*(?:组|直|单|倍))/g, '两')
    .replace(/(?<=\d{3})\s*\*(?=\s*(?:\d{3}(?!\d)|[零〇一二两三四五六七八九十百\d]+\s*(?:直|单|组)))/g, ' '));
}

function parseTwoCodeSixSegments(source) {
  let body=String(source||'').trim();
  const total=body.match(/(?:合计|总计|共计|一共|共)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*$/);
  const claimed=total?Number(total[1]):'';
  if(total)body=body.slice(0,total.index).trim();
  let lottery='福彩', rows=[], sawSix=false;
  while(body.trim()) {
    body=body.replace(/^[\s,，、;；.。]+/,'');
    const marker=body.match(/^(福体|福彩体彩|福彩|福|体彩|体|排列三|排三|3\s*[Dd])\s*/i);
    if(marker){lottery=marker[1];body=body.slice(marker[0].length);}
    const rate='(?:各(?:打)?|打)?\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|元|米|块|毛|角)?';
    const pairs='(\\d{2}(?:[\\s、，,.。/!！-]+\\d{2}(?!\\d))*)';
    const suffix=new RegExp('^'+pairs+'\\s*组六\\s*'+rate);
    const prefix=new RegExp('^组六\\s*'+pairs+'\\s*'+rate);
    const direct=new RegExp('^(\\d{3}(?:[\\s、，,.。/!！-]+\\d{3}(?!\\d))*)\\s*(?:直选|直|单)\\s*'+rate);
    let m=body.match(suffix)||body.match(prefix), type='six';
    if(!m){m=body.match(direct);type='direct';}
    if(!m)return null;
    const value=chineseAmount(m[2]), unit=m[3]||'', stake=value*(unit==='倍'?(type==='six'?10:2):/[毛角]/.test(unit)?0.1:type==='direct'&&!unit?2:1);
    if(!Number.isFinite(stake)||stake<=0)return null;
    const numbers=m[1].match(type==='six'?/\d{2}/g:/\d{3}/g);
    rows.push({type,numbers,stake,lottery}); if(type==='six')sawSix=true;
    body=body.slice(m[0].length);
  }
  return sawSix?{rows,claimed}:null;
}

function parseNamedSinglePositions(value) {
  const text = normalizeAuditNotation(String(value));
  const claimed = extractClaimedAmount(text);
  const body = text.replace(/^(?:福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*/, '')
    .replace(/\s*(?:合计|总计|共计|一共|共)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const match = body.match(/^((?:[百十个]位[ \t]*[:：]?[ \t]*\d(?:[ \t]*\r?\n|[ \t]*[、，,][ \t]*|[ \t]+(?=[百十个]位)))*[百十个]位[ \t]*[:：]?[ \t]*\d)(?:\s*(?:各打|各|打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角))?$/);
  if (!match) return null;
  const positions = [...match[1].matchAll(/([百十个])位[ \t]*[:：]?[ \t]*(\d)/g)];
  const stake = match[2] === undefined ? null
    : chineseAmount(match[2]) * (match[3] === '倍' ? plays.pos1.base : /毛|角/.test(match[3]) ? 0.1 : 1);
  return { positions, stake, claimed, lotteries: lotteryTargets(text) };
}

function parseCombinedCircleShorthand(value) {
  const text = normalizeWelfare3DMarker(value);
  const match = text.match(/^\s*(福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])?\s*[:：]?\s*(\d{2,10}(?:[\s、，,.。/+＋;；-]+\d{2,10})*)\s*(?:组三\s*组六|组六\s*组三)\s*(?:直选|直)\s*各?\s*([一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍(?:\s*(?:合计|总计|共计|共)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:米|元|块)?)?\s*[。.]?\s*$/);
  if (!match) return null;
  const times = chineseAmount(match[3]);
  const pools = match[2].match(/\d{2,10}/g);
  const rows = pools.flatMap(pool => {
    const digits = [...new Set(pool)];
    return [plays.circle3, plays.circle6]
      .filter(play => play.baseBySize[digits.length])
      .map(play => ({ play, digits, base: play.baseBySize[digits.length] }));
  });
  return { rows, times, lotteries: lotteryTargets(match[1] || '福彩'),
    claimed: match[4] == null ? '' : Number(match[4]) };
}

function parseBracketedDirectList(text) {
  const m=String(text||'').trim().match(/^((?:\d{3}[\s、，,.。/;；-]+)*\d{3})\s*[（(](\d+)[）)]\s*(福彩|福|体彩|体|排三|排列三)\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(元|米|块)钱?(?:\s*(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?$/);
  return m?{numbers:m[1].match(/\d{3}/g),count:Number(m[2]),lottery:m[3],stake:Number(m[4]),claimed:m[6]==null?'':Number(m[6])}:null;
}
function parseGroupAndDANAmounts(text) {
  const m=String(text||'').trim().match(/^(福彩|福|体彩|体|排三|排列三)\s*(\d{3})\s*组\s*([一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(元|米|块)\s*[,，;；\s]+胆\s*(\d{1,10})\s*各(?:打|记)?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?$/);
  if(!m)return null;
  return {lottery:m[1],number:m[2],group:chineseAmount(m[3]),digits:[...m[5]],dan:Number(m[6]),claimed:m[7]==null?'':Number(m[7])};
}
function parseOnePositionRows(text) {
  const lines=String(text||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const head=lines.shift()?.match(/^(福彩(?:3D)?|福|体彩(?:排列三|排三)?|体|排列三|排三|3D)\s*(一码定位|一位定位|1码定位)?$/i);
  if(!head||!lines.length||(!head[2]&&!lines.some(line=>/^(?:百|十|个)位?定位/.test(line))))return null;
  const rows=[];let claimed='';
  for(const line of lines){const total=line.match(/^(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}const m=line.match(/^(百|十|个)位?\s*(?:定位)?\s*(\d+(?:\s*[.。､、,，]\s*\d+)*)\s*(?:(?:各\s*)?([零〇一二两三四五六七八九十\d]+)\s*(倍|元|米|块))?\s*[.。]?$/);if(!m)return null;rows.push({position:m[1],digits:m[2].match(/\d/g),rate:m[3]?chineseAmount(m[3])*(m[4]==='倍'?10:1):null});}
  for(let i=rows.length-1;i>=0;i--)if(rows[i].rate==null)rows[i].rate=rows[i+1]?.rate??null;
  return {lottery:head[1],rows,claimed,incomplete:rows.some(r=>r.rate==null)};
}
function parseInlineBasicAndGroupPools(text) {
  const m=String(text||'').trim().match(/^(福彩|福|体彩|体|排三|排列三)\s*[:：]?\s*((?:\d{3}[.。、,，/\s-]+)*\d{3})\s*([一二两三四五六七八九十\d]+)\s*(?:单|直)\s*([一二两三四五六七八九十\d]+)\s*组\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*((?:\d{4,10}[-、，,.。/\s]+)*\d{4,10})\s*(?:组六|组)\s*各\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*各\s*组三\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*(?:计|小计)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  if(!m)return null;
  return {lottery:m[1],numbers:m[2].match(/\d{3}/g),direct:chineseAmount(m[3])*2,group:chineseAmount(m[4])*2,basicClaim:Number(m[5]),pools:m[6].match(/\d{4,10}/g),six:Number(m[7]),three:Number(m[8]),groupClaim:Number(m[9]),claimed:Number(m[10])};
}
function parseRepeatedDirectGroupRows(text) {
  const lines=String(text||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const head=lines.shift()?.match(/^(福彩|福|体彩|体|排列三|排三|3D)$/i);
  if(!head||lines.length<2)return null;
  const rows=[];let claimed='',current=null;
  for(const line of lines){const total=line.match(/^(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}const m=line.match(/^(\d{3})\s*[/／]\s*([一二两三四五六七八九十\d]+)\s*(?:单|直)\s*([一二两三四五六七八九十\d]+)\s*组$/);if(m){current={direct:chineseAmount(m[2])*2,group:chineseAmount(m[3])*2};rows.push({number:m[1],...current});continue;}if(/^\d{3}$/.test(line)&&current){rows.push({number:line,...current});continue;}return null;}
  return rows.length?{lottery:head[1],rows,claimed}:null;
}
function parseSharedSpanRows(text) {
  const m=String(text||'').trim().match(/^(3\s*D|福彩|福|体彩|体|排三|排列三)\s*((?:跨\s*\d\s*[+＋、，,\s]+)*跨\s*\d)\s*[,，。]?\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块|倍)\s*(?:(?:合计|共计|总计|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?\s*[。.]?$/i);
  if(!m)return null;return {lottery:m[1],digits:[...m[2].matchAll(/跨\s*(\d)/g)].map(x=>Number(x[1])),stake:Number(m[3])*(m[4]==='倍'?10:1),claimed:m[5]==null?'':Number(m[5])};
}
function parseCountedBasicTail(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[,，:：]?\s*((?:\d{3}[\s、，,.。/*＋+\-]+)*\d{3})\s*[*＊]?\s*([一二两三四五六七八九十\d]+)\s*(?:单|直)\s*([一二两三四五六七八九十\d]+)\s*组\s*[,，、]?\s*(\d+)\s*注\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/i);
  return m?{lottery:m[1],numbers:m[2].match(/\d{3}/g),direct:chineseAmount(m[3])*2,group:chineseAmount(m[4])*2,count:Number(m[5]),claimed:Number(m[6])}:null;
}
function parseSharedPositionRows(text) {
  const value=String(text||'').trim(),tail=value.match(/(?:全(?:打|买|记)?)?\s*([零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块|倍)\s*(?:[,，。]\s*)?(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/);
  if(!tail)return null;
  let body=value.slice(0,tail.index).trim(), rows=[];
  const re=/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*百位?\s*(\d+)\s*十位?\s*(\d+)\s*个位?\s*(\d+)\s*/i;
  while(body){const m=body.match(re);if(!m)return null;rows.push({lottery:m[1],positions:[m[2],m[3],m[4]]});body=body.slice(m[0].length).trim();}
  if(!rows.length)return null;return {rows,stake:chineseAmount(tail[1])*(tail[2]==='倍'?2:/毛|角/.test(tail[2])?0.1:1),claimed:tail[3]==null?'':Number(tail[3])};
}
function parseBasicListWithTrailingTotal(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：]?\s*((?:\d{3}[\s、，,.。+＋/\-]+)*\d{3})\s*(直组|单组|组直|组单)\s*(?:各)?\s*(\d+(?:\.\d+)?|一|二|两|三|四|五|六|七|八|九|十)\s*(毛|角|元|米|块)\s*(?:合计|总计|共计|共)?\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/i);
  if(!m)return null;return {lottery:m[1],numbers:m[2].match(/\d{3}/g),stake:chineseAmount(m[4])*(/毛|角/.test(m[5])?0.1:1),claimed:Number(m[6])};
}
function parseSharedGroupPoolHeader(value) {
  const text=String(value||'').replace(/&#x20;|&nbsp;/gi,' ').trim();
  let m=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(?:组三\s*组(?:六|6[\uFE0F\u20E3]*)|组(?:六|6[\uFE0F\u20E3]*)\s*组三)\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块|倍)\s+((?:\d{3,10}[\s、，,.。/+-]+)*\d{3,10})\s*(?:(?:合计|总计|共计|总|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m){const after=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(?:组三\s*组(?:六|6[\uFE0F\u20E3]*)|组(?:六|6[\uFE0F\u20E3]*)\s*组三)\s*[,，、]?\s*((?:\d{3,10}[\s、，,.。/+-]+)*\d{3,10})\s*[,，、]?\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块|倍)\s*[,，、]?\s*(?:(?:合计|总计|共计|总|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);if(after)m=[after[0],after[1],after[3],after[4],after[2],after[5]];}
  if(!m){const suffix=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)?\s*((?:\d{4,10}[\s、，,.。/+-]+)*\d{4,10})\s*(?:组六组三|组三组六)\s*各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块|倍)?\s*(?:(?:合计|总计|共计|总|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);if(!suffix)return null;m=[suffix[0],suffix[1]||'福彩',suffix[3],suffix[4]||'元',suffix[2],suffix[5]];}
  const pools=m[4].match(/\d{3,10}/g);if(pools.some(p=>new Set(p).size!==p.length))return null;return {lottery:m[1],stake:chineseAmount(m[2])*(m[3]==='倍'?10:1),pools,claimed:m[5]==null?'':Number(m[5])};
}
function parseCountedListPlayTotal(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})\s*(福彩|福|体彩|体|排三|排列三|3D)\s*(组选|组|直选|直|单)\s*([零〇一二两三四五六七八九十百\d]+)\s*倍\s*[,，、;；]?\s*(\d+)\s*注\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/i);
  if(!m)return null;return {numbers:m[1].match(/\d{3}/g),lottery:m[2],play:/组/.test(m[3])?'group':'direct',stake:chineseAmount(m[4])*2,count:Number(m[5]),claimed:Number(m[6])};
}
function parseAdjacentDansSharedStake(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：]?\s*((?:\d\s*胆[\s、，,]*){2,10})各(?:打|记|买)?\s*(\d+(?:\.\d+)?|[一二两三四五六七八九十百]+)\s*(倍|元|米|块|毛|角)(?:\s*(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m)return null;return {lottery:m[1],digits:[...m[2].matchAll(/(\d)\s*胆/g)].map(x=>x[1]),stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4])?0.1:1),claimed:m[5]==null?'':Number(m[5])};
}
function parseBasicFlyGroupRows(value) {
  const lines=String(value||'').replace(/&#x20;|&nbsp;/gi,' ').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length!==5)return null;
  const head=lines[0].match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[,，:：]?$/i);
  const basic=lines[1].match(/^((?:\d{3}[\s、，,.。/\-]+)*\d{3})\s*[,，、]?\s*(?:直组|单组)\s*(\d+(?:\.\d+)?)\s*(元|米|块)?\s*[,，、]?\s*(?:🈴|合计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);
  const fly=lines[2].match(/^(?:双飞|飞)\s*[,，、]?\s*((?:\d{2}[\s、，,.。/\-]+)*\d{2})\s*[,，、]?\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[,，、]?$/);
  const groups=lines[3].match(/^组六\s*[,，、]?\s*((?:\d{4,10}[\s、，,.。/\-]+)*\d{4,10})\s*[,，、]?\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[,，、]?$/);
  const total=lines[4].match(/^(?:🈴|合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
  if(!head||!basic||!fly||!groups||!total)return null;
  const pools=groups[1].match(/\d{4,10}/g);if(pools.some(p=>new Set(p).size!==p.length||!plays.group6Multi.prizeBySize[p.length]))return null;
  return {lottery:head[1],numbers:basic[1].match(/\d{3}/g),basicStake:Number(basic[2]),basicClaim:Number(basic[4]),flies:fly[1].match(/\d{2}/g),flyStake:Number(fly[2]),pools,groupStake:Number(groups[2]),claimed:Number(total[1])};
}
function parseGroup3DirectPool(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[,，:：]?\s*(\d{2,10})\s*组三\s*(?:单选|直选|直)\s*([零〇一二两三四五六七八九十\d]+)\s*倍\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m)return null;return {lottery:m[1],pool:m[2],times:chineseAmount(m[3]),claimed:m[4]==null?'':Number(m[4]),invalid:new Set(m[2]).size!==m[2].length};
}
function parseCountedGroupFormula(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})\s*(福彩|福|体彩|体|排三|排列三|3D)\s*(\d+)\s*注\s*(组选|组|直选|直|单)\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十]+)\s*倍\s*(?:(?:合计|总计|共计|合|共)\s*)?(\d+)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/i);
  if(!m)return null;return {numbers:m[1].match(/\d{3}/g),lottery:m[2],count:Number(m[3]),play:/组/.test(m[4])?'group':'direct',stake:chineseAmount(m[5])*2,formulaCount:Number(m[6]),formulaStake:Number(m[7]),claimed:Number(m[8])};
}
function parseHorizontalPositionMatrices(value) {
  const text=String(value||'').replace(/&#x20;|&nbsp;/gi,' ').trim();
  const tail=text.match(/都是\s*(福彩|福|体彩|体|排列三|排三)\s*全部(?:打|买|记)?\s*(\d+(?:\.\d+)?)\s*(元|米|块|毛|角)\s*((?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*$/);
  if(!tail)return null;
  const stake=Number(tail[2])*(/毛|角/.test(tail[3])?0.1:1);
  const body=text.slice(0,tail.index),blocks=body.split(/第[一二三四五六七八九十\d]+组/).map(s=>s.trim()).filter(Boolean), rows=[];
  if(!blocks.length)return null;
  for(const block of blocks){const lines=block.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<4)return null;const positions=[];
    for(let i=0;i<3;i++){const label=['百','十','个'][i],line=lines[i],re=new RegExp(`${label}位?\\s*(\\d+)`,'g'),matches=[...line.matchAll(re)];if(!matches.length||line.replace(re,'').trim())return null;positions.push(matches.map(x=>x[1]));}
    if(!positions.every(p=>p.length===positions[0].length))return null;
    const metadata=lines.slice(3);if(metadata.some(line=>!/^\d+(?:\.\d+)?(?:\s*[×xX*+＋]\s*\d+(?:\.\d+)?)+\s*[=＝]\s*\d+(?:\.\d+)?\s*$/.test(line)))return null;
    const formulaRows=metadata.filter(line=>/[×xX*]/.test(line));
    if(formulaRows.length&&formulaRows.length!==positions[0].length)return {incomplete:true,claimed:Number(tail[5])};
    for(let i=0;i<formulaRows.length;i++){const [left,right]=formulaRows[i].split(/[=＝]/),sizes=left.split(/[×xX*]/).map(Number),expected=positions.map(p=>p[i].length);if(sizes.length!==3||sizes.some((n,j)=>n!==expected[j])||Math.round(sizes.reduce((a,b)=>a*b,1)*stake*100)!==Math.round(Number(right)*100))return {incomplete:true,claimed:Number(tail[5])};}
    for(const line of metadata.filter(line=>/[+＋]/.test(line))){const [left,right]=line.split(/[=＝]/),sum=left.split(/[+＋]/).reduce((s,n)=>s+Number(n),0);if(Math.round(sum*100)!==Math.round(Number(right)*100)||Math.round(positions[0].reduce((s,_,i)=>s+positions.reduce((n,p)=>n*p[i].length,1)*stake,0)*100)!==Math.round(Number(right)*100))return {incomplete:true,claimed:Number(tail[5])};}
    rows.push(positions[0].map((_,i)=>positions.map(p=>p[i])));
  }
  return {lottery:tail[1],stake,rows,claimed:Number(tail[5])};
}
function parseGroupHeaderCountAndTotal(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(?:组选|组)\s*[,，:：]?\s*((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*(?:共|合计|计)\s*(\d+)\s*注\s*(?:合计|共计|总计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*[。.]?$/i);
  return m?{lottery:m[1],numbers:m[2].match(/\d{3}/g),count:Number(m[3]),claimed:Number(m[4])}:null;
}
function parseBasicDantuoPosition(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*((?:\d{3}[.。、,，/\s-]+)*\d{3})\s*(?:单组|直组|组单|组直)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*组六胆拖\s*(\d)\s*拖\s*(\d{2,9})\s*[.。、,，]?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*两码定位\s*(\d{2}[＊*Xx]|\d[＊*Xx]\d|[＊*Xx]\d{2})\s*[.。、,，]?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m)return null;const digits=m[4]+m[5];if(new Set(digits).size!==digits.length||!plays.group6Dan.prizeBySize[digits.length])return null;return {lottery:m[1],numbers:m[2].match(/\d{3}/g),basic:Number(m[3]),dan:m[4],drag:m[5],danStake:Number(m[6]),position:m[7].replace(/[＊*]/g,'X').toUpperCase(),positionStake:Number(m[8]),claimed:m[9]==null?'':Number(m[9])};
}
function parseTrailingTwoPositionRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(lines.length<3||!/^(?:两倍定位|两码定位|二码定位|2码定位|两位定位)$/.test(lines[0]))return null;
  const tail=lines.at(-1).match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*各(?:记|打|买)?\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?:\s*(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?$/i);
  if(!tail)return null;const picks=[];
  for(const line of lines.slice(1,-1)){const m=line.match(/^(百|十|个)位?\s*(\d)\s*(百|十|个)位?\s*(\d)$/);if(!m||m[1]===m[3])return null;const pick=['X','X','X'];pick['百十个'.indexOf(m[1])]=m[2];pick['百十个'.indexOf(m[3])]=m[4];picks.push(pick.join(''));}
  return picks.length?{lottery:tail[1],picks,stake:Number(tail[2]),claimed:tail[4]==null?'':Number(tail[4])}:null;
}
function parseListCountPlayFormula(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})\s*(?:合计|共计|计|共)\s*(\d+)\s*注\s*([零〇一二两三四五六七八九十\d]+)\s*(直|单|组选|组)\s*(福彩|福|体彩|体|排三|排列三|3D)?\s*(\d+)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*(福彩|福|体彩|体|排三|排列三|3D)?\s*$/i);
  if(!m||Boolean(m[5])===Boolean(m[9]))return null;return {numbers:m[1].match(/\d{3}/g),count:Number(m[2]),stake:chineseAmount(m[3])*2,play:/组/.test(m[4])?'group':'direct',lottery:m[5]||m[9],formulaCount:Number(m[6]),formulaStake:Number(m[7]),claimed:Number(m[8])};
}
function parseLotteryBasicGroupRotorRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);let lottery='',pending=[],rows=[],claimed='';
  if(!lines.some(x=>/^(?:福彩|福)$/.test(x))||!lines.some(x=>/^(?:体彩|体|排三|排列三)$/.test(x)))return null;
  for(const line of lines){if(/^(福彩|福|体彩|体|排三|排列三)$/.test(line)){if(pending.length)return null;lottery=line;continue;}
    const total=line.match(/^(?:合计|共计|总计|共)\s*(?:(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*)?(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}
    if(!lottery)return null;
    if(/^\d{3}(?:[\s、，,.。/\-]+\d{3})*$/.test(line)){pending.push(...line.match(/\d{3}/g));continue;}
    let m=line.match(/^([一二两三四五六七八九十\d]+)\s*(元|米|块)\s*直\s*([一二两三四五六七八九十\d]+)\s*(元|米|块)\s*组\s*(\d+(?:\.\d+)?)$/);
    if(m){if(!pending.length)return null;const direct=chineseAmount(m[1]),group=chineseAmount(m[3]);if(Math.round(pending.length*(direct+group)*100)!==Math.round(Number(m[5])*100))return {incomplete:true,claimed};rows.push({type:'basic',lottery,numbers:pending,direct,group});pending=[];continue;}
    m=line.match(/^(\d{4,10})\s*组六\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(m){if(pending.length||new Set(m[1]).size!==m[1].length||!plays.group6Multi.prizeBySize[m[1].length])return null;rows.push({type:'pool',lottery,pool:m[1],stake:Number(m[2])});continue;}
    m=line.match(/^(\d{3})\s*([一二两三四五六七八九十\d]+)\s*直\s*([一二两三四五六七八九十\d]+)\s*组\s*(\d+(?:\.\d+)?)$/);
    if(m){if(pending.length)return null;const direct=chineseAmount(m[2])*2,group=chineseAmount(m[3])*2;if(direct+group!==Number(m[4]))return {incomplete:true,claimed};rows.push({type:'basic',lottery,numbers:[m[1]],direct,group});continue;}
    m=line.match(/^(\d{3})\s*转圈\s*([一二两三四五六七八九十\d]+|\d+(?:\.\d+)?)\s*(元|米|块)\s*(\d+(?:\.\d+)?)$/);
    if(m){if(pending.length||new Set(m[1]).size!==3||chineseAmount(m[2])*6!==Number(m[4]))return {incomplete:true,claimed};rows.push({type:'rotor',lottery,pool:m[1],stake:chineseAmount(m[2])});continue;}
    return null;
  }
  return rows.length&&new Set(rows.map(r=>lotteryTargets(r.lottery).join(','))).size>1&&!pending.length?{rows,claimed}:null;
}
function parseInlineBasicThenGroup(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：,，]?\s*((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})[\s、，,.。/;；+＋*\-]*(?:直组|单组|组直|组单)\s*([零〇一二两三四五六七八九十\d]+|\d+\.\d+)\s*(元|米|块|毛|角)\s*((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})[\s、，,.。/;；+＋*\-]*(?:组选|组)\s*([零〇一二两三四五六七八九十\d]+|\d+\.\d+)\s*(元|米|块|毛|角)\s*[,，、]?\s*(?:🈴|合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/i);
  if(!m)return null;const price=(n,u)=>chineseAmount(n)*(/毛|角/.test(u)?0.1:1);return {lottery:m[1],basic:m[2].match(/\d{3}/g),basicStake:price(m[3],m[4]),groups:m[5].match(/\d{3}/g),groupStake:price(m[6],m[7]),claimed:Number(m[8])};
}
function parseGroupEqualsRows(value) {
  const lines=String(value||'').replace(/&#x20;|&nbsp;/gi,' ').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);let lottery='',claimed='',rows=[];
  for(const line of lines){const total=line.match(/^(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}const m=line.match(/^(福彩|福|体彩|体|排列三|排三|3D)?\s*组\s*([36三六])\s*(\d{3,10})\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/i);if(!m)return null;lottery=m[1]||lottery;if(!lottery||new Set(m[3]).size!==m[3].length)return null;const type=/[3三]/.test(m[2])?'group3Multi':'group6Multi',p=plays[type];if(!(p.prizeBySize[m[3].length]||(type==='group6Multi'&&m[3].length===3)))return null;rows.push({lottery,type,pool:m[3],stake:Number(m[4])});}
  return rows.length?{rows,claimed}:null;
}
function parseSharedLotteryBasicList(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*[:：,，]?\s*((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*([零〇一二两三四五六七八九十]+|\d+)\s*(?:直|单)\s*([零〇一二两三四五六七八九十]+|\d+)\s*组\s*(?:合计|总计|共计|合|共)?\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/i);
  return m?{lottery:m[1],numbers:m[2].match(/\d{3}/g),direct:chineseAmount(m[3])*2,group:chineseAmount(m[4])*2,claimed:Number(m[5])}:null;
}
function parseCountLotteryDirectFormula(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;；+＋*\-]+)*\d{3})\s*(?:合计|共计|计|共)\s*(\d+)\s*(?:注)?\s*(福彩|福|体彩|体|排三|排列三|3D)\s*([零〇一二两三四五六七八九十\d]+)\s*(?:直|单)(?:直|单)?\s*(\d+)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?\s*$/i);
  if(!m)return null;return {numbers:m[1].match(/\d{3}/g),count:Number(m[2]),lottery:m[3],stake:chineseAmount(m[4])*2,formulaCount:Number(m[5]),formulaStake:Number(m[6]),claimed:Number(m[7])};
}
function parseHeaderBasicPriceTotal(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*(直选|直|单|组选|组|直组|单组)\s*(\d+\.\d+)\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s+((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*$/i);
  if(!m)return null;return {lottery:m[1],play:m[2],stake:Number(m[3]),claimed:Number(m[4]),numbers:m[6].match(/\d{3}/g)};
}
function parseDefaultGroupPoolHeader(value) {
  const text=String(value||'').trim();
  const annotated=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(\d{4,10})\s*([四五六七八九十]|10|[4-9])码\s*(组六|组三)\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(annotated){const pool=annotated[2],type=annotated[4]==='组六'?'group6Multi':'group3Multi',claimed=annotated[5]==null?'':Number(annotated[5]);if(chineseAmount(annotated[3])!==pool.length||new Set(pool).size!==pool.length||!plays[type].prizeBySize[pool.length])return {incomplete:true,claimed};return {lottery:annotated[1],type,pools:[pool],stake:10,claimed};}
  let m=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)?\s*(组六|组三)\s*[:：,，]?\s*((?:\d{4,10}[\s、，,.。/＋+\-]+)*\d{4,10})\s*各?\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m){const suffix=text.match(/^(福彩|福|体彩|体|排列三|排三|3D)?\s*((?:\d{4,10}[\s、，,.。/＋+\-]+)*\d{4,10})\s*(组六|组三)\s*各?\s*$/i);if(!suffix)return null;m=[suffix[0],suffix[1],suffix[3],suffix[2],undefined];}
  const pools=m[3].match(/\d{4,10}/g),type=m[2]==='组六'?'group6Multi':'group3Multi';if(pools.some(p=>new Set(p).size!==p.length||!plays[type].prizeBySize[p.length]))return null;return {lottery:m[1]||'福彩',type,pools,stake:10,claimed:m[4]==null?'':Number(m[4])};
}
function parseScopedFlyGroupRotation(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean),rows=[];let lottery='',claimed='';
  for(let line of lines){const total=line.match(/^(?:合计|总计|共计|合|共)\s*[:：]?\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}const mark=line.match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：]?\s*/i);if(mark){lottery=mark[1];line=line.slice(mark[0].length);}if(!lottery)return null;
    let m=line.match(/^(?:双飞|飞)\s*((?:\d{2}[\s、，,.。/\-]+)*\d{2})\s*各\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(m){const codes=m[1].match(/\d{2}/g),stake=Number(m[2]),subtotal=Number(m[4]);rows.push({type:'fly',lottery,codes,stake,subtotal,amount:codes.length*stake});continue;}
    m=line.match(/^(\d{2})\s*两码组三\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(m){rows.push({type:'group3',lottery,codes:[m[1]],stake:Number(m[2]),subtotal:Number(m[4]),amount:Number(m[2])});continue;}
    m=line.match(/^((?:\d{3}[\s、，,.。/\-]+)*\d{3})\s*(?:旋转|转圈|旋转圈)\s*([零〇一二两三四五六七八九十\d]+)\s*倍\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(m){const codes=m[1].match(/\d{3}/g),stake=chineseAmount(m[2])*2;if(codes.some(c=>new Set(c).size!==3))return null;rows.push({type:'rotor',lottery,codes,stake,subtotal:Number(m[3]),amount:codes.length*6*stake});continue;}
    return null;
  }
  return rows.length>=2?{rows,claimed}:null;
}
function parseScopedBasicSubtotalRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<2)return null;
  const rows=[];let claimed='';
  for(const line of lines){const total=line.match(/^(?:(?:合计|总计|共计|共)\s*)?(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}
    const m=line.match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：,，]?\s*((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*([零〇一二两三四五六七八九十]+|\d+)\s*(?:直|单)\s*([零〇一二两三四五六七八九十]+|\d+)\s*组\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/i);
    if(!m)return null;rows.push({lottery:m[1],numbers:m[2].match(/\d{3}/g),direct:chineseAmount(m[3])*2,group:chineseAmount(m[4])*2,subtotal:Number(m[5])});}
  return rows.length>=2?{rows,claimed}:null;
}
function parseMixedBasicAndDantuoLists(value) {
  const source=String(value||'').replace(/&#x20;|&nbsp;/gi,' ').trim();
  if(!/^\d{3}(?:\s|[、，,.。/\-])/.test(source)||!/\d\s*拖\s*\d/.test(source)||((source.match(/(?:直组|单组|直选|直|单)\s*(?:各\s*)?(?:\d+\.\d+|[一二两三四五六七八九十]+\s*(?:米|元|块))/g)||[]).length<2))return null;
  let lottery='福彩',pending=[],active=null,claimed='',rows=[];
  const flush=()=>{if(!active||!pending.length)return false;rows.push({type:'basic',lottery:active.lottery,numbers:pending,direct:active.direct,group:active.group,subtotal:active.subtotal});pending=[];active=null;return true;};
  for(let line of source.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){
    const total=line.match(/^(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){if(active&&!flush())return {incomplete:true,claimed:Number(total[1])};if(pending.length)return {incomplete:true,claimed:Number(total[1])};claimed=Number(total[1]);continue;}
    const special=line.match(/^(福彩|福|体彩|体|排列三|排三)?\s*((?:\d+\s*拖\s*\d+|\d{4,10})(?:组六|组三).*)$/);
    if(special){if(active&&!flush())return {incomplete:true,claimed};if(pending.length)return {incomplete:true,claimed};if(special[1])lottery=special[1];rows.push({type:'special',lottery,source:`${lottery}${special[2]}`});continue;}
    const suffix=line.match(/^((?:\d{3}[\s、，,.。/\-]+)*\d{3})\s*(福彩|福|体彩|体|排列三|排三)\s*((?:直组|单组|直选|直|单).+)$/);
    if(suffix){if(active)return {incomplete:true,claimed};pending.push(...suffix[1].match(/\d{3}/g));lottery=suffix[2];line=`${suffix[2]}${suffix[3]}`;}
    const header=line.match(/^(福彩|福|体彩|体|排列三|排三)?\s*(直组|单组|直选|直|单)\s*(?:各\s*)?([零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(元|米|块|毛|角)?\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);
    if(header){if(active&&!flush())return {incomplete:true,claimed};if(header[1])lottery=header[1];if(!header[4]&&!header[3].includes('.'))return {incomplete:true,claimed};const stake=chineseAmount(header[3])*(/毛|角/.test(header[4]||'')?0.1:1);active={lottery,direct:true,group:/组/.test(header[2]),subtotal:Number(header[5])};active.direct=stake;active.group=active.group?stake:0;if(pending.length&&!flush())return {incomplete:true,claimed};continue;}
    if(/^\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/.test(line)){pending.push(...line.match(/\d{3}/g));continue;}
    return {incomplete:true,claimed};
  }
  if(active&&!flush())return {incomplete:true,claimed};if(pending.length)return {incomplete:true,claimed};return rows.length?{rows,claimed}:null;
}
function parseDigitsEachStakeThenDan(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*[,，:：]?\s*(\d(?:\s*[、，,./\-]\s*\d)+)\s*各(?:打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)?\s*(?:独胆|胆码|胆)\s*(?:(?:合计|总计|共计|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m)return null;return {lottery:m[1],digits:m[2].match(/\d/g),stake:chineseAmount(m[3])*(m[4]==='倍'?10:/毛|角/.test(m[4]||'')?0.1:1),claimed:m[5]==null?'':Number(m[5])};
}
function parseCountedGroupAndGroup3(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*[:：,，]?\s*((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*(?:共|计)?\s*(\d+)\s*注\s*[,，、]?\s*(?:组选|组)\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[,，、]?\s*三码组三\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*[,，、]?\s*(?:(?:合计|总计|共计|合|共)\s*)?(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/i);
  if(!m)return null;const numbers=m[2].match(/\d{3}/g);return {lottery:m[1],numbers,count:Number(m[3]),group:Number(m[4]),group3:Number(m[6]),claimed:Number(m[8]),ambiguous:numbers.filter(n=>new Set(n).size!==3)};
}
function parseGroupPoolsThenBasic(value) {
  const m=String(value||'').trim().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(组六|组三)\s*[,，、:：]?\s*((?:\d{4,10}[\s、，,.。/+＋\-]+)*\d{4,10})\s*各\s*([零〇一二两三四五六七八九十\d]+)\s*倍\s*[,，、;；]+\s*((?:\d{3}[\s、，,.。/+＋\-]+)*\d{3})\s*([零〇一二两三四五六七八九十]+|\d+)\s*(?:单|直)\s*([零〇一二两三四五六七八九十]+|\d+)\s*组\s*(?:(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?)?\s*$/i);
  if(!m)return null;const pools=m[3].match(/\d{4,10}/g),type=m[2]==='组六'?'group6Multi':'group3Multi';if(pools.some(p=>new Set(p).size!==p.length||!plays[type].prizeBySize[p.length]))return null;return {lottery:m[1],type,pools,groupStake:chineseAmount(m[4])*10,numbers:m[5].match(/\d{3}/g),direct:chineseAmount(m[6])*2,group:chineseAmount(m[7])*2,claimed:m[8]==null?'':Number(m[8])};
}
function parseTrailingLotteryIndependentRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<3)return null;
  const tail=lines.pop().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/i);if(!tail||lines.some(x=>/福彩|福体|福|体彩|排列三|排三|体|3D/i.test(x)))return null;
  if(!lines.every(x=>/(?:胆码|独胆|胆|双飞|飞|组六|组三|和值|跨度|直选|组选|直|组|转圈|旋转)/.test(x)))return null;
  return {lottery:tail[1],claimed:Number(tail[2]),lines};
}
function parseGroupHeaderRatedAndCounted(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<4)return null;
  const header=lines.shift().match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*(?:组选|组)\s*[,，:：]?$/i);if(!header)return null;
  const rated=lines.shift().match(/^(\d{3})\s*([零〇一二两三四五六七八九十\d]+)\s*倍\s*(?:合款|合计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(!rated)return null;
  const tail=lines.pop()?.match(/^(?:统计款|合计|总计|共计|共)\s*[:：]?\s*(\d+(?:\.\d+)?)(?:元|米|块)?[。.]?$/);if(!tail)return null;
  const count=lines.pop()?.match(/^(?:共|计)?\s*(\d+)\s*注\s*(?:合款|合计|共计|合|共)\s*(\d+(?:\.\d+)?)(?:元|米|块)?[。.]?$/);if(!count)return null;
  const numbers=[];for(const line of lines){if(!/^\d{3}(?:[\s、，,.。/+＋\-]+\d{3})*[\s、，,.。/+＋\-]*$/.test(line))return null;numbers.push(...line.match(/\d{3}/g));}
  return {lottery:header[1],rated:rated[1],ratedStake:chineseAmount(rated[2])*2,ratedClaim:Number(rated[3]),numbers,count:Number(count[1]),countClaim:Number(count[2]),claimed:Number(tail[1])};
}
function rewriteHeadedTwoCodeShared(value) {
  const text=String(value||'').trim(),m=text.match(/^(福彩体彩|福体|福彩|福|体彩排列三|体彩|体|排三|排列三|3D)\s*(组三|组六)\s*((?:\d{2}[\s、，,.。/;+＋*\-]+)*\d{2})\s*各\s*([零〇一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*(倍|元|米|块)\s*$/i);
  return m?`${m[1]} ${m[3]} ${m[2]}各${m[4]}${m[5]}`:text;
}
function parseHeadedGroupPoolAmount(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*(组三|组六)\s*\r?\n\s*(\d{4,10})\s*\r?\n\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块)?\s*[。.,，;；]?$/i);if(!m)return null;
  const type=m[2]==='组三'?'group3Multi':'group6Multi';if(new Set(m[3]).size!==m[3].length||!plays[type].prizeBySize[m[3].length]||(!m[5]&&/^\d{4,10}$/.test(m[4])&&new Set(m[4]).size===m[4].length))return null;
  return {lottery:m[1],type,pool:m[3],stake:Number(m[4])*(m[5]==='倍'?10:1)};
}
function parseHeadedDirectRateFormula(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(元|米|块)\s*((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})\s*(?:共|合计|共计)\s*(\d+)\s*注\s*(\d+)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*$/i);
  return m?{lottery:m[1],stake:Number(m[2]),numbers:m[4].match(/\d{3}/g),count:Number(m[5]),formulaCount:Number(m[6]),formulaRate:Number(m[7]),claimed:Number(m[8])}:null;
}
function parseRepeatedGroupSubtotalRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<3)return null;
  let lottery='',claimed='',rows=[];for(let line of lines){const marker=line.match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*/i);if(marker){lottery=marker[1];line=line.slice(marker[0].length).trim();if(!line)continue;}const total=line.match(/^(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}
    const m=line.match(/^((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})\s*各\s*([零〇一二两三四五六七八九十]+|\d+)\s*组\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)$/);if(!m||!lottery)return null;rows.push({lottery,numbers:m[1].match(/\d{3}/g),stake:chineseAmount(m[2])*2,subtotal:Number(m[3])});}
  return rows.length>=2?{rows,claimed}:null;
}
function parseBasicAndSumRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim().replace(/[，,。]+$/,'')).filter(Boolean);if(lines.length!==3)return null;
  const a=lines[0].match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*[,，.。:：]*\s*((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})\s*(组选|组|直选|直|单)\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*(组选|组|直选|直|单)\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*(?:合计|共计|合|共)\s*(\d+(?:\.\d+)?)$/i);
  const b=lines[1].match(/^和值\s*(\d{1,2})\s*[,，.。]?\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*(?:合计|共计|合|共)\s*(\d+(?:\.\d+)?)$/);
  const total=lines[2].match(/^(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)$/);if(!a||!b||!total||Number(b[1])>27)return null;
  const first=/组/.test(a[3])?'group':'direct',second=/组/.test(a[5])?'group':'direct';if(first===second)return null;const rates={[first]:chineseAmount(a[4])*2,[second]:chineseAmount(a[6])*2};
  return {lottery:a[1],numbers:a[2].match(/\d{3}/g),rates,sum:Number(b[1]),sumStake:chineseAmount(b[2])*10,subtotals:[Number(a[7]),Number(b[3])],claimed:Number(total[1])};
}
function parsePositionThenMixedGroupRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<6)return null;
  const marker=/^(福彩|福|体彩|体|排三|排列三|3D)$/i,first=lines[0].match(marker),boundary=lines.findIndex((line,i)=>i>0&&marker.test(line));if(!first||boundary<3)return null;
  const position=lines.slice(0,boundary).join('\n');if(!lines.slice(1,boundary).some(x=>/^百/.test(x))||!lines.slice(1,boundary).some(x=>/^十/.test(x))||!lines.slice(1,boundary).some(x=>/^个/.test(x)))return null;
  const lottery=lines[boundary],rows=lines.slice(boundary+1);if(rows.length<2||!rows.some(r=>/组三.*组六|组六.*组三/.test(r))||!rows.some(r=>/(?:直|单)/.test(r)&&/组/.test(r)))return null;
  if(rows.some(r=>/^(福彩|福|体彩|体|排三|排列三|3D)/i.test(r)))return null;
  return [position,...rows.map(row=>`${lottery}${row}`)];
}
function parseSimpleSingleSelect(value) {
  const text=String(value||'').trim(),lottery='(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)',nums='((?:\\d{3}[\\s、，,.。/;+＋*\\-]+)*\\d{3})',rate='([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)(元|米|块|倍)';
  const suffix=text.match(new RegExp(`^${lottery}?\\s*${nums}\\s*单选\\s*(?:各)?\\s*${rate}\\s*[。.]?$`,'i'));
  const prefix=text.match(new RegExp(`^${lottery}?\\s*单选\\s*(?:各)?\\s*${rate}\\s*[\\r\\n]+\\s*${nums}\\s*[。.]?$`,'i'));
  if(suffix)return {lottery:suffix[1]||'福',numbers:suffix[2].match(/\d{3}/g),stake:chineseAmount(suffix[3])*(suffix[4]==='倍'?2:1)};
  if(prefix)return {lottery:prefix[1]||'福',numbers:prefix[4].match(/\d{3}/g),stake:chineseAmount(prefix[2])*(prefix[3]==='倍'?2:1)};
  return null;
}
function parseCountedBlocksWithPosition(value) {
  const blocks=String(value||'').trim().split(/\r?\n\s*\r?\n/).map(s=>s.trim()).filter(Boolean);if(blocks.length!==4)return null;
  const first=blocks[0].replace(/^(福彩|福|体彩|体|排三|排列三|3D)\s*(直选|直|单|组选|组)\s*(?=\d)/i,'$1$2\n');
  const a=parseHeadedCountedUnitList(first),b=parseHeadedCountedUnitList(blocks[1]);if(!a||!b)return null;
  const pool=blocks[2];if(!/^(?:福彩|福|体彩|体|排列三|排三|3D)\s*\d{4,10}\s*(?:打)?组六/.test(pool))return null;
  const m=blocks[3].match(/^(福彩|福|体彩|体|排列三|排三|3D)\s*定位\s*\r?\n\s*百(?:位)?\s*(\d+)\s*\r?\n\s*十(?:位)?\s*(\d+)\s*\r?\n\s*个(?:位)?\s*(\d+)\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*\r?\n\s*(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?$/i);
  if(!m)return null;return {a,b,pool,lottery:m[1],position:[m[2],m[3],m[4]],stake:chineseAmount(m[5])*2,claimed:Number(m[6]),first,second:blocks[1]};
}
function parseHeadedListEachDirect(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<3)return null;
  const head=lines.shift().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*$/i);
  const tail=lines.pop().match(/^各\s*([零〇一二两三四五六七八九十]+|\d+)\s*(?:直|单)(?:选)?\s*(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?[。.]?$/);
  if(!head||!tail||lines.some(line=>!/^(?:\d{3}\s*[+＋、，,.。\s]*)+$/.test(line)))return null;
  return {lottery:head[1],numbers:lines.flatMap(line=>line.match(/\d{3}/g)),stake:chineseAmount(tail[1])*2,claimed:Number(tail[2])};
}
function parsePoolPrefixedGroupRates(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)?\s*(\d{4,10})\s*(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)?\s*([零〇一二两三四五六七八九十百千]+|\d+(?:\.\d+)?)\s*(倍|元|米|块)?\s*(组六|组三)\s*([零〇一二两三四五六七八九十百千]+|\d+(?:\.\d+)?)\s*(倍|元|米|块)?\s*(组六|组三)\s*$/i);
  if(!m||m[6]===m[9]||new Set(m[2]).size!==m[2].length||!plays.group3Multi.prizeBySize[m[2].length]||!plays.group6Multi.prizeBySize[m[2].length]||(m[1]&&m[3]&&m[1]!==m[3]))return null;
  return {lottery:m[1]||m[3]||'福',pool:m[2],rows:[{type:m[6]==='组六'?'group6Multi':'group3Multi',stake:chineseAmount(m[4])*(m[5]==='倍'?10:1)},{type:m[9]==='组六'?'group6Multi':'group3Multi',stake:chineseAmount(m[7])*(m[8]==='倍'?10:1)}]};
}
function completeBasicGroupShorthand(value) {
  return String(value||'').replace(/((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3}\s*(?:[零〇一二两三四五六七八九十]+|\d+)\s*(?:直|单)\s*)([零〇一二两三四五六七八九十]+|\d+)(?=\s*(?:🈴️?|合计|共计|合|共)\s*\d)/g,'$1$2组');
}
function parseBasicThenGroupWithTrailingLottery(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})\s*(?:直组|单组|组直|组单)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块)\s*((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})\s*(?:组选|组)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(元|米|块)\s*(?:合计|总计|共计|合|共|🈴️?)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*[。.]?$/i);
  return m?{basic:m[1].match(/\d{3}/g),basicStake:chineseAmount(m[2]),groups:m[4].match(/\d{3}/g),groupStake:chineseAmount(m[5]),claimed:Number(m[7]),lottery:m[8]}:null;
}
function parseMultiplePoolsBothGroups(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)?\s*(\d{4,10}(?:\s*[,，、/\s]\s*\d{4,10})+)\s*各\s*(?:组三组六|组六组三)\s*(?:各)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+)\s*(元|米|块|倍)\s*[，,。.]?$/i);if(!m)return null;
  const pools=m[2].match(/\d+/g);if(pools.some(p=>new Set(p).size!==p.length||!plays.group3Multi.prizeBySize[p.length]||!plays.group6Multi.prizeBySize[p.length]))return null;
  return {lottery:m[1]||'福',pools,stake:chineseAmount(m[3])*(m[4]==='倍'?10:1)};
}
function parseMultiplePoolMixedRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim().replace(/[，,。]+$/,'')).filter(Boolean);if(lines.length<2||!lines.some(line=>parseMultiplePoolsBothGroups(line)))return null;
  let lottery='福';const parts=[];for(let line of lines){const marker=line.match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*/i);if(marker){lottery=marker[1];line=line.slice(marker[0].length);}if(!line)return null;parts.push(`${lottery}${line}`);}return parts;
}
function parseThreeDigitBothGroupsEachMoney(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)?\s*(\d{3})\s*(?:组六组三|组三组六)\s*各(?:打|买|记)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(元|米|块)\s*(?:(?:合计|总计|共计|共|合)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?[。.]?$/i);
  return m&&new Set(m[2]).size===3?{lottery:m[1]||'福',pool:m[2],stake:chineseAmount(m[3]),claimed:m[5]==null?'':Number(m[5])}:null;
}
function parseGroupPoolsWithCountedLabels(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<2)return null;
  const head=lines.shift().match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*(组六|组三)\s*[:：,，]?$/i);if(!head)return null;
  const type=head[2]==='组六'?'group6Multi':'group3Multi',rows=[];
  for(const line of lines){const m=line.match(/^(\d{4,10})\s*([四五六七八九十\d]+)码\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+)\s*(元|米|块|倍)?[。.]?$/);if(!m||new Set(m[1]).size!==m[1].length||!plays[type].prizeBySize[m[1].length])return null;rows.push({pool:m[1],size:chineseAmount(m[2]),stake:chineseAmount(m[3])*(m[4]==='倍'?10:1)});}
  return {lottery:head[1],type,rows};
}
function parseSpacedDigitListAndRates(value) {
  const text=String(value||'').trim(),m=text.match(/^(.*?)\s*[.。]?\s*(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*(?:直选|直|单)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*(?:组选|组)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/is);
  if(!m)return null;const lines=m[1].split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<2)return null;
  const numbers=[];for(let line of lines){line=line.replace(/^[-－•]\s*/, '').trim();if(!/^\d[\d\s]*$/.test(line))return null;const n=line.replace(/\s/g,'');if(n.length!==3)return null;numbers.push(n);}
  return {numbers,lottery:m[2],direct:Number(m[3]),group:Number(m[4])};
}
function isUnnumberedStickyPlay(value) {
  return /^(?:福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)?\s*[，,：:]?\s*(?:沾边|粘边|粘边赖)\s*(?:(?:组三|组六)\s*(?:[零〇一二两三四五六七八九十]+|\d+)\s*倍\s*)+[。.]?$/i.test(String(value||'').trim());
}
function parseListSharedBasicPrefixRate(value) {
  const m=String(value||'').trim().match(/^((?:\d{3}[\s、，,.。/;+＋*\-]+)*\d{3})[\s、，,.。/;+＋*\-]*(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*(\d+(?:\.\d+)?)\s*(元|米|块)?\s*(?:各)?\s*(?:单组|直组|组单|组直)\s*(?:(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?)?\s*[。.]?$/i);
  return m?{numbers:m[1].match(/\d{3}/g),lottery:m[2],stake:Number(m[3]),claimed:m[5]==null?'':Number(m[5])}:null;
}
function parseTrailingLotteryTotalSections(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<2)return null;
  const last=lines.pop().match(/^(.*?)\s*(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?[。.]?$/i);
  if(!last||!last[1].trim())return null;lines.push(last[1].trim());
  if(lines.some(line=>/(?:福彩|体彩|福体|排列三|排三|3D|[福体])/i.test(line)||!/(?:组选|直选|组|直|单|胆|飞|和值|跨度|跨|定位|转)/.test(line)||!/\d/.test(line)))return null;
  return {lottery:last[2],claimed:Number(last[3]),parts:lines.map(line=>`${last[2]} ${line}`)};
}
function parseUnspecifiedDoubleDan(value) {
  const m=String(value||'').trim().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*[,，、:：]?\s*双胆\s*(\d{2})\s*(?:打|买|记)?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*[。.]?$/i);
  return m?{lottery:m[1],digits:m[2],stake:Number(m[3])}:null;
}
function parseHeadedCountedUnitList(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<3)return null;
  const header=lines.shift().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*(直选|直|单|组选|组)\s*$/i);
  const total=lines.pop().match(/^(?:合计|共计|共)\s*(\d+)\s*注\s*[,，、]?\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*(?:1|一)\s*注\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?[。.]?$/);
  if(!header||!total||lines.some(line=>!/^(?:\d{3}\s*[+＋、，,.。\s]*)+$/.test(line)))return null;
  return {lottery:header[1],play:/组/.test(header[2])?'group':'direct',numbers:lines.flatMap(line=>line.match(/\d{3}/g)),count:Number(total[1]),stake:Number(total[2]),claimed:Number(total[3])};
}
function parseHeadedDirectSubtotalList(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length<2)return null;
  const m=lines.shift().match(/^(福彩体彩|福体|福彩|福|体彩|体|排三|排列三|3D)\s*(?:直选|直|单)\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)\s*$/i);if(!m)return null;
  if(lines.some(line=>!/^(?:\d{3}\s*[+＋、，,.。\s]*)+$/.test(line)))return null;
  return {lottery:m[1],stake:chineseAmount(m[2])*2,claimed:Number(m[3]),numbers:lines.flatMap(line=>line.match(/\d{3}/g))};
}
function parseGroupedTicketSections(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const header=lines.shift()?.match(/^(福彩|福|体彩|体|排三|排列三|3D)\s*(?:组选|组)\s*[，,：:]?$/i);if(!header)return null;
  let pending=[],sections=[],claimed='';
  for(const line of lines){const total=line.match(/^(?:统计款|总计|合计|共计|总共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?[。.]?$/);if(total){claimed=Number(total[1]);continue;}
    const price=line.match(/^各\s*(\d+(?:\.\d+)?)\s*(元|米|块|注|倍)\s*(?:票)?\s*(?:合款|合计|共计|合|共)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?[。.]?$/);
    if(price){if(!pending.length)return null;sections.push({numbers:pending,stake:Number(price[1])*(price[2]==='注'||price[2]==='倍'?2:1),subtotal:Number(price[3])});pending=[];continue;}
    if(!/^(?:\d{3}\s*[+＋、，,.。\s]*)+$/.test(line))return null;pending.push(...line.match(/\d{3}/g));
  }
  if(pending.length||!sections.length)return null;if(claimed===''&&sections.length===1)claimed=sections[0].subtotal;return {lottery:header[1],sections,claimed};
}
function parseBossFusanGroupPool(value) {
  const m=String(value||'').trim().match(/^(?:老板\s*)?(?:福彩三[D地]?|福三[D地]?)\s*(组六|组三)\s*(\d{4,10})\s*(?:[四五六七八九十\d]+码)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+)\s*(元|米|块|倍)?\s*$/i);
  if(!m||new Set(m[2]).size!==m[2].length)return null;
  const type=m[1]==='组六'?'group6Multi':'group3Multi';if(!plays[type].prizeBySize[m[2].length])return null;
  return {type,pool:m[2],stake:chineseAmount(m[3])*(m[4]==='倍'?10:1)};
}
function parseTrailingLotteryCombinedPools(value) {
  const m=String(value||'').trim().match(/^([0-9]{3,10})\s*(组六组三|组三组六)\s*各(?:打|买|记)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+)\s*(?:元|米|块)?\s*(?:合计|总计|共计|合|共)\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百千]+)\s*(?:元|米|块)?\s*(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)\s*$/i);
  if(!m||new Set(m[1]).size!==m[1].length||!plays.group3Multi.prizeBySize[m[1].length]||!plays.group6Multi.prizeBySize[m[1].length])return null;
  return {pool:m[1],stake:chineseAmount(m[3]),claimed:chineseAmount(m[4]),lottery:m[5]};
}
function parseListedDanEach(value) {
  const source=String(value||'').trim(),m=source.match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)?\s*([0-9](?:\s*[,，、\/\s]\s*[0-9])+)\s*(?:独胆|独码|胆)\s*各(?:打|买|记)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(元|米|块|倍)?\s*(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)?\s*$/i)||source.match(/^(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)?\s*(?:独胆|独码|胆)\s*([0-9](?:\s*[,，、\/\s]\s*[0-9])+)\s*各(?:打|买|记)?\s*(\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(元|米|块|倍)?\s*(福彩体彩|福体|福彩|福|体彩|体|排列三|排三|3D)?\s*$/i);
  if(!m || (m[1] && m[5] && m[1]!==m[5]))return null;
  return {lottery:m[1]||m[5]||'福',digits:m[2].match(/\d/g),stake:chineseAmount(m[3])*(m[4]==='倍'?10:1)};
}
function parseDirectAndRotorSubtotalRows(value) {
  const lines=String(value||'').trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<3)return null;let lottery='',claimed='',rows=[];
  for(let line of lines){const total=line.match(/^(?:(?:合计|总计|共计|共)\s*)?(?:\d+(?:\.\d+)?\s*[+＋]\s*)+\d+(?:\.\d+)?\s*[=＝]\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/);if(total){claimed=Number(total[1]);continue;}const m=line.match(/^(福彩|福|体彩|体|排列三|排三|3D)?\s*(\d{3})\s*(直选|直|单|转子|转圈|旋转)\s*(?:各)?\s*([零〇一二两三四五六七八九十]+|\d+)\s*倍\s*(\d+(?:\.\d+)?)(?:元|米|块)?$/i);if(!m)return null;lottery=m[1]||lottery;if(!lottery)return null;const rotor=/转/.test(m[3]),stake=chineseAmount(m[4])*2;if(rotor&&new Set(m[2]).size!==3)return null;const amount=stake*(rotor?6:1);rows.push({lottery,number:m[2],rotor,stake,amount,subtotal:Number(m[5])});}
  return rows.length>=2&&rows.some(r=>r.rotor)&&rows.some(r=>!r.rotor)?{rows,claimed}:null;
}
function autoCalculateBet(text, allowCompound = true) {
  const explicitSingle=parseExplicitSingleSelectRows(text);
  if(explicitSingle){const amounts=explicitSingle.parts.map(p=>p.numbers.length*(p.direct+p.group)*lotteryTargets(p.lottery).length);return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:explicitSingle.claimed,confident:true,calculationAmounts:amounts,reasons:explicitSingle.parts.map(p=>`${p.lottery}${p.numbers.length}注，直选各${p.direct}元${p.group?`，组选各${p.group}元`:''}`)};}
  const rawAdjacentDirect=parseAdjacentNumberPlaySegments(text);
  if(rawAdjacentDirect&&rawAdjacentDirect.length>=2&&rawAdjacentDirect.every(p=>p.direct>0&&!p.group))return {amount:Number(rawAdjacentDirect.reduce((s,p)=>s+p.numbers.length*p.direct*lotteryTargets(p.lottery).length,0).toFixed(2)),claimed:extractClaimedAmount(text),confident:true,calculationAmounts:rawAdjacentDirect.map(p=>p.numbers.length*p.direct*lotteryTargets(p.lottery).length),reasons:rawAdjacentDirect.map(p=>`${p.lottery}${p.numbers.join('、')}直选各${p.direct}元`)};
  const rewrittenTwoCode=rewriteHeadedTwoCodeShared(text);
  if(rewrittenTwoCode!==String(text).trim())return autoCalculateBet(rewrittenTwoCode,allowCompound);
  const rawTwoCode=parseTwoCodeGroup3Order(text);
  if(rawTwoCode)return {amount:Number((rawTwoCode.selections.length*rawTwoCode.stake*lotteryTargets(text).length).toFixed(2)),claimed:rawTwoCode.claimed,confident:true,reasons:[`两码组三${rawTwoCode.selections.join('、')}，每组${rawTwoCode.stake}元`]};
  const headedPoolAmount=parseHeadedGroupPoolAmount(text);
  if(headedPoolAmount)return {amount:headedPoolAmount.stake*lotteryTargets(headedPoolAmount.lottery).length,claimed:'',confident:true,reasons:[`${headedPoolAmount.lottery}${headedPoolAmount.pool}${headedPoolAmount.type==='group3Multi'?'组三':'组六'}${headedPoolAmount.stake}元`]};
  const rawDanPack=parseDanAndUnspecifiedGroup3(text);
  if(rawDanPack)return {amount:Number(rawDanPack.parts.reduce((sum,p)=>sum+p.amount,0).toFixed(2)),claimed:rawDanPack.claimed,confident:true,reasons:rawDanPack.parts.map(p=>`${p.lottery}${p.selection}${p.type}=${p.amount}元`)};
  const rawGroupDanFly=parseGroupDanFlyCombination(text);
  if(rawGroupDanFly)return {amount:Number(rawGroupDanFly.parts.reduce((sum,p)=>sum+p.amount,0).toFixed(2)),claimed:rawGroupDanFly.claimed,confident:true,parts:rawGroupDanFly.parts,reasons:rawGroupDanFly.parts.map(p=>`${p.original}=${p.amount}元`)};
  const directRateFormula=parseHeadedDirectRateFormula(text);
  if(directRateFormula){const {numbers,count,formulaCount,stake,formulaRate,claimed,lottery}=directRateFormula,amount=Number((numbers.length*stake*lotteryTargets(lottery).length).toFixed(2)),mismatch=numbers.length!==count||count!==formulaCount||stake!==formulaRate;return {amount,claimed,confident:!mismatch,reasons:[`${numbers.length}注直选各${stake}元，共${amount}元；原报算式${formulaCount}×${formulaRate}=${claimed}${stake!==formulaRate?'，单价不一致':''}${numbers.length!==count?'，注数不一致':''}`],...(mismatch?{needs:['请核对注数和每注金额。']}:{})};}
  const groupSubtotalRows=parseRepeatedGroupSubtotalRows(text);
  if(groupSubtotalRows){const amounts=groupSubtotalRows.rows.map(r=>r.numbers.length*r.stake*lotteryTargets(r.lottery).length);return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:groupSubtotalRows.claimed,confident:true,calculationAmounts:amounts,reasons:groupSubtotalRows.rows.map((r,i)=>`${r.lottery}${r.numbers.length}注组选各${r.stake}元，共${amounts[i]}元；原报${r.subtotal}元${amounts[i]!==r.subtotal?`，原报${amounts[i]>r.subtotal?'少':'多'}${Math.abs(amounts[i]-r.subtotal)}元`:''}`)};}
  const basicAndSum=parseBasicAndSumRows(text);
  if(basicAndSum){const factor=lotteryTargets(basicAndSum.lottery).length,amounts=[basicAndSum.numbers.length*(basicAndSum.rates.direct+basicAndSum.rates.group)*factor,basicAndSum.sumStake*factor];return {amount:Number((amounts[0]+amounts[1]).toFixed(2)),claimed:basicAndSum.claimed,confident:true,calculationAmounts:amounts,reasons:[`${basicAndSum.numbers.length}个号码直选各${basicAndSum.rates.direct}元、组选各${basicAndSum.rates.group}元，共${amounts[0]}元${amounts[0]!==basicAndSum.subtotals[0]?`；原报${basicAndSum.subtotals[0]}元不符`:''}`,`和值${basicAndSum.sum}共${amounts[1]}元${amounts[1]!==basicAndSum.subtotals[1]?`；原报${basicAndSum.subtotals[1]}元不符`:''}`]};}
  const positionMixed=parsePositionThenMixedGroupRows(text);
  if(positionMixed){const results=positionMixed.map(p=>autoCalculateBet(p,false));if(results.some(r=>!r.confident||r.amount===''))return {amount:'',claimed:extractClaimedAmount(text),confident:false,reasons:['定位或后续各行投注未能完整识别。'],needs:['请核对每行号码和玩法。']};return {amount:Number(results.reduce((s,r)=>s+Number(r.amount),0).toFixed(2)),claimed:extractClaimedAmount(text),confident:true,calculationAmounts:results.map(r=>r.amount),reasons:positionMixed.map((p,i)=>`${p.replace(/\s+/g,' ')}：${results[i].amount}元`)};}
  const simpleSingleSelect=parseSimpleSingleSelect(text);
  if(simpleSingleSelect)return {amount:Number((simpleSingleSelect.numbers.length*simpleSingleSelect.stake*lotteryTargets(simpleSingleSelect.lottery).length).toFixed(2)),claimed:'',confident:true,reasons:[`${simpleSingleSelect.numbers.length}注单选，各${simpleSingleSelect.stake}元`]};
  const countedBlocks=parseCountedBlocksWithPosition(text);
  if(countedBlocks){const poolResult=autoCalculateBet(countedBlocks.pool,false),a=countedBlocks.a,b=countedBlocks.b,positions=countedBlocks.position.reduce((s,p)=>s*p.length,1),amounts=[a.numbers.length*a.stake*lotteryTargets(a.lottery).length,b.numbers.length*b.stake*lotteryTargets(b.lottery).length,Number(poolResult.amount),positions*countedBlocks.stake*lotteryTargets(countedBlocks.lottery).length],mismatch=a.numbers.length!==a.count||b.numbers.length!==b.count||amounts[0]!==a.claimed||amounts[1]!==b.claimed||!poolResult.confident;return {amount:Number(amounts.reduce((x,y)=>x+y,0).toFixed(2)),claimed:countedBlocks.claimed,confident:!mismatch,calculationAmounts:amounts,reasons:[`${a.numbers.length}注直选${amounts[0]}元`,`${b.numbers.length}注组选${amounts[1]}元`,`组六${amounts[2]}元`,`定位${positions}注${amounts[3]}元`],...(mismatch?{needs:['请核对各段注数和小计。']}:{})};}
  const headedEachDirect=parseHeadedListEachDirect(text);
  if(headedEachDirect)return {amount:headedEachDirect.numbers.length*headedEachDirect.stake*lotteryTargets(headedEachDirect.lottery).length,claimed:headedEachDirect.claimed,confident:true,reasons:[`${headedEachDirect.lottery}${headedEachDirect.numbers.length}注直选各${headedEachDirect.stake}元`]};
  const prefixedPoolRates=parsePoolPrefixedGroupRates(text);
  if(prefixedPoolRates)return {amount:prefixedPoolRates.rows.reduce((s,r)=>s+r.stake*lotteryTargets(prefixedPoolRates.lottery).length,0),claimed:'',confident:true,reasons:prefixedPoolRates.rows.map(r=>`${prefixedPoolRates.pool}${r.type==='group6Multi'?'组六':'组三'}${r.stake}元`)};
  const completedShorthand=completeBasicGroupShorthand(text);
  if(completedShorthand!==String(text))return autoCalculateBet(completedShorthand,allowCompound);
  const basicThenGroup=parseBasicThenGroupWithTrailingLottery(text);
  if(basicThenGroup){const factor=lotteryTargets(basicThenGroup.lottery).length,a=basicThenGroup.basic.length*basicThenGroup.basicStake*2*factor,b=basicThenGroup.groups.length*basicThenGroup.groupStake*factor;return {amount:Number((a+b).toFixed(2)),claimed:basicThenGroup.claimed,confident:true,calculationAmounts:[a,b],reasons:[`${basicThenGroup.basic.length}个号码直组各${basicThenGroup.basicStake}元，共${a}元`,`${basicThenGroup.groups.length}个号码组选各${basicThenGroup.groupStake}元，共${b}元`]};}
  const mixedPoolRows=parseMultiplePoolMixedRows(text);
  if(mixedPoolRows){const results=mixedPoolRows.map(p=>autoCalculateBet(p,false));if(results.some(r=>!r.confident||r.amount===''))return {amount:'',claimed:extractClaimedAmount(text),confident:false,reasons:['部分分行玩法未能可靠识别。'],needs:['请核对各行号码和金额。']};return {amount:Number(results.reduce((s,r)=>s+Number(r.amount),0).toFixed(2)),claimed:extractClaimedAmount(text),confident:true,calculationAmounts:results.map(r=>r.amount),reasons:results.map((r,i)=>`${mixedPoolRows[i]}：${r.amount}元`)};}
  const multiplePools=parseMultiplePoolsBothGroups(text);
  if(multiplePools)return {amount:multiplePools.pools.length*multiplePools.stake*2*lotteryTargets(multiplePools.lottery).length,claimed:'',confident:true,reasons:[`${multiplePools.pools.length}组号码，组三、组六各${multiplePools.stake}元`]};
  const threeBoth=parseThreeDigitBothGroupsEachMoney(text);
  if(threeBoth)return {amount:threeBoth.stake*2*lotteryTargets(threeBoth.lottery).length,claimed:threeBoth.claimed,confident:true,reasons:[`${threeBoth.lottery}${threeBoth.pool}组六、组三各${threeBoth.stake}元`]};
  const countedPools=parseGroupPoolsWithCountedLabels(text);
  if(countedPools){const mismatch=countedPools.rows.some(r=>r.size!==r.pool.length);return {amount:countedPools.rows.reduce((s,r)=>s+r.stake*lotteryTargets(countedPools.lottery).length,0),claimed:'',confident:!mismatch,reasons:countedPools.rows.map(r=>`${countedPools.lottery}${r.pool}${countedPools.type==='group6Multi'?'组六':'组三'}${r.stake}元${r.size!==r.pool.length?`；标注${r.size}码，实际${r.pool.length}码`:''}`),...(mismatch?{needs:['请核对号码数量。']}:{})};}
  const spacedList=parseSpacedDigitListAndRates(text);
  if(spacedList)return {amount:Number((spacedList.numbers.length*(spacedList.direct+spacedList.group)*lotteryTargets(spacedList.lottery).length).toFixed(2)),claimed:'',confident:true,reasons:[`${spacedList.lottery}${spacedList.numbers.length}个号码，直选各${spacedList.direct}元、组选各${spacedList.group}元`]};
  if(isUnnumberedStickyPlay(text))return {amount:'',claimed:'',confident:false,reasons:['沾边玩法未写沾边号码，不能把倍数当号码。'],needs:['请补充沾边号码。']};
  const basicPrefix=parseListSharedBasicPrefixRate(text);
  if(basicPrefix)return {amount:Number((basicPrefix.numbers.length*basicPrefix.stake*2*lotteryTargets(basicPrefix.lottery).length).toFixed(2)),claimed:basicPrefix.claimed,confident:true,reasons:[`${basicPrefix.lottery}${basicPrefix.numbers.length}个号码直选、组选各${basicPrefix.stake}元`]};
  const trailingSections=parseTrailingLotteryTotalSections(text);
  if(trailingSections){const results=trailingSections.parts.map(p=>autoCalculateBet(p,false));if(results.some(r=>!r.confident||r.amount===''))return {amount:'',claimed:trailingSections.claimed,confident:false,reasons:['分行投注中有未能可靠识别的项目。'],needs:['请核对各行玩法和金额。']};return {amount:Number(results.reduce((a,r)=>a+Number(r.amount),0).toFixed(2)),claimed:trailingSections.claimed,confident:true,calculationAmounts:results.map(r=>r.amount),reasons:results.map((r,i)=>`${trailingSections.parts[i]}：${r.amount}元`)};}
  const doubleDan=parseUnspecifiedDoubleDan(text);
  if(doubleDan)return {amount:doubleDan.stake*lotteryTargets(doubleDan.lottery).length,claimed:'',confident:true,reasons:[`${doubleDan.lottery}双胆${doubleDan.digits}按双飞${doubleDan.stake}元`]};
  const countedUnit=parseHeadedCountedUnitList(text);
  if(countedUnit){const mismatch=countedUnit.count!==countedUnit.numbers.length;return {amount:countedUnit.numbers.length*countedUnit.stake*lotteryTargets(countedUnit.lottery).length,claimed:countedUnit.claimed,confident:!mismatch,reasons:[`${countedUnit.lottery}${countedUnit.numbers.length}注${countedUnit.play==='direct'?'直选':'组选'}各${countedUnit.stake}元${mismatch?`；原报${countedUnit.count}注不符`:''}`],...(mismatch?{needs:['请核对号码数量。']}:{})};}
  const headedDirect=parseHeadedDirectSubtotalList(text);
  if(headedDirect)return {amount:headedDirect.numbers.length*headedDirect.stake*lotteryTargets(headedDirect.lottery).length,claimed:headedDirect.claimed,confident:true,reasons:[`${headedDirect.lottery}${headedDirect.numbers.length}注直选各${headedDirect.stake}元`]};
  const ticketSections=parseGroupedTicketSections(text);
  if(ticketSections){const amounts=ticketSections.sections.map(s=>s.numbers.length*s.stake*lotteryTargets(ticketSections.lottery).length);return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:ticketSections.claimed,confident:true,calculationAmounts:amounts,reasons:ticketSections.sections.map((s,i)=>`${s.numbers.length}注组选各${s.stake}元，共${amounts[i]}元${amounts[i]!==s.subtotal?`，原报小计${s.subtotal}元不符`:''}`)};}
  const bossPool=parseBossFusanGroupPool(text);
  if(bossPool)return {amount:bossPool.stake,claimed:'',confident:true,reasons:[`福彩${bossPool.pool.length}码${bossPool.type==='group6Multi'?'组六':'组三'}${bossPool.stake}元`]};
  const tailCombined=parseTrailingLotteryCombinedPools(text);
  if(tailCombined)return {amount:tailCombined.stake*2*lotteryTargets(tailCombined.lottery).length,claimed:tailCombined.claimed,confident:true,reasons:[`${tailCombined.lottery}${tailCombined.pool}组六、组三各${tailCombined.stake}元`]};
  const listedDan=parseListedDanEach(text);
  if(listedDan)return {amount:listedDan.digits.length*listedDan.stake*lotteryTargets(listedDan.lottery).length,claimed:'',confident:true,reasons:[`独胆${listedDan.digits.join('、')}各${listedDan.stake}元`]};
  const directRotorRows=parseDirectAndRotorSubtotalRows(text);
  if(directRotorRows){const amounts=directRotorRows.rows.map(r=>r.amount*lotteryTargets(r.lottery).length),incomplete=directRotorRows.rows.some((r,i)=>r.subtotal!==amounts[i]);return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:directRotorRows.claimed,confident:!incomplete,calculationAmounts:amounts,reasons:directRotorRows.rows.map((r,i)=>`${r.number}${r.rotor?'转子':'直选'}${amounts[i]}元${r.subtotal!==amounts[i]?`，原报${r.subtotal}元不符`:''}`),...(incomplete?{needs:['请核对分段小计。']}:{})};}
  const ratedCounted=parseGroupHeaderRatedAndCounted(text);
  if(ratedCounted){if(ratedCounted.count!==ratedCounted.numbers.length)return {amount:'',claimed:ratedCounted.claimed,confident:false,reasons:[`原报${ratedCounted.count}注，实际${ratedCounted.numbers.length}注`],needs:['请核对组选号码及注数。']};const a=ratedCounted.ratedStake,b=ratedCounted.numbers.length*2;return {amount:a+b,claimed:ratedCounted.claimed,confident:true,calculationAmounts:[a,b],reasons:[`${ratedCounted.rated}组选${a}元${a!==ratedCounted.ratedClaim?`，原报${ratedCounted.ratedClaim}元不符`:''}`,`${ratedCounted.count}注组选${b}元${b!==ratedCounted.countClaim?`，原报${ratedCounted.countClaim}元不符`:''}`]};}
  const trailingRows=parseTrailingLotteryIndependentRows(text);
  if(trailingRows){const parts=trailingRows.lines.map(line=>({original:`${trailingRows.lottery}${line}`,result:autoCalculateBet(`${trailingRows.lottery}${line}`,false)}));if(parts.some(p=>!p.result.confident||p.result.amount===''))return {amount:'',claimed:trailingRows.claimed,confident:false,reasons:['末尾彩种下的某一段无法完整识别'],needs:['请核对各行玩法和额度。']};return {amount:Number(parts.reduce((s,p)=>s+Number(p.result.amount),0).toFixed(2)),claimed:trailingRows.claimed,confident:true,parts:parts.map(p=>({original:p.original,amount:p.result.amount})),calculationAmounts:parts.map(p=>Number(p.result.amount)),reasons:parts.map(p=>`${p.original}：${p.result.amount}元`)};}
  const poolsBasic=parseGroupPoolsThenBasic(text);
  if(poolsBasic)return {amount:Number(((poolsBasic.pools.length*poolsBasic.groupStake+poolsBasic.numbers.length*(poolsBasic.direct+poolsBasic.group))*lotteryTargets(poolsBasic.lottery).length).toFixed(2)),claimed:poolsBasic.claimed,confident:true,reasons:[`${poolsBasic.pools.length}组${poolsBasic.type==='group6Multi'?'组六':'组三'}各${poolsBasic.groupStake}元；${poolsBasic.numbers.length}个号码直${poolsBasic.direct}元组${poolsBasic.group}元`]};
  const countedGroup3=parseCountedGroupAndGroup3(text);
  if(countedGroup3){const amount=Number((countedGroup3.numbers.length*(countedGroup3.group+countedGroup3.group3)).toFixed(2));if(countedGroup3.count!==countedGroup3.numbers.length)return {amount:'',claimed:countedGroup3.claimed,confident:false,reasons:[`标注${countedGroup3.count}注，实际${countedGroup3.numbers.length}注`],needs:['请核对号码和注数。']};if(countedGroup3.ambiguous.length)return {amount,claimed:countedGroup3.claimed,confident:false,reasons:[`${countedGroup3.count}注组选各${countedGroup3.group}元、组三各${countedGroup3.group3}元，共${amount}元；部分号码含重复数字`],needs:[`请确认${countedGroup3.ambiguous.join('、')}的“三码组三”如何核奖。`]};return {amount,claimed:countedGroup3.claimed,confident:true,reasons:[`${countedGroup3.count}注组选及三码组三分别计价`]};}
  const suffixDans=parseDigitsEachStakeThenDan(text);
  if(suffixDans)return {amount:Number((suffixDans.digits.length*suffixDans.stake*lotteryTargets(suffixDans.lottery).length).toFixed(2)),claimed:suffixDans.claimed,confident:true,reasons:[`独胆${suffixDans.digits.join('、')}各${suffixDans.stake}元`]};
  const mixedDantuoLists=parseMixedBasicAndDantuoLists(text);
  if(mixedDantuoLists){if(mixedDantuoLists.incomplete)return {amount:'',claimed:mixedDantuoLists.claimed,confident:false,reasons:['号码或分段玩法不完整'],needs:['请核对每段号码和玩法。']};const amounts=[],reasons=[];for(const r of mixedDantuoLists.rows){if(r.type==='basic'){const a=Number((r.numbers.length*(r.direct+r.group)*lotteryTargets(r.lottery).length).toFixed(2));amounts.push(a);reasons.push(`${r.lottery}${r.numbers.length}注各直${r.direct}元组${r.group}元：${a}元，原报${r.subtotal}元${a!==r.subtotal?'不符':''}`);}else{const result=autoCalculateBet(r.source,false);if(!result.confident)return {amount:'',claimed:mixedDantuoLists.claimed,confident:false,reasons:['胆拖或组选段无法完整识别'],needs:['请核对胆拖及金额。']};amounts.push(Number(result.amount));reasons.push(`${r.source}：${result.amount}元`);}}return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:mixedDantuoLists.claimed,confident:true,calculationAmounts:amounts,reasons};}
  const scopedBasicRows=parseScopedBasicSubtotalRows(text);
  if(scopedBasicRows){const amounts=scopedBasicRows.rows.map(r=>Number((r.numbers.length*(r.direct+r.group)*lotteryTargets(r.lottery).length).toFixed(2)));return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:scopedBasicRows.claimed,confident:true,calculationAmounts:amounts,reasons:scopedBasicRows.rows.map((r,i)=>`${r.lottery}第${i+1}段${amounts[i]}元${amounts[i]!==r.subtotal?`，原报小计${r.subtotal}元不符`:''}`)};}
  const scopedRotation=parseScopedFlyGroupRotation(text);
  if(scopedRotation){const amounts=scopedRotation.rows.map(r=>Number((r.amount*lotteryTargets(r.lottery).length).toFixed(2)));return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:scopedRotation.claimed,confident:true,calculationAmounts:amounts,reasons:scopedRotation.rows.map((r,i)=>`${r.lottery}${r.type==='fly'?'双飞':r.type==='group3'?'两码组三':'旋转'}${amounts[i]}元${r.amount!==r.subtotal?`，原报小计${r.subtotal}元不符`:''}`)};}
  const defaultGroupPools=parseDefaultGroupPoolHeader(text);
  if(defaultGroupPools){if(defaultGroupPools.incomplete)return {amount:'',claimed:defaultGroupPools.claimed,confident:false,reasons:['标注码数与实际号码不一致或号码重复'],needs:['请核对号码和码数。']};return {amount:Number((defaultGroupPools.pools.length*defaultGroupPools.stake*lotteryTargets(defaultGroupPools.lottery).length).toFixed(2)),claimed:defaultGroupPools.claimed,confident:true,reasons:[`${defaultGroupPools.pools.length}组${defaultGroupPools.type==='group6Multi'?'组六':'组三'}未写金额或倍数，按各一倍10元`]};}
  const headerPrice=parseHeaderBasicPriceTotal(text);
  if(headerPrice){const both=/直组|单组/.test(headerPrice.play);return {amount:Number((headerPrice.numbers.length*headerPrice.stake*(both?2:1)*lotteryTargets(headerPrice.lottery).length).toFixed(2)),claimed:headerPrice.claimed,confident:true,reasons:[`${headerPrice.numbers.length}注${headerPrice.play}每项${headerPrice.stake}元`]};}
  const countLotteryFormula=parseCountLotteryDirectFormula(text);
  if(countLotteryFormula){const actual=countLotteryFormula.numbers.length,calculated=Number((actual*countLotteryFormula.stake).toFixed(2));if(actual!==countLotteryFormula.count||countLotteryFormula.formulaCount!==countLotteryFormula.count||countLotteryFormula.formulaStake!==countLotteryFormula.stake)return {amount:'',claimed:countLotteryFormula.claimed,confident:false,reasons:[`原报${countLotteryFormula.count}注，实际${actual}注；按每注${countLotteryFormula.stake}元计算${calculated}元`],needs:['请核对号码、注数和算式后再记录。']};return {amount:calculated,claimed:countLotteryFormula.claimed,confident:true,reasons:[`${actual}注直选各${countLotteryFormula.stake}元`]};}
  const sharedLotteryList=parseSharedLotteryBasicList(text);
  if(sharedLotteryList)return {amount:Number((sharedLotteryList.numbers.length*(sharedLotteryList.direct+sharedLotteryList.group)*lotteryTargets(sharedLotteryList.lottery).length).toFixed(2)),claimed:sharedLotteryList.claimed,confident:true,reasons:[`${sharedLotteryList.numbers.length}个号码各直${sharedLotteryList.direct}元组${sharedLotteryList.group}元，按${lotteryTargets(sharedLotteryList.lottery).join('、')}分别计算`]};
  const equalsGroups=parseGroupEqualsRows(text);
  if(equalsGroups)return {amount:Number(equalsGroups.rows.reduce((s,r)=>s+r.stake*lotteryTargets(r.lottery).length,0).toFixed(2)),claimed:equalsGroups.claimed,confident:true,reasons:equalsGroups.rows.map(r=>`${r.lottery}${r.pool}${r.type==='group3Multi'?'组三':'组六'}${r.stake}元`)};
  const inlineBasicGroup=parseInlineBasicThenGroup(text);
  if(inlineBasicGroup)return {amount:Number(((inlineBasicGroup.basic.length*inlineBasicGroup.basicStake*2+inlineBasicGroup.groups.length*inlineBasicGroup.groupStake)*lotteryTargets(inlineBasicGroup.lottery).length).toFixed(2)),claimed:inlineBasicGroup.claimed,confident:true,reasons:[`${inlineBasicGroup.basic.length}注直组各${inlineBasicGroup.basicStake}元；${inlineBasicGroup.groups.length}注组选各${inlineBasicGroup.groupStake}元`]};
  const structuredMixed=parseLotteryBasicGroupRotorRows(text);
  if(structuredMixed){if(structuredMixed.incomplete)return {amount:'',claimed:structuredMixed.claimed,confident:false,reasons:['分段金额与号码不符'],needs:['请核对每段小计。']};const amounts=structuredMixed.rows.map(r=>(r.type==='basic'?r.numbers.length*(r.direct+r.group):r.type==='pool'?r.stake:r.stake*6)*lotteryTargets(r.lottery).length);return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:structuredMixed.claimed,confident:true,calculationAmounts:amounts,reasons:structuredMixed.rows.map((r,i)=>`${r.lottery}第${i+1}段${amounts[i]}元`)};}
  const listCountFormula=parseListCountPlayFormula(text);
  if(listCountFormula){if(listCountFormula.numbers.length!==listCountFormula.count||listCountFormula.formulaCount!==listCountFormula.count||listCountFormula.stake!==listCountFormula.formulaStake)return {amount:'',claimed:listCountFormula.claimed,confident:false,reasons:['号码注数或算式与玩法不符'],needs:['请核对注数、倍数和算式。']};return {amount:Number((listCountFormula.count*listCountFormula.stake).toFixed(2)),claimed:listCountFormula.claimed,confident:true,reasons:[`${listCountFormula.count}注${listCountFormula.play==='direct'?'直选':'组选'}各${listCountFormula.stake}元`]};}
  const positionPairs=parseTrailingTwoPositionRows(text);
  if(positionPairs)return {amount:Number((positionPairs.picks.length*positionPairs.stake*lotteryTargets(positionPairs.lottery).length).toFixed(2)),claimed:positionPairs.claimed,confident:true,reasons:[`${positionPairs.picks.length}组两码定位，各${positionPairs.stake}元`]};
  const danPos=parseBasicDantuoPosition(text);
  if(danPos)return {amount:Number(((danPos.numbers.length*danPos.basic*2+danPos.danStake+danPos.positionStake)*lotteryTargets(danPos.lottery).length).toFixed(2)),claimed:danPos.claimed,confident:true,reasons:[`${danPos.numbers.length}个号码直组各${danPos.basic}元，胆拖${danPos.danStake}元，两码定位${danPos.positionStake}元`]};
  const groupHeaderCount=parseGroupHeaderCountAndTotal(text);
  if(groupHeaderCount){if(groupHeaderCount.numbers.length!==groupHeaderCount.count)return {amount:'',claimed:groupHeaderCount.claimed,confident:false,reasons:[`原报${groupHeaderCount.count}注，实际${groupHeaderCount.numbers.length}注`],needs:['请核对号码数量。']};return {amount:groupHeaderCount.count*2,claimed:groupHeaderCount.claimed,confident:true,reasons:[`${groupHeaderCount.count}注组选，每注一倍2元`]};}
  const matrix=parseHorizontalPositionMatrices(text);
  if(matrix){if(matrix.incomplete)return {amount:'',claimed:matrix.claimed,confident:false,reasons:['横向定位的算式与号码或金额不符'],needs:['请核对每列号码及算式。']};const amounts=matrix.rows.map(group=>Number((group.reduce((s,p)=>s+p.reduce((n,d)=>n*d.length,1)*matrix.stake,0)*lotteryTargets(matrix.lottery).length).toFixed(2)));return {amount:Number(amounts.reduce((a,b)=>a+b,0).toFixed(2)),claimed:matrix.claimed,confident:true,calculationAmounts:amounts,reasons:amounts.map((a,i)=>`第${i+1}组横向定位${a}元`)};}
  const countedFormula=parseCountedGroupFormula(text);
  if(countedFormula){if(countedFormula.count!==countedFormula.numbers.length||countedFormula.formulaCount!==countedFormula.count||countedFormula.formulaStake!==countedFormula.stake)return {amount:'',claimed:countedFormula.claimed,confident:false,reasons:['号码注数、倍数与原文算式不一致'],needs:['请核对注数和算式。']};return {amount:Number((countedFormula.count*countedFormula.stake).toFixed(2)),claimed:countedFormula.claimed,confident:true,reasons:[`${countedFormula.count}注${countedFormula.play==='group'?'组选':'直选'}各${countedFormula.stake}元`]};}
  const group3Direct=parseGroup3DirectPool(text);
  if(group3Direct){if(group3Direct.invalid)return {amount:'',claimed:group3Direct.claimed,confident:false,reasons:['组三单选号包含重复数字'],needs:['请核对号码。']};const n=group3Direct.pool.length,count=n*(n-1)*3;return {amount:Number((count*group3Direct.times*2*lotteryTargets(group3Direct.lottery).length).toFixed(2)),claimed:group3Direct.claimed,confident:true,reasons:[`${n}码组三全排列${count}注，每注${group3Direct.times*2}元`]};}
  const mixedRows=parseBasicFlyGroupRows(text);
  if(mixedRows){const a=mixedRows.numbers.length*mixedRows.basicStake*2,b=mixedRows.flies.length*mixedRows.flyStake,c=mixedRows.pools.length*mixedRows.groupStake;if(a!==mixedRows.basicClaim)return {amount:'',claimed:mixedRows.claimed,confident:false,reasons:['直组小计与号码及单价不符'],needs:['请核对直组小计。']};return {amount:Number(((a+b+c)*lotteryTargets(mixedRows.lottery).length).toFixed(2)),claimed:mixedRows.claimed,confident:true,reasons:[`直组${a}元，双飞${b}元，组六${c}元`]};}
  const adjacentDans=parseAdjacentDansSharedStake(text);
  if(adjacentDans)return {amount:Number((adjacentDans.digits.length*adjacentDans.stake*lotteryTargets(adjacentDans.lottery).length).toFixed(2)),claimed:adjacentDans.claimed,confident:true,reasons:[`胆码${adjacentDans.digits.join('、')}各${adjacentDans.stake}元`]};
  const tailCountedList=parseCountedListPlayTotal(text);
  if(tailCountedList){if(tailCountedList.count!==tailCountedList.numbers.length)return {amount:'',claimed:tailCountedList.claimed,confident:false,reasons:[`原报${tailCountedList.count}注，实际${tailCountedList.numbers.length}注`],needs:['请核对号码与注数。']};return {amount:Number((tailCountedList.numbers.length*tailCountedList.stake).toFixed(2)),claimed:tailCountedList.claimed,confident:true,reasons:[`${tailCountedList.count}注${tailCountedList.play==='group'?'组选':'直选'}各${tailCountedList.stake}元`]};}
  const sharedPools=parseSharedGroupPoolHeader(text);
  if(sharedPools)return {amount:Number((sharedPools.pools.length*sharedPools.stake*2*lotteryTargets(sharedPools.lottery).length).toFixed(2)),claimed:sharedPools.claimed,confident:true,reasons:[`${sharedPools.pools.length}组号码，组三和组六各${sharedPools.stake}元`]};
  const trailingBasic=parseBasicListWithTrailingTotal(text);
  if(trailingBasic)return {amount:Number((trailingBasic.numbers.length*trailingBasic.stake*2*lotteryTargets(trailingBasic.lottery).length).toFixed(2)),claimed:trailingBasic.claimed,confident:true,reasons:[`${trailingBasic.numbers.length}个号码各直${trailingBasic.stake}元组${trailingBasic.stake}元`]};
  const originalText = text;
  text = normalizeChatDanDrag(normalizeBasicPlayColloquialisms(text));
  text = String(text).replace(/\bP\s*3\b/gi, '排三');
  const sharedPositions=parseSharedPositionRows(text);
  if(sharedPositions)return {amount:Number(sharedPositions.rows.reduce((s,r)=>s+r.positions.reduce((p,x)=>p*x.length,1)*sharedPositions.stake*lotteryTargets(r.lottery).length,0).toFixed(2)),claimed:sharedPositions.claimed,confident:true,reasons:sharedPositions.rows.map((r,i)=>`第${i+1}组${r.positions.map(x=>x.length).join('×')}注，各${sharedPositions.stake}元`)};
  const countedBasic=parseCountedBasicTail(text);
  if(countedBasic){if(countedBasic.count!==countedBasic.numbers.length)return {amount:'',claimed:countedBasic.claimed,confident:false,reasons:[`原报${countedBasic.count}注，实际${countedBasic.numbers.length}注`],needs:['请核对注数。']};return {amount:Number((countedBasic.numbers.length*(countedBasic.direct+countedBasic.group)).toFixed(2)),claimed:countedBasic.claimed,confident:true,reasons:[`${countedBasic.count}注各直${countedBasic.direct}元组${countedBasic.group}元`]};}
  const spanRows=parseSharedSpanRows(text);
  if(spanRows)return {amount:Number((spanRows.digits.length*spanRows.stake*lotteryTargets(spanRows.lottery).length).toFixed(2)),claimed:spanRows.claimed,confident:true,reasons:[`跨度${spanRows.digits.join('、')}各${spanRows.stake}元`]};
  const repeatedRows=parseRepeatedDirectGroupRows(originalText)||parseRepeatedDirectGroupRows(text);
  if(repeatedRows)return {amount:Number((repeatedRows.rows.reduce((s,r)=>s+r.direct+r.group,0)*lotteryTargets(repeatedRows.lottery).length).toFixed(2)),claimed:repeatedRows.claimed,confident:true,reasons:repeatedRows.rows.map(r=>`${r.number}直${r.direct}元组${r.group}元`)};
  const inlinePools=parseInlineBasicAndGroupPools(text);
  if(inlinePools){const a=inlinePools.numbers.length*(inlinePools.direct+inlinePools.group),b=inlinePools.pools.length*(inlinePools.six+inlinePools.three);if(a!==inlinePools.basicClaim||b!==inlinePools.groupClaim)return {amount:'',claimed:inlinePools.claimed,confident:false,reasons:['分段小计与号码和金额不符'],needs:['请核对每段小计。']};return {amount:Number((a+b).toFixed(2)),claimed:inlinePools.claimed,confident:true,reasons:[`${inlinePools.numbers.length}注直组共${a}元`,`${inlinePools.pools.length}组号码组六各${inlinePools.six}元、组三各${inlinePools.three}元，共${b}元`]};}
  const positionRows=parseOnePositionRows(text);
  if(positionRows){if(positionRows.incomplete)return {amount:'',claimed:positionRows.claimed,confident:false,reasons:['定位金额或倍数不完整'],needs:['请补充每个位置的金额或倍数。']};return {amount:Number((positionRows.rows.reduce((s,r)=>s+r.digits.length*r.rate,0)*lotteryTargets(positionRows.lottery).length).toFixed(2)),claimed:positionRows.claimed,confident:true,reasons:positionRows.rows.map(r=>`${r.position}位${r.digits.join('、')}各${r.rate}元`)};}
  const bracketed=parseBracketedDirectList(text);
  if(bracketed){if(bracketed.numbers.length!==bracketed.count)return {amount:'',claimed:bracketed.claimed,confident:false,reasons:[`括号标注${bracketed.count}注，实际${bracketed.numbers.length}注`],needs:['请核对号码和括号注数。']};return {amount:Number((bracketed.numbers.length*bracketed.stake).toFixed(2)),claimed:bracketed.claimed,confident:true,reasons:[`${bracketed.count}注直选各${bracketed.stake}元`]};}
  const groupDan=parseGroupAndDANAmounts(text);
  if(groupDan)return {amount:Number(((groupDan.group+groupDan.digits.length*groupDan.dan)*lotteryTargets(groupDan.lottery).length).toFixed(2)),claimed:groupDan.claimed,confident:true,reasons:[`${groupDan.number}组选${groupDan.group}元；胆${groupDan.digits.join('、')}各${groupDan.dan}元`]};
  const combinedCircle = parseCombinedCircleShorthand(text);
  if (combinedCircle) {
    const { rows, times, lotteries, claimed } = combinedCircle;
    if (!rows.length || !(times > 0)) return {
      amount: '', claimed, confident: false,
      reasons: ['转圈号码或倍数无效。'],
      needs: ['转圈组三至少需要两个不同数字，转圈组六至少需要三个不同数字，倍数须大于零。']
    };
    const calculationAmounts = rows.map(row => Number((row.base * times * lotteries.length).toFixed(2)));
    return {
      amount: Number(calculationAmounts.reduce((total, amount) => total + amount, 0).toFixed(2)),
      claimed, confident: true, calculationAmounts,
      reasons: rows.map(({ play, digits, base }) =>
        `${digits.join('')} ${play.name}，${base}元 × ${times}倍${lotteries.length === 2 ? '，福彩体彩各算一次' : ''}`)
    };
  }
  const sharedDanDrag = parseSharedSingleDanDrag(text);
  if (sharedDanDrag) return sharedDanDrag;
  const stickyList = parseListedStickyBets(text);
  if (stickyList) {
    const factor = lotteryTargets(stickyList.lottery).length;
    const calculationAmounts = stickyList.parts.map(part => part.base * part.times * factor);
    return {
      amount: calculationAmounts.reduce((total, amount) => total + amount, 0), claimed: stickyList.claimed, confident: true,
      calculationAmounts,
      reasons: stickyList.parts.map(part => `粘边赖${part.label} 胆${part.digits.join('')}，${part.base}元 × ${part.times}倍`)
    };
  }
  if (isUnpricedGroupDanDrag(text)) {
    return { amount: '', claimed: '', confident: false, reasons: ['已识别每组号码为组六胆拖。'], needs: ['末行只注明了组六，缺少每组的金额或倍数；请补在「都是打组六的」后。'] };
  }
  const namedPositions = parseNamedSinglePositions(text);
  if (namedPositions) {
    const { positions, stake, claimed, lotteries } = namedPositions;
    const labels = positions.map(([, position, digit]) => `${position}位${digit}`);
    if (stake === null) return {
      amount: '', claimed, confident: false,
      reasons: [`已识别为一码定位：${labels.join('、')}`],
      needs: [`${labels.join('、')}缺少投注金额或倍数，请在号码后补写「各5米」或「各1倍」。`]
    };
    const subtotal = Number((stake * lotteries.length).toFixed(2));
    return {
      amount: Number((subtotal * positions.length).toFixed(2)), claimed, confident: true,
      reasons: labels.map(label => `${label} 一码定位，每项${money(stake)}元${lotteries.length === 2 ? '，福彩体彩各算一次' : ''}`),
      calculationAmounts: labels.map(() => subtotal)
    };
  }
  const wildcardPosition = parseWildcardPositionPicks(text);
  if (wildcardPosition) {
    const { codes, stake } = wildcardPosition;
    const factor = lotteryTargets(text).length;
    return {
      amount: Number((codes.length * stake * factor).toFixed(2)),
      claimed: extractClaimedAmount(text),
      confident: true,
      calculationAmounts: codes.map(() => Number((stake * factor).toFixed(2))),
      reasons: codes.map(code => `${code.replaceAll('X', '*')} ${code.split('X').length === 2 ? '两码定位' : '一码定位'}，每项${money(stake)}元${factor === 2 ? '，福彩体彩各算一次' : ''}`)
    };
  }
  const sixSegments=parseTwoCodeSixSegments(text);
  if(sixSegments) return {amount:Number(sixSegments.rows.reduce((s,r)=>s+r.numbers.length*r.stake*lotteryTargets(r.lottery).length,0).toFixed(2)),claimed:sixSegments.claimed,confident:true,reasons:sixSegments.rows.map(r=>`${r.lottery}${r.numbers.join('、')}${r.type==='six'?'双飞（两码组六）':'直选'}各${r.stake}元`)};
  const priced = parsePricedListsAndRotors(text);
  if (priced) {
    if (priced.type === 'group') return {amount:Number(priced.rows.reduce((s,r)=>s+r.stake,0).toFixed(2)),claimed:priced.claimed,confident:true,reasons:priced.rows.map(r=>`${r.pool}组六${r.stake}元`)};
    if (priced.type === 'direct') return {amount:Number(priced.rows.reduce((s,r)=>s+r.numbers.length*r.stake,0).toFixed(2)),claimed:priced.claimed,confident:true,reasons:priced.rows.map(r=>`${r.lottery}${r.numbers.length}注直选×${r.stake}元`)};
    const amounts=[priced.numbers.length*priced.stake,6*priced.rotorStake];
    const mismatch=priced.subtotals.some((n,i)=>n!=null && Number(n)!==amounts[i]);
    if (mismatch) return {amount:'',claimed:'',confident:false,reasons:['分段小计与号码及倍数不符。'],needs:['请核对每段小计。']};
    return {amount:Number((amounts[0]+amounts[1]).toFixed(2)),claimed:'',confident:true,reasons:[`直选${amounts[0]}元，${priced.pool}组三全倒${amounts[1]}元`]};
  }
  const directFormula = parseListedDirectPriceFormula(text);
  if (directFormula) {
    const {numbers, count, price, claimed} = directFormula;
    if (numbers.length !== count) return {amount:'', claimed, confident:false, reasons:[`原文写${count}注，实际列出${numbers.length}注。`], needs:['请核对号码数量和公式中的注数。']};
    return {amount:Number((numbers.length * price).toFixed(2)), claimed, confident:true, reasons:[`${numbers.length}注直选 × 每注${price}元`]};
  }
  const fixedDans=parseTrailingFixedDans(text);
  if(fixedDans?.incomplete)return {amount:'',claimed:'',confident:false,reasons:['独胆号码或金额不完整。'],needs:['请核对每个独胆的金额。']};
  if(fixedDans)return {amount:Number((fixedDans.rows.reduce((s,p)=>s+p.stake,0)*lotteryTargets(fixedDans.lottery).length).toFixed(2)),claimed:'',confident:true,reasons:fixedDans.rows.map(p=>`${fixedDans.lottery}独胆${p.digit} ${p.stake}元`)};
  const mixedRotors=parseMixedRotorRows(text);
  if(mixedRotors?.incomplete)return {amount:'',claimed:mixedRotors.claimed,confident:false,reasons:['全倒号码、玩法或倍数不完整。'],needs:['请核对每行号码和倍数。']};
  if(mixedRotors)return {amount:Number(mixedRotors.rows.reduce((s,p)=>s+p.stake*lotteryTargets(p.lottery).length,0).toFixed(2)),claimed:mixedRotors.claimed,confident:true,reasons:mixedRotors.rows.map(p=>`${p.lottery}${p.pool}${p.play==='singleDigit'?'独胆':p.play==='circle6'?'组六全倒':'组三全倒'}${p.stake}元${p.subtotal!==null&&p.subtotal!==p.stake*lotteryTargets(p.lottery).length?`，原报小计${p.subtotal}元不符`:''}`)};
  const mixedTwoCodes=parseMixedTwoCodeGroups(text);
  if(mixedTwoCodes?.incomplete)return {amount:'',claimed:mixedTwoCodes.claimed,confident:false,reasons:['两码组合或直组号码、金额不完整。'],needs:['请核对每段号码和金额。']};
  if (mixedTwoCodes) {
    const { lottery, codes, groupStake, numbers, basicStake, claimed } = mixedTwoCodes;
    const amount = (codes.length * groupStake * 2 + numbers.length * basicStake * 2) * lotteryTargets(lottery).length;
    return { amount: Number(amount.toFixed(2)), claimed, confident: true,
      reasons: [`两码${codes.join('、')}双飞、两码组三各${money(groupStake)}元；${numbers.length}个号码直选、组选各${money(basicStake)}元，共${money(amount)}元`] };
  }
  const trailingPositionGroups=parseTrailingLotteryPositionAndGroups(text);
  if(trailingPositionGroups?.incomplete)return {amount:'',claimed:trailingPositionGroups.claimed,confident:false,reasons:['定位或复式号码、彩种、金额不完整。'],needs:['请逐段核对号码、倍数和金额。']};
  if(trailingPositionGroups){const reasons=[],mismatch=trailingPositionGroups.parts.find(p=>p.declaredSize&&p.declaredSize!==p.pool.length),amount=trailingPositionGroups.parts.reduce((sum,p)=>{const factor=lotteryTargets(p.lottery).length,count=p.type==='position'?p.position.百.length*p.position.十.length*p.position.个.length:1,total=Number((count*p.stake*factor).toFixed(2));reasons.push(p.type==='position'?`${p.lottery}定位${count}注×${p.stake}元=${total}元；原报${p.subtotal}元${p.subtotal!==total?'不符':''}`:`${p.lottery}${p.pool}${p.type==='group6Multi'?'组六':'组三'}各${p.stake}元，共${total}元${p.declaredSize&&p.declaredSize!==p.pool.length?`；标注${p.declaredSize}码，实际${p.pool.length}码`:''}`);return sum+total;},0);return {amount:Number(amount.toFixed(2)),claimed:trailingPositionGroups.claimed,confident:!mismatch,reasons,...(mismatch?{needs:['号码数量与标注不符，请核对后再核奖。']}:{})};}
  const structuredRewrite=rewriteStructuredCommonBets(text);
  if(structuredRewrite?.incomplete)return {amount:'',claimed:structuredRewrite.claimed,confident:false,reasons:['号码、注数或分段金额不完整。'],needs:['请核对号码、注数和玩法。']};
  if(structuredRewrite){const results=structuredRewrite.parts.map(p=>autoCalculateBet(p,false));if(results.some(r=>!r.confident))return {amount:'',claimed:structuredRewrite.claimed,confident:false,reasons:['分段玩法无法完整识别。'],needs:['请核对每段号码、玩法和金额。']};return {amount:Number(results.reduce((s,r)=>s+r.amount,0).toFixed(2)),claimed:structuredRewrite.claimed,confident:true,reasons:results.map((r,i)=>`第${i+1}段：${r.amount}元${structuredRewrite.subtotals?.[i]!=null&&structuredRewrite.subtotals[i]!==r.amount?`，原报小计${structuredRewrite.subtotals[i]}元不符`:''}；${(r.reasons||[]).join('；')}`)};}
  const twoCodeGroupFly=parseTwoCodeGroupAndFly(text);
  if(twoCodeGroupFly?.incomplete)return {amount:'',claimed:twoCodeGroupFly.claimed,confident:false,reasons:['两码组三、双飞号码或彩种不明确。'],needs:['请核对两码及彩种。']};
  if(twoCodeGroupFly)return {amount:Number((twoCodeGroupFly.codes.length*twoCodeGroupFly.stake*2*lotteryTargets(twoCodeGroupFly.lottery).length).toFixed(2)),claimed:twoCodeGroupFly.claimed,confident:true,reasons:[`${twoCodeGroupFly.lottery}${twoCodeGroupFly.codes.join('、')}两码组三、双飞各${twoCodeGroupFly.stake}元`]};
  const singleFlyRows=parseSingleFlyAmountRows(text);
  if(singleFlyRows?.incomplete)return {amount:'',claimed:singleFlyRows.claimed,confident:false,reasons:['单飞数字或金额不完整。'],needs:['请核对每行数字和投注金额。']};
  if(singleFlyRows)return {amount:Number((singleFlyRows.rows.reduce((s,p)=>s+p.stake,0)*lotteryTargets(singleFlyRows.lottery).length).toFixed(2)),claimed:singleFlyRows.claimed,confident:true,reasons:singleFlyRows.rows.map(p=>`${singleFlyRows.lottery}单飞（独胆）${p.digit} ${p.stake}元`)};
  const starPositionRows=parseStarPositionRows(text);
  if(starPositionRows?.incomplete)return {amount:'',claimed:starPositionRows.claimed,confident:false,reasons:['星号定位号码或金额不完整。'],needs:['请核对每行定位号码和金额。']};
  if(starPositionRows)return {amount:Number(starPositionRows.rows.reduce((s,p)=>s+p.stake*lotteryTargets(p.lottery).length,0).toFixed(2)),claimed:starPositionRows.claimed,confident:true,reasons:starPositionRows.rows.map(p=>`${p.lottery}两码定位${p.code.replace('X','*')} ${p.stake}元`)};
  const guardSharedFly=parseGuardGroupWithSharedFly(text);
  if(guardSharedFly?.incomplete)return {amount:'',claimed:guardSharedFly.claimed,confident:false,reasons:['复式防守或双飞号码、金额未完整识别。'],needs:['请核对复式金额及每组双飞号码和金额。']};
  if(guardSharedFly){const factor=lotteryTargets(guardSharedFly.lottery).length;return {amount:Number(((guardSharedFly.group6+guardSharedFly.group3+guardSharedFly.flies.reduce((s,p)=>s+p.stake,0))*factor).toFixed(2)),claimed:guardSharedFly.claimed,confident:true,reasons:[`${guardSharedFly.pool}组六${guardSharedFly.group6}元、组三${guardSharedFly.group3}元`,...guardSharedFly.flies.map(p=>`双飞${p.pair} ${p.stake}元`)]};}
  const plusRateBlocks=parsePlusSeparatedRateBlocks(text);
  if(plusRateBlocks?.incomplete)return {amount:'',claimed:plusRateBlocks.claimed,confident:false,reasons:['加号号码列表或各段玩法金额不完整。'],needs:['请核对每段号码和直组金额。']};
  if(plusRateBlocks){const factor=lotteryTargets(plusRateBlocks.lottery).length;return {amount:Number((plusRateBlocks.parts.reduce((sum,p)=>sum+p.numbers.length*(p.direct+p.group),0)*factor).toFixed(2)),claimed:plusRateBlocks.claimed,confident:true,reasons:plusRateBlocks.parts.map((p,i)=>{const n=Number((p.numbers.length*(p.direct+p.group)).toFixed(2));return `第${i+1}段${p.numbers.length}个号码各直${p.direct}元组${p.group}元，共${n}元${p.subtotal!==null&&p.subtotal!==n?`，原报小计${p.subtotal}元不符`:''}`;})};}
  const trailingLotteryTotal=parseBasicListWithTrailingLotteryTotal(text);
  if(trailingLotteryTotal?.incomplete)return {amount:'',claimed:trailingLotteryTotal.claimed,confident:false,reasons:['号码列表或前后彩种不一致。'],needs:['请核对号码分隔和彩种。']};
  if(trailingLotteryTotal)return {amount:trailingLotteryTotal.numbers.length*4*lotteryTargets(trailingLotteryTotal.lottery).length,claimed:trailingLotteryTotal.claimed,confident:true,reasons:[`${trailingLotteryTotal.lottery}${trailingLotteryTotal.numbers.length}个号码各一直一组，每个4元`]};
  if (!/(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排])/i.test(String(text))) {
    const result=autoCalculateBet(`福 ${text}`,allowCompound);
    return { ...result, notices: ['未注明彩种，按默认福彩计算。', ...(result.notices || [])] };
  }
  const sharedImplicit=parseSharedRatesAndImplicitGroup(text);
  if(sharedImplicit?.incomplete)return {amount:'',claimed:sharedImplicit.claimed,confident:false,reasons:['号码或复式金额未能完整识别。'],needs:['请核对每行号码和玩法。']};
  if(sharedImplicit){const total=(sharedImplicit.nums.length*(sharedImplicit.direct+sharedImplicit.group)+sharedImplicit.groups.reduce((sum,p)=>sum+p.stake,0))*lotteryTargets(sharedImplicit.lottery).length;
    return {amount:Number(total.toFixed(2)),claimed:sharedImplicit.claimed,confident:true,reasons:[`${sharedImplicit.nums.join('、')}各直${sharedImplicit.direct}元、组${sharedImplicit.group}元`,...sharedImplicit.groups.map(p=>`${p.selection}按组六${p.stake}元`)]};}
  const concatenated = findConcatenatedSingleNumbers(text);
  if (concatenated.length) return { amount: '', claimed: extractClaimedAmount(normalizeChineseClaimedTotals(text)), confident: false,
    reasons: [`发现可能连写的单式号码：${concatenated.map(item => item.value).join('、')}。`],
    needs: ['请核对红色号码，并在各个三位号码之间加空格；确认后再计算。'] };
  const missingSeparateRate = /(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)\s*(?:(?:直选|直|单)(?:[ \t]+|[，,；;]+)\s*(?:组选|组)(?![三六])|(?:组选|组)(?![三六])(?:[ \t]+|[，,；;]+)\s*(?:直选|直|单))\s*(?:不详|未知|待定)?\s*(?=$|[\r\n]|合计|总计|共计|一共|共)/.test(String(text));
  if (missingSeparateRate) return { amount: '', claimed: extractClaimedAmount(normalizeChineseClaimedTotals(text)), confident: false,
    reasons: ['直选和组选分别列出，但后一项没有写清金额或倍数。'], needs: ['请补充后一项的额度；若两项共用同一金额，请写“直组各×元”。'] };
  text = normalizeAuditNotation(text);
  const itemizedWildcardPosition = calculateItemizedWildcardPosition(text);
  if (itemizedWildcardPosition) return itemizedWildcardPosition;
  const countedDirectGroupWithPool = calculateCountedDirectGroupWithTrailingPool(text);
  if (countedDirectGroupWithPool) return countedDirectGroupWithPool;
  const prefixGroupSlash=parsePrefixGroupSlashPrice(text);
  if(prefixGroupSlash?.incomplete)return {amount:'',claimed:prefixGroupSlash.claimed,confident:false,reasons:['复式号码重复或该位数赔率未设置。'],needs:['请核对复式号码和赔率。']};
  if(prefixGroupSlash)return {amount:Number((prefixGroupSlash.stake*lotteryTargets(prefixGroupSlash.lottery).length).toFixed(2)),claimed:prefixGroupSlash.claimed,confident:true,reasons:[`${prefixGroupSlash.pool}${prefixGroupSlash.play==='group6Multi'?'组六':'组三'}${prefixGroupSlash.stake}元`]};
  const scopedBasicGroupFly=parseScopedBasicGroupFly(text);
  if(scopedBasicGroupFly?.incomplete)return {amount:'',claimed:scopedBasicGroupFly.claimed,confident:false,reasons:['福彩体彩分段的号码、玩法或金额不完整。'],needs:['请核对每段直组、复式及双飞号码。']};
  if (scopedBasicGroupFly) {
    const { parts, claimed } = scopedBasicGroupFly;
    const calculationAmounts = parts.map(part => {
      const subtotal = part.type === 'basic' ? part.numbers.length * 4
        : part.type === 'fly' ? part.pairs.length * part.stake : part.stake;
      return Number((subtotal * lotteryTargets(part.lottery).length).toFixed(2));
    });
    const reasons = parts.map(part => {
      if (part.type === 'basic') return `${part.lottery} ${part.numbers.length}个号码 ×（直2元 + 组2元）`;
      if (part.type === 'fly') {
        const play = part.pairs.every(pick => pick.length === 2) ? '双飞' : '飞';
        return `${part.lottery} ${play}${part.pairs.join('、')}，${part.pairs.length}项 × ${money(part.stake)}元`;
      }
      return `${part.lottery} ${part.pool} ${plays[part.type].name}，1组 × ${money(part.stake)}元`;
    });
    const amount = Number(calculationAmounts.reduce((sum, value) => sum + value, 0).toFixed(2));
    return { amount, claimed, confident: true, reasons, calculationAmounts };
  }
  const repeatedBasic=parseRepeatedBasicBlocks(text);
  if(repeatedBasic?.incomplete)return {amount:'',claimed:repeatedBasic.claimed,confident:false,reasons:['跨行号码、玩法或金额不完整。'],needs:['请核对每段彩票、号码和直组金额。']};
  if (repeatedBasic) {
    const { parts, claimed, reportedAddends } = repeatedBasic;
    const calculationAmounts = [];
    let amount = 0;
    const reasons = parts.map((part, index) => {
      const subtotal = Number(((part.leopard ?? (part.flies ? part.flies.length*part.flyStake : part.numbers.length * (part.direct + part.group))) * lotteryTargets(part.lottery).length).toFixed(2));
      calculationAmounts.push(subtotal);
      amount += subtotal;
      const difference = part.subtotal === null ? 0 : Number((part.subtotal - subtotal).toFixed(2));
      const comparison = part.subtotal === null ? '' : `，原报小计${money(part.subtotal)}元`;
      const warning = difference ? `（不符，原报${difference > 0 ? '多' : '少'}${money(Math.abs(difference))}元）` : '';
      return part.leopard != null ? `第${index + 1}段${part.lottery}豹子全包，共${money(subtotal)}元${comparison}${warning}` : part.flies ? `第${index + 1}段${part.lottery}${part.flies.length}组双飞各${part.flyStake}元，共${money(subtotal)}元${comparison}${warning}` : `第${index + 1}段${part.lottery}${part.numbers.length}个号码各直${part.direct}元组${part.group}元，共${money(subtotal)}元${comparison}${warning}`;
    });
    if (reportedAddends.length && parts.every(part => part.subtotal !== null)) {
      const unmatchedSubtotals = parts.map(part => part.subtotal);
      const unmatchedAddends = reportedAddends.filter(addend => {
        const index = unmatchedSubtotals.indexOf(addend);
        if (index < 0) return true;
        unmatchedSubtotals.splice(index, 1);
        return false;
      });
      const listAmounts = amounts => amounts.map(value => `${money(value)}元`).join('、');
      if (unmatchedAddends.length) reasons.push(`总算式与各组原报小计不符，多列了 ${listAmounts(unmatchedAddends)}`);
      if (unmatchedSubtotals.length) reasons.push(`总算式与各组原报小计不符，少列了 ${listAmounts(unmatchedSubtotals)}`);
    }
    return { amount: Number(amount.toFixed(2)), claimed, confident: true, reasons, calculationAmounts };
  }
  const compactDanLeopard=parseCompactDanAndLeopard(text);
  if(compactDanLeopard){const count=compactDanLeopard.type==='dan'?compactDanLeopard.digits.length:1;
    return {amount:Number((count*compactDanLeopard.stake*lotteryTargets(compactDanLeopard.lottery).length).toFixed(2)),claimed:compactDanLeopard.claimed,confident:true,reasons:[compactDanLeopard.type==='dan'?`独胆${compactDanLeopard.digits.join('、')}各${compactDanLeopard.stake}元`:`豹子全包${compactDanLeopard.stake}元`]};}
  const positionMulti=parseSeparatePositionMulti(text);
  if(positionMulti?.incomplete)return {amount:'',claimed:positionMulti.claimed,confident:false,reasons:['分彩种定位号码或每注金额不完整。'],needs:['请核对每段百、十、个位及金额。']};
  if(positionMulti)return {amount:Number(positionMulti.parts.reduce((sum,p)=>sum+p.positions.百.length*p.positions.十.length*p.positions.个.length*p.stake*lotteryTargets(p.lottery).length,0).toFixed(2)),claimed:positionMulti.claimed,confident:true,reasons:positionMulti.parts.map(p=>`${p.lottery}定位复式${p.positions.百.length}×${p.positions.十.length}×${p.positions.个.length}注，每注${p.stake}元`)};
  const headedDantuo=parseHeadedListsWithDantuo(text);
  if(headedDantuo?.incomplete)return {amount:'',claimed:headedDantuo.claimed,confident:false,reasons:['分段投注号码或金额不完整。'],needs:['请核对每段玩法及对应号码。']};
  if(headedDantuo){let total=0;const reasons=[];for(const p of headedDantuo.parts){let amount;if(p.type==='numbers')amount=p.nums.length*p.stake*(Number(p.direct)+Number(p.group))*lotteryTargets(p.lottery).length;else {const r=autoCalculateBet(p.source,false);if(!r.confident)return {amount:'',claimed:headedDantuo.claimed,confident:false,reasons:['特殊玩法无法完整计算。'],needs:['请核对胆码、拖码或跨度及金额。']};amount=r.amount;}total+=amount;reasons.push(p.type==='numbers'?`${p.lottery}${p.nums.length}注${p.direct?'直':''}${p.group?'组':''}各${p.stake}元，共${amount}元${p.subtotal!==null&&p.subtotal!==amount?`，原报小计${p.subtotal}元不符`:''}`:`${p.source}：${amount}元`);}return {amount:Number(total.toFixed(2)),claimed:headedDantuo.claimed,confident:true,reasons};}
  const pricedGroupRows=parsePricedGroupRows(text);
  if(pricedGroupRows?.incomplete)return {amount:'',claimed:pricedGroupRows.claimed,confident:false,reasons:['组选分段的号码、注数或金额未能完整识别。'],needs:['请核对每段注数和投注金额。']};
  if(pricedGroupRows){const factor=lotteryTargets(pricedGroupRows.lottery).length;
    return {amount:Number((pricedGroupRows.parts.reduce((sum,p)=>sum+p.numbers.length*p.stake,0)*factor).toFixed(2)),claimed:pricedGroupRows.claimed,confident:true,reasons:pricedGroupRows.parts.map(p=>{const total=Number((p.numbers.length*p.stake).toFixed(2));return `组选${p.numbers.length}注各${p.stake}元，计算${total}元${p.subtotal!==null&&p.subtotal!==total?`，原报小计${p.subtotal}元不符`:''}`;})};}
  const distinctDirect=parseDistinctDirectMulti(text);
  if(distinctDirect?.incomplete)return {amount:'',claimed:distinctDirect.claimed,confident:false,reasons:['复式号码重复或标注个数不符。'],needs:['请核对号码与个数。']};
  if(distinctDirect)return {amount:Number((distinctDirect.count*distinctDirect.stake*lotteryTargets(distinctDirect.lottery).length).toFixed(2)),claimed:distinctDirect.claimed,confident:true,reasons:[`${distinctDirect.digits.length}码直选组六全排列${distinctDirect.count}注，每注${distinctDirect.stake}元`]};
  const separatedItems=parseSeparatedLotteryItems(text);
  if(separatedItems?.incomplete)return {amount:'',claimed:separatedItems.claimed,confident:false,reasons:['福彩体彩分段中有未识别的玩法或金额。'],needs:['请核对每项号码、玩法和金额。']};
  if(separatedItems)return {amount:Number(separatedItems.parts.reduce((sum,p)=>sum+p.stake*lotteryTargets(p.lottery).length,0).toFixed(2)),claimed:separatedItems.claimed,confident:true,reasons:separatedItems.parts.map(p=>`${p.lottery}${p.position||''}${p.selection} ${plays[p.play].name} ${p.stake}元`)};
  const standalonePositions=parseStandalonePositionList(text);
  if(standalonePositions)return {amount:Number((standalonePositions.codes.length*standalonePositions.stake*lotteryTargets(standalonePositions.lottery).length).toFixed(2)),claimed:standalonePositions.claimed,confident:true,
    reasons:[`两码定位${standalonePositions.codes.map(code=>code.replace('X','*')).join('、')}各${standalonePositions.stake}元`]};
  const explicitLotterySections=parseLabeledMultiPositionSections(text);
  if(explicitLotterySections?.incomplete)return {amount:'',claimed:explicitLotterySections.claimed,confident:false,reasons:['福体彩分段中有未能完整识别的玩法或金额。'],needs:['请核对各段号码、玩法及金额。']};
  if(explicitLotterySections){const amount=explicitLotterySections.parts.reduce((sum,part)=>sum+part.selections.length*part.stake*lotteryTargets(part.lottery).length,0);
    return {amount:Number(amount.toFixed(2)),claimed:explicitLotterySections.claimed,confident:true,reasons:explicitLotterySections.parts.map(part=>`${part.lottery}${part.play==='pos2'?'两码定位':part.play==='directMulti'?'复式':part.play==='group6Multi'?'组六':'组三'}${part.selections.length}组各${part.stake}元`)};}
  const numberedRateBlocks=parseNumberBlocksWithLotteryRates(text);
  if(numberedRateBlocks?.incomplete)return {amount:'',claimed:numberedRateBlocks.claimed,confident:false,reasons:['号码或玩法金额不完整，不能只计算部分内容。'],needs:['请核对每组号码及对应的彩种、玩法和金额。']};
  if(numberedRateBlocks){const amount=numberedRateBlocks.blocks.reduce((sum,block)=>sum+block.rates.reduce((part,rate)=>part+block.numbers.length*rate.stake*lotteryTargets(rate.lottery).length,0),0);
    return {amount:Number(amount.toFixed(2)),claimed:numberedRateBlocks.claimed,confident:true,reasons:numberedRateBlocks.blocks.map(block=>`${block.numbers.join('、')}：${block.rates.map(rate=>`${rate.lottery}${rate.group?'组':'直'}各${rate.stake}元`).join('，')}`)};}
  const headedBasic=parseBasicHeadedBlocks(text);
  if(headedBasic?.incomplete)return {amount:'',claimed:headedBasic.claimed,confident:false,reasons:['分段号码或每注金额未写完整。'],needs:['请检查各玩法的号码与共用金额。']};
  if(headedBasic){const factor=lotteryTargets(headedBasic.lottery).length;
    return {amount:Number((headedBasic.parts.reduce((sum,p)=>sum+p.numbers.length*p.stake,0)*factor).toFixed(2)),claimed:headedBasic.claimed,confident:true,
      reasons:[`按玩法分段：${headedBasic.parts.map(p=>`${p.group?'组选':'直选'}${p.numbers.length}注各${p.stake}元`).join('；')}${factor===2?'，福彩体彩各算一次':''}`]};}
  const groupSixRotors=parseGroupSixDirectRotors(text);
  if(groupSixRotors)return {amount:Number((groupSixRotors.numbers.length*groupSixRotors.stake*lotteryTargets(groupSixRotors.lottery).length).toFixed(2)),claimed:groupSixRotors.claimed,confident:true,
    reasons:[`${groupSixRotors.numbers.join('、')}分别组六全倒直选，各${groupSixRotors.stake}元${lotteryTargets(groupSixRotors.lottery).length===2?'，福彩体彩各算一次':''}`]};
  const positionDashRows=parsePositionDashPriceRows(text);
  if(positionDashRows?.incomplete)return {amount:'',claimed:positionDashRows.claimed,confident:false,reasons:['定位行不完整或无法识别，不能只计算一部分。'],needs:['请核对每行号码和金额。']};
  if(positionDashRows){const factor=lotteryTargets(positionDashRows.lottery).length;
    return {amount:Number((positionDashRows.rows.reduce((sum,row)=>sum+row.stake,0)*factor).toFixed(2)),claimed:positionDashRows.claimed,confident:true,
      reasons:[`定位逐项金额：${positionDashRows.rows.map(row=>`${row.code.replaceAll('X','*')}=${row.stake}元`).join('；')}${factor===2?'，福彩体彩各算一次':''}`]};}
  const sharedPositionRows=parseSharedRatePositionRows(text);
  if(sharedPositionRows){const count=sharedPositionRows.rows.reduce((sum,row)=>sum+row.count,0),factor=lotteryTargets(sharedPositionRows.lottery).length;
    return {amount:Number((count*sharedPositionRows.stake*factor).toFixed(2)),claimed:sharedPositionRows.claimed,confident:true,
      reasons:[`${sharedPositionRows.rows.length}行定位组合：${sharedPositionRows.rows.map(row=>`${row.hundreds.length}×${row.tens.length}×${row.ones.length}=${row.count}注`).join('；')}，共${count}注，每注直选${sharedPositionRows.stake}元${factor===2?'，福彩体彩各算一次':''}`]};}
  const eachBareFly=parseEachBareTwoCodeFly(text);
  if(eachBareFly)return {amount:Number((eachBareFly.selections.length*eachBareFly.stake*lotteryTargets(eachBareFly.lottery).length).toFixed(2)),claimed:eachBareFly.claimed,confident:true,
    reasons:[`双飞${eachBareFly.selections.join('、')}各${eachBareFly.stake}元${lotteryTargets(eachBareFly.lottery).length===2?'，福彩体彩各算一次':''}`]};
  const sharedDanRate = parseSharedDanRateAndDigits(text);
  if (sharedDanRate) return {amount:Number((sharedDanRate.digits.length*sharedDanRate.stake*lotteryTargets(sharedDanRate.lottery).length).toFixed(2)),claimed:sharedDanRate.claimed,confident:true,
    reasons:[`独胆${sharedDanRate.digits.join('、')}各${sharedDanRate.stake}元${lotteryTargets(sharedDanRate.lottery).length===2?'，福彩体彩各算一次':''}`]};
  const pricedList = parseListRateBeforePlayWithTotal(text);
  if (pricedList) return {amount:Number((pricedList.numbers.length*pricedList.stake*lotteryTargets(pricedList.lottery).length).toFixed(2)),claimed:pricedList.claimed,confident:true,
    reasons:[`${pricedList.numbers.length}个号码${pricedList.group?'组选':'直选'}各${pricedList.stake}元；末尾${pricedList.claimed}元为原报合计`]};
  const sharedThreePlays = parseSharedThreeGroupPlays(text);
  if (sharedThreePlays) return {amount:Number((sharedThreePlays.stake * 3 * lotteryTargets(sharedThreePlays.lottery).length).toFixed(2)),claimed:sharedThreePlays.claimed,confident:true,
    reasons:[`${sharedThreePlays.selection}组六、组三、复式各${sharedThreePlays.stake}元${lotteryTargets(sharedThreePlays.lottery).length === 2 ? '，福彩体彩各算一次' : ''}`]};
  const countedListWithTrailingPlay = calculateCountedListWithTrailingPlay(text);
  if (countedListWithTrailingPlay) return countedListWithTrailingPlay;
  const directMultiGroup6=parseDirectMultiAndGroup6(text);
  if(directMultiGroup6){const amount=Number((directMultiGroup6.selections.length*directMultiGroup6.stake*2*lotteryTargets(directMultiGroup6.lottery).length).toFixed(2));
    return {amount,claimed:directMultiGroup6.claimed,confident:!directMultiGroup6.missingOdds,reasons:[`${directMultiGroup6.selections.join('、')}复式和组六各${directMultiGroup6.stake}元`],...(directMultiGroup6.missingOdds?{needs:['该位数的直选复式赔率未设置，请先核对赔率。']}:{})};}
  const wildcardFly=parseWildcardAndFlySections(text);
  if(wildcardFly){const factor=lotteryTargets(wildcardFly.lottery).length,amount=(wildcardFly.selections.length*wildcardFly.positionStake+wildcardFly.fly.length*wildcardFly.flyStake)*factor;
    return {amount:Number(amount.toFixed(2)),claimed:wildcardFly.claimed,confident:true,reasons:[`两码定位${wildcardFly.selections.length}注各${wildcardFly.positionStake}元；双飞${wildcardFly.fly.length}组各${wildcardFly.flyStake}元${factor===2?'，福彩体彩各算一次':''}`]};}
  const implicitDirect=parseImplicitSingleDirect(text);
  if(implicitDirect)return {amount:Number((implicitDirect.numbers.length*implicitDirect.stake*lotteryTargets(implicitDirect.lottery).length).toFixed(2)),claimed:implicitDirect.claimed,confident:true,
    reasons:[`未注明直组，按直选计算：${implicitDirect.numbers.join('、')}各${implicitDirect.stake}元`]};
  const adjacentMultiGroups=parseAdjacentMultiGroups(text);
  if(adjacentMultiGroups)return {amount:Number(adjacentMultiGroups.parts.reduce((sum,part)=>sum+part.amount,0).toFixed(2)),claimed:adjacentMultiGroups.claimed,confident:true,
    reasons:[`分段计算：${adjacentMultiGroups.parts.map(part=>`${part.lottery}${part.selection}${part.play}=${part.amount}元`).join('；')}`]};
  const sharedFly=parseSharedFlyEachAmount(text);
  if(sharedFly)return {amount:Number((sharedFly.selections.length*sharedFly.stake*(sharedFly.lottery?lotteryTargets(sharedFly.lottery).length:1)).toFixed(2)),claimed:sharedFly.claimed,confident:Boolean(sharedFly.lottery),
    reasons:[`双飞${sharedFly.selections.join('、')}各${sharedFly.stake}元`],...(sharedFly.lottery?{}:{needs:['请补充福彩或体彩，再记录或核奖。']})};
  const danGroup3Pack=parseDanAndUnspecifiedGroup3(text);
  if(danGroup3Pack)return {amount:Number(danGroup3Pack.parts.reduce((sum,part)=>sum+part.amount,0).toFixed(2)),claimed:danGroup3Pack.claimed,confident:true,
    reasons:[`逐项金额：${danGroup3Pack.parts.map(part=>`${part.lottery}${part.selection}${part.type}=${part.amount}元`).join('；')}`]};
  const directDashMoney=parseDirectNumberDashMoney(text);
  if(directDashMoney)return {amount:Number((directDashMoney.stake*lotteryTargets(directDashMoney.lottery).length).toFixed(2)),claimed:directDashMoney.claimed,confident:true,
    reasons:[`${directDashMoney.lottery}${directDashMoney.number}直选${directDashMoney.stake}元`]};
  const implicitGroup6=parseImplicitMultiGroup6(text);
  if(implicitGroup6) return {amount:Number((implicitGroup6.selections.length*implicitGroup6.stake*(implicitGroup6.lottery?lotteryTargets(implicitGroup6.lottery).length:1)).toFixed(2)),claimed:implicitGroup6.claimed,confident:Boolean(implicitGroup6.lottery),
    reasons:[`${implicitGroup6.selections.join('、')}按组六各${implicitGroup6.stake}元计算`],...(implicitGroup6.lottery?{}:{needs:['请补充福彩或体彩，再记录或核奖。']})};
  const multilineSum = parseMultilineSumList(text);
  if (multilineSum) return {amount:Number((multilineSum.sums.length*multilineSum.stake*lotteryTargets(multilineSum.lottery).length).toFixed(2)),claimed:multilineSum.claimed,confident:true,
    reasons:[`和值${multilineSum.sums.join('、')}各${multilineSum.stake}元${lotteryTargets(multilineSum.lottery).length===2?'，福彩体彩各算一次':''}`]};
  const groupDanFly = parseGroupDanFlyCombination(text);
  if (groupDanFly) return {amount:Number(groupDanFly.parts.reduce((sum,part)=>sum+part.amount,0).toFixed(2)),claimed:groupDanFly.claimed,confident:true,parts:groupDanFly.parts,
    reasons:[`组选、独胆、双飞分别计算：${groupDanFly.parts.map(part=>`${part.original}=${part.amount}元`).join('；')}`]};
  const sharedTwoCodeGroupPlays = parseSharedTwoCodeGroupPlays(text);
  if (sharedTwoCodeGroupPlays) {
    const { lottery, pairs, stake, claimed } = sharedTwoCodeGroupPlays;
    const subtotal = pairs.length * stake * lotteryTargets(lottery).length;
    return { amount: Number((2 * subtotal).toFixed(2)), claimed, confident: true,
      reasons: [`${pairs.length}组两码（${pairs.join('、')}），双飞和两码组三各按每组${money(stake)}元，分别为${money(subtotal)}元`] };
  }
  const sharedTwoCodeRows = parseSharedTwoCodeRows(text);
  if (sharedTwoCodeRows) return { amount: Number((sharedTwoCodeRows.selections.length * sharedTwoCodeRows.stake * lotteryTargets(sharedTwoCodeRows.lottery).length).toFixed(2)), claimed: sharedTwoCodeRows.claimed, confident: true,
    reasons: [`两码${sharedTwoCodeRows.play}：${sharedTwoCodeRows.selections.join('、')}，各${sharedTwoCodeRows.stake}元${lotteryTargets(sharedTwoCodeRows.lottery).length === 2 ? '，福彩体彩各算一次' : ''}`] };
  const flexibleScopes = parseFlexibleSpecialScopes(text);
  if (flexibleScopes) return { amount: Number(flexibleScopes.parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed: flexibleScopes.claimed, confident: true,
    parts: flexibleScopes.parts, reasons: [`按各段彩票与玩法分别计算：${flexibleScopes.parts.map(part => `${part.original}=${part.amount}元`).join('；')}`] };
  const sameLotteryParts = parseSameLotteryFlexibleParts(text);
  if (sameLotteryParts?.ambiguous) return { amount: '', claimed: sameLotteryParts.claimed, confident: false, reasons: ['同一行的号码、玩法和金额存在多种分段方式。'], needs: ['请用换行或标点分开每一项，再计算。'] };
  if (sameLotteryParts) return { amount: Number(sameLotteryParts.parts.reduce((sum, part) => sum + part.amount, 0).toFixed(2)), claimed: sameLotteryParts.claimed, confident: true,
    parts: sameLotteryParts.parts, reasons: [`同一彩票分段计算：${sameLotteryParts.parts.map(part => `${part.original}=${part.amount}元`).join('；')}`] };
  const flexiblePosition = parseFlexiblePositionMoney(text);
  if (flexiblePosition) return { amount: Number((flexiblePosition.count * flexiblePosition.stake * flexiblePosition.factor).toFixed(2)), claimed: flexiblePosition.claimed, confident: true,
    reasons: [`${flexiblePosition.two ? '两码' : '一码'}定位共${flexiblePosition.count}项，各${flexiblePosition.stake}元${flexiblePosition.factor === 2 ? '，福体各算一次' : ''}`] };
  const flexibleSpecial = parseFlexibleSpecialMoney(text);
  if (flexibleSpecial) return { amount: Number((flexibleSpecial.stake * flexibleSpecial.factor).toFixed(2)), claimed: flexibleSpecial.claimed, confident: true,
    reasons: [`${flexibleSpecial.selection}${flexibleSpecial.play}按${flexibleSpecial.stake}元计算${flexibleSpecial.factor === 2 ? '，福体各算一次' : ''}`] };
  const flexibleCash = parseFlexibleDirectGroupMoney(text);
  if (flexibleCash) return { amount: Number((flexibleCash.numbers.length * (flexibleCash.direct + flexibleCash.group) * flexibleCash.factor).toFixed(2)), claimed: flexibleCash.claimed, confident: true,
    reasons: [`${flexibleCash.numbers.length}个号码各直${flexibleCash.direct}元、组${flexibleCash.group}元${flexibleCash.factor === 2 ? '，福体各算一次' : ''}`] };

  const bareSum = parseBareSingleSumMoney(text);
  if (bareSum) return { amount: Number((bareSum.stake * lotteryTargets(text).length).toFixed(2)),
    claimed: extractClaimedAmount(text), confident: true, reasons: [`和值${bareSum.sum}按${bareSum.stake}元计算`] };
  const sharedRows = parseScopedRowsWithSharedRates(text);
  if (sharedRows?.incomplete) return { amount: '', claimed: sharedRows.claimed, confident: false,
    reasons: ['共用玩法后还有无法确定的投注内容，不能只计算前面的部分。'] };
  if (sharedRows) return {
    amount: Number(sharedRows.parts.reduce((sum, part) => sum + (part.original ? part.amount : part.numbers.length * (part.direct + part.group) * lotteryTargets(part.lottery).length), 0).toFixed(2)),
    claimed: sharedRows.claimed, confident: true,
    reasons: sharedRows.parts.map(part => part.original ? `${part.original}=${part.amount}元` : `${part.lottery}${part.numbers.length}个号码 ×（直${part.direct}元＋组${part.group}元）${lotteryTargets(part.lottery).length === 2 ? ' × 两边' : ''}`)
  };
  const trailingBasicLists = parseTrailingBasicLotteryLists(text);
  if (trailingBasicLists?.incomplete) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const isSummary = line => /^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(line);
    const meaningful = lines.filter(line => !isSummary(line));
    const hasCompleteLines = meaningful.length > 1 && meaningful.every(line => /直|单|组|飞|定位|胆|拖|和值|跨度|豹子|转圈|转子/.test(line) || /^(?:福彩|体彩|福体|福|体|排三|排列三|3\s*[Dd])?\s*\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/i.test(line));
    if (allowCompound && hasCompleteLines && /直|单|组|飞|定位|胆|拖|和值|跨度|豹子|转圈|转子/.test(meaningful.at(-1))) {
      const compound = calculateMultilineCompound(normalizeBetAliases(text), trailingBasicLists.claimed);
      if (compound && (compound.confident || compound.needs?.length)) return compound;
    }
    return { amount: '', claimed: trailingBasicLists.claimed, confident: false,
      reasons: ['后续内容无法确定号码、玩法或彩种，不能只计算前面的部分。'] };
  }
  if (trailingBasicLists) return {
    amount: Number(trailingBasicLists.parts.reduce((sum, part) => sum + part.numbers.length * (part.direct + part.group) * lotteryTargets(part.lottery).length, 0).toFixed(2)),
    claimed: trailingBasicLists.claimed, confident: true,
    reasons: trailingBasicLists.parts.map(part => `${part.lottery}${part.numbers.length}个号码 ×（直${part.direct}元＋组${part.group}元）${lotteryTargets(part.lottery).length === 2 ? ' × 两边' : ''}`)
  };
  if (allowCompound && /\r?\n/.test(text) && lotteryTargets(text).length === 1) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const numberOnly = line => /^(?:(?:福彩|体彩|福体|福|体|排列三|排三|3\s*[Dd])\s*)?\d{3}(?:[\s、，,.。/\-]+\d{3})*[\s、，,.。/\-]*$/i.test(line.replace(/(?:合计|总计|共计|一共|共|计)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim());
    const hasContinuedNumbers = lines.some((line, index) => index + 1 < lines.length && numberOnly(line) && /直|单|组|飞|定位/.test(lines.slice(index + 1).join(' ')));
    const hasNumbersAfterPlay = lines.some((line, index) => index + 1 < lines.length && /(?:直|单|组)[^\r\n]*[，,]\s*\d{3}(?:[\s、，,.。/\-]+\d{3})*\s*$/.test(line) && /直|单|组|飞|定位/.test(lines[index + 1]));
    const hasSeparateCounts = lines.filter(line => /\d+\s*注/.test(line) && /直|组/.test(line)).length > 1;
    const hasLaterLeopard = lines.some((line, index) => index > 0 && /^(?:[福褔体體]?\s*)?(\d)\1\1\s*(?:各打|各|打)?\s*(?:[一二两三四五六七八九十]+|\d+)\s*倍/.test(line));
    const hasInlineSubtotals = /🈴/.test(text) && lines.filter(line => /直|组|和值|飞/.test(line)).length > 1;
    const hasPricedHeader = lines.some((line, index) => index + 1 < lines.length && /^(?:(?:福彩|体彩|福|体)\s*)?(?:直选|组选|直|组)\s*(?:各)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)$/.test(line) && numberOnly(lines[index + 1]));
    const hasSharedPlayHeader = lines.some(line => /^(?:(?:福彩|体彩|福|体|排列三|排三|3\s*[Dd])\s*)?(?:直选|组选|直|组)$/.test(line));
    const hasPostfixedLottery = /(?:福体|福彩|体彩|福|体|排列三|排三)\s*(?:合计|总计|共计|一共|共)/.test(lines.at(-1)) && lines.filter(line => /直|单|组|飞|定位|胆|和值|跨度|豹子/.test(line)).length > 1;
    if (!hasSharedPlayHeader && (hasContinuedNumbers || hasNumbersAfterPlay || hasSeparateCounts || hasLaterLeopard || hasInlineSubtotals || hasPricedHeader || hasPostfixedLottery)) {
      const compound = calculateMultilineCompound(normalizeBetAliases(text), extractClaimedAmount(normalizeChineseClaimedTotals(text)));
      if (compound?.confident && compound.amount !== '') return compound;
    }
  }
  if (allowCompound && !/[\r\n]/.test(text) && /双?飞/.test(text) && /直|单|组/.test(text) && /[，,；;]/.test(text)) {
    const compound = calculateDelimitedCompound(normalizeBetAliases(text), extractClaimedAmount(normalizeChineseClaimedTotals(text)));
    if (compound?.confident && compound.amount !== '') return compound;
  }
  const lotterySections = parseExplicitLotterySections(text);
  if (lotterySections) return {
    amount: Number(lotterySections.reduce((sum, section) => sum + Number(section.amount), 0).toFixed(2)),
    claimed: extractClaimedAmount(normalizeChineseClaimedTotals(text)), confident: true,
    calculationAmounts: lotterySections.map(section => section.amount),
    reasons: lotterySections.map((section, index) =>
      `第${index + 1}段 ${lotteryTargets(section.lottery).join(" + ")}：${section.reasons.join("；")}。小计 ${money(section.amount)} 元`)
  };
  const scopedHeaders = parsePrefixedBasicTrailingRates(text) || parseScopedBasicHeaderLists(text);
  if (scopedHeaders) return {
    amount: Number(scopedHeaders.parts.reduce((sum, part) => sum + part.numbers.length * (part.direct + part.group) * lotteryTargets(part.lottery).length, 0).toFixed(2)),
    claimed: scopedHeaders.claimed, confident: true,
    reasons: scopedHeaders.parts.map(part => `${part.lottery}标题下${part.numbers.length}个号码 ×（直${part.direct}元 + 组${part.group}元）${lotteryTargets(part.lottery).length === 2 ? ' × 两边' : ''}`)
  };
  const completeGroupMoneyBlocks = parseCompleteGroupMoneyBlocks(text);
  if (completeGroupMoneyBlocks) {
    const amounts = completeGroupMoneyBlocks.parts.map(part => part.type === 'basic' ? part.numbers.length * (part.direct + part.group) : part.type === 'rotor' ? part.count * part.stake : part.rates.reduce((sum, rate) => sum + rate.stake, 0));
    return { amount: Number((amounts.reduce((sum, amount) => sum + amount, 0) * completeGroupMoneyBlocks.factor).toFixed(2)), claimed: completeGroupMoneyBlocks.claimed, confident: true,
      reasons: [`按完整号码及各段单价计算：${amounts.map(amount => Number((amount * completeGroupMoneyBlocks.factor).toFixed(2))).join(' + ')}元`] };
  }
  const sharedTailGroupAmount = parseSharedTailGroupAmount(text);
  if (sharedTailGroupAmount) return { amount: Number(sharedTailGroupAmount.parts.reduce((sum, part) => sum + part.selections.length * sharedTailGroupAmount.stake * lotteryTargets(part.lottery).length, 0).toFixed(2)), claimed: sharedTailGroupAmount.claimed, confident: true,
    reasons: [`按各行彩票归属共用${sharedTailGroupAmount.group3 ? '组三' : '组六'}金额：${sharedTailGroupAmount.parts.map(part => `${part.lottery}${part.selections.join('、')}各${sharedTailGroupAmount.stake}元`).join('；')}`] };
  const twoCodeGroup3Order = parseTwoCodeGroup3Order(text);
  if (twoCodeGroup3Order) return { amount: Number((twoCodeGroup3Order.selections.length * twoCodeGroup3Order.stake * lotteryTargets(text).length).toFixed(2)), claimed: twoCodeGroup3Order.claimed, confident: true,
    reasons: [`两码组三${twoCodeGroup3Order.selections.join('、')}，每组${twoCodeGroup3Order.stake}元${lotteryTargets(text).length === 2 ? ' × 福彩体彩两边' : ''}`] };
  const scopedDanAndGroups = parseScopedDanAndGroupAmounts(text);
  if (scopedDanAndGroups) return { amount: Number(scopedDanAndGroups.reduce((sum, part) => sum + part.selections.length * part.stake * lotteryTargets(part.lottery).length, 0).toFixed(2)), claimed: extractClaimedAmount(text), confident: true,
    reasons: [`独胆与组选按盘别、号码及金额分别计算：${scopedDanAndGroups.map(part => `${part.lottery}${part.type === 'dan' ? '独胆' : part.type === 'group3' ? '组三' : '组六'} ${part.selections.join('、')}各${part.stake}元`).join('；')}`] };
  const namedLeopardSingles = parseNamedLeopardSingles(text);
  if (namedLeopardSingles) return { amount: Number((namedLeopardSingles.numbers.length * namedLeopardSingles.stake * lotteryTargets(text).length).toFixed(2)), claimed: extractClaimedAmount(text), confident: true,
    reasons: [`指定${namedLeopardSingles.numbers.length}个豹子号码，各${namedLeopardSingles.stake}元${lotteryTargets(text).length === 2 ? ' × 福彩体彩两边' : ''}`] };
  const leadingPriceSubtotal = calculateLeadingSinglePriceWithSubtotal(text, lotteryTargets(text).length);
  if (leadingPriceSubtotal) return leadingPriceSubtotal;
  const sharedDirectGroupRates = calculateSharedDirectGroupRates(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (sharedDirectGroupRates) return sharedDirectGroupRates;
  const adjacentNumberPlays = calculateAdjacentNumberPlaySegments(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (adjacentNumberPlays) return adjacentNumberPlays;
  const threePositionTrailingMoney = calculateThreePositionTrailingMoney(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (threePositionTrailingMoney) return threePositionTrailingMoney;
  const defaultGroup3ListMoney = calculateDefaultGroup3ListMoney(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (defaultGroup3ListMoney) return defaultGroup3ListMoney;
  const sharedMixedGroupRates = calculateSharedMixedGroupRates(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (sharedMixedGroupRates) return sharedMixedGroupRates;
  const sharedSingleAndGroup3 = calculateSharedSingleAndGroup3(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (sharedSingleAndGroup3) return sharedSingleAndGroup3;
  const compoundSelectionBasis = calculateCompoundSelectionBasis(text, extractClaimedAmount(normalizeChineseClaimedTotals(text)));
  if (compoundSelectionBasis) return compoundSelectionBasis;
  text = normalizeChineseClaimedTotals(text)
    // “拖码”常被写成同音的“托码”；仅在数字夹着该字时统一，避免改动普通文本。
    .replace(/(?<=\d)\s*托\s*(?=\d)/g, '拖')
    // 两位重复号的“对”是“对子”的常用简写，如“55对10元”。
    .replace(/(?<!\d)(\d)\1\s*对(?=\s*(?:各(?:打)?|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))/g, '$1$1对子');
  const explicitInheritedMultilineBets = calculateExplicitInheritedMultilineBets(text, extractClaimedAmount(text));
  if (explicitInheritedMultilineBets) return explicitInheritedMultilineBets;
  const mixedDanTuoMultiline = allowCompound ? calculateMixedDanTuoMultiline(text, extractClaimedAmount(text)) : null;
  if (mixedDanTuoMultiline) return mixedDanTuoMultiline;
  const bareFixedDanAndSumLines = calculateBareFixedDanAndSumLines(text, extractClaimedAmount(text));
  if (bareFixedDanAndSumLines) return bareFixedDanAndSumLines;
  const lotterySeparatedBasicLines = calculateLotterySeparatedBasicLines(text, extractClaimedAmount(text));
  if (lotterySeparatedBasicLines) return lotterySeparatedBasicLines;
  const prefixedGroupDirectNumbers = calculatePrefixedGroupDirectNumbers(text, extractClaimedAmount(text));
  if (prefixedGroupDirectNumbers) return prefixedGroupDirectNumbers;
  const trailingGroupDirectNumbers = calculateTrailingGroupDirectNumbers(text, extractClaimedAmount(text));
  if (trailingGroupDirectNumbers) return trailingGroupDirectNumbers;
  const explicitGroupSelectionMoney = calculateExplicitGroupSelectionMoney(text, extractClaimedAmount(text));
  if (explicitGroupSelectionMoney) return explicitGroupSelectionMoney;
  const positionAndMultiGroupLines = calculatePositionAndMultiGroupLines(text, extractClaimedAmount(text));
  if (positionAndMultiGroupLines) return positionAndMultiGroupLines;
  const countHeaderWithNumberList = calculateCountHeaderWithNumberList(text, extractClaimedAmount(text));
  if (countHeaderWithNumberList) return countHeaderWithNumberList;
  if (/[！!]/.test(text)) {
    const exclamationHeaderNumbers = calculateExclamationHeaderNumbers(text, extractClaimedAmount(text));
    if (exclamationHeaderNumbers) return exclamationHeaderNumbers;
    const exclamationCompound = calculateExclamationCompound(text, extractClaimedAmount(text));
    if (exclamationCompound) return exclamationCompound;
  }
  const claimedMatch = text.match(/(?:合计|总计|共计|一共|共)\s*[:：]?\s*(\d+(?:\.\d+)?)/);
  const countedLotteryFactor = /(?:福|福彩|褔)/.test(text) && /(?:体|体彩|體|排列三|排三)/.test(text) ? 2 : 1;
  const countedDirectGroupLines = calculateCountedDirectGroupLines(text, claimedMatch ? Number(claimedMatch[1]) : '', countedLotteryFactor);
  if (countedDirectGroupLines) return countedDirectGroupLines;
  text = normalizeBetAliases(text);
  const singleNumberValidationSource = text;
  const leadingBasicHeaderNumberList = calculateLeadingBasicHeaderNumberList(text, '');
  if (leadingBasicHeaderNumberList) return leadingBasicHeaderNumberList;
  const rawClaimed = extractClaimedAmount(text);
  const recordedGroupFixedMoney = calculateRecordedGroupFixedMoney(text, rawClaimed);
  if (recordedGroupFixedMoney) return recordedGroupFixedMoney;
  const lotteryMarkedDirectGroupLines = calculateLotteryMarkedDirectGroupLines(text, rawClaimed);
  if (lotteryMarkedDirectGroupLines) return lotteryMarkedDirectGroupLines;
  const postfixedLotterySegments = calculatePostfixedLotterySegments(text, rawClaimed);
  if (postfixedLotterySegments) return postfixedLotterySegments;
  const lotteryRowsWithSharedPlay = calculateLotteryRowsWithSharedPlay(text, rawClaimed);
  if (lotteryRowsWithSharedPlay) return lotteryRowsWithSharedPlay;
  const scopedGroupHeaderLists = calculateScopedGroupHeaderLists(text, rawClaimed);
  if (scopedGroupHeaderLists) return scopedGroupHeaderLists;
  const blankLineCompoundBets = calculateBlankLineCompoundBets(text, rawClaimed);
  if (blankLineCompoundBets) return blankLineCompoundBets;
  const mixedSpecialMultilineBets = calculateMixedSpecialMultilineBets(text, rawClaimed);
  if (mixedSpecialMultilineBets) return mixedSpecialMultilineBets;
  const listedGroupThreeDirectTotal = calculateListedGroupThreeDirectTotal(text, rawClaimed);
  if (listedGroupThreeDirectTotal) return listedGroupThreeDirectTotal;
  const trailingLotteryBlocks = calculateTrailingLotteryBlocks(text, rawClaimed);
  if (trailingLotteryBlocks) return trailingLotteryBlocks;
  const trailingGroupMultiplierLists = calculateTrailingGroupMultiplierLists(text, rawClaimed);
  if (trailingGroupMultiplierLists) return trailingGroupMultiplierLists;
  const sharedBasicHeaderLists = calculateSharedBasicHeaderLists(text, rawClaimed);
  if (sharedBasicHeaderLists) return sharedBasicHeaderLists;
  const structuredDanTuo = calculateStructuredDanTuo(text, rawClaimed);
  if (structuredDanTuo) return structuredDanTuo;
  const rawBareSingleDoubleFixedAmount = calculateBareSingleDoubleFixedAmount(text, rawClaimed);
  if (rawBareSingleDoubleFixedAmount) return rawBareSingleDoubleFixedAmount;
  const rawListedLeopardSingles = calculateListedLeopardSingles(text, rawClaimed);
  if (rawListedLeopardSingles) return rawListedLeopardSingles;
  const rawPrefixedIndependentBetLines = calculatePrefixedIndependentBetLines(text, rawClaimed);
  if (rawPrefixedIndependentBetLines) return rawPrefixedIndependentBetLines;
  const rawNumbersThenSharedDirectGroupMultiplier = calculateNumbersThenSharedDirectGroupMultiplier(text, rawClaimed);
  if (rawNumbersThenSharedDirectGroupMultiplier) return rawNumbersThenSharedDirectGroupMultiplier;
  const rawUnitDirectGroupWithTrailingSubtotal = calculateUnitDirectGroupWithTrailingSubtotal(text, rawClaimed, lotteryTargets(text).length);
  if (rawUnitDirectGroupWithTrailingSubtotal) return rawUnitDirectGroupWithTrailingSubtotal;
  const rawItemizedPositionFixedMoney = calculateItemizedPositionFixedMoney(text, rawClaimed);
  if (rawItemizedPositionFixedMoney) return rawItemizedPositionFixedMoney;
  const rawItemizedMultiGroupMoneyLines = calculateItemizedMultiGroupMoneyLines(text, rawClaimed);
  if (rawItemizedMultiGroupMoneyLines) return rawItemizedMultiGroupMoneyLines;
  const rawTrailingClaimAfterMultiplier = calculateTrailingClaimAfterExplicitMultiplier(text, rawClaimed);
  if (rawTrailingClaimAfterMultiplier) return rawTrailingClaimAfterMultiplier;
  const rawPostfixedLotteryNumberGrid = calculatePostfixedLotteryNumberGrid(text, rawClaimed);
  if (rawPostfixedLotteryNumberGrid) return rawPostfixedLotteryNumberGrid;
  const rawOrderedRotorDirectMoney = calculateOrderedRotorDirectMoney(text, rawClaimed);
  if (rawOrderedRotorDirectMoney) return rawOrderedRotorDirectMoney;
  const implicitRotorDirectBet = calculateImplicitRotorDirectBet(text, rawClaimed, lotteryTargets(text).length);
  if (implicitRotorDirectBet) return implicitRotorDirectBet;
  const rawDanWithPostfixedLotteryAmount = calculateDanWithPostfixedLotteryAmount(text, rawClaimed);
  if (rawDanWithPostfixedLotteryAmount) return rawDanWithPostfixedLotteryAmount;
  const rawItemizedDanFixedAmounts = calculateItemizedDanFixedAmounts(text, rawClaimed);
  if (rawItemizedDanFixedAmounts) return rawItemizedDanFixedAmounts;
  text = text.replace(/((?:福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])?\s*)([一二两三四五六七八九十]+|\d+)\s*(直|单)\s*([一二两三四五六七八九十]+|\d+)\s*(组|组选)\s*(\d{3})(?!\d)/gi,
    '$1$6$3$2$5$4');
  text = text.replace(/((?:福彩|福|褔|体彩|体|體|排列三|排三|3\s*[Dd])?\s*)(直|单)\s*([一二两三四五六七八九十]+|\d+)\s*(组|组选)\s*([一二两三四五六七八九十]+|\d+)\s*(\d{3})(?!\d)/gi,
    '$1$6$2$3$4$5');
  text = text.replace(/(?:两|二|2)\s*定(?:码)?/g, '两码定位');
  // Some copied lists put the stated note count after the unit price
  // (“直各0.5元267注”). Move that count before the price so it remains
  // metadata and the decimal is still read as the per-note stake.
  text = text.replace(/((?:各(?:打)?|每注)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块))\s*(\d+)\s*注/g, '$2注$1');
  text = normalizePositionSelectionLists(text);
  // 定位数字常用空格分隔；“个位0 8五倍100”末尾的整数是本段合计，不是第三个选码。
  text = text.replace(/((?:百|十|个)位?\s*\d+(?:\s*\d+)*)\s*([一二两三四五六七八九十]+|\d+)\s*倍\s*(\d+(?:\.\d+)?)\s*$/gm, '$1 $2倍 合计$3元');
  text = text.replace(/(直选|直|组选|组(?!三|六)|双?飞\s*\d{2})\s*[（(]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*[）)]/g, '$1 $2$3');
  text = text.replace(/(^|\n)(\s*(?:直选|直|组选|组)\s*各?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角))\s*(\d+(?:\.\d+)?)\s*(?=$|\n)/g, '$1$2 合计$3元');
  text = text.replace(/(百位?|十位?|个位?)\s*(\d+)\s*[（(]\s*(\d+(?:\.\d+)?)\s*[）)]/g, '$1$2各$3元')
    .replace(/[（(]\s*(\d+(?:\.\d+)?)\s*[）)]\s*(百位?|十位?|个位?)\s*(\d+)/g, '$2$3各$1元');
  text = text.replace(/(组三|组六)\s*[:：]?\s*(\d{4,10})\s*[（(]\s*(\d+(?:\.\d+)?)\s*[）)]/g, '$2$1$3倍')
    .replace(/(\d{4,10})\s*(组三|组六)\s*[（(]\s*(\d+(?:\.\d+)?)\s*[）)]/g, '$1$2$3倍');
  text = text.replace(/[－﹣]/g, '-');
  text = normalizeDotDelimitedMultiplier(text);
  text = text.replace(/((?:直选|组选|直|单|组)\s*[零〇一二两三四五六七八九十百\d]+\s*倍)\s*[.。]\s*((?:直选|组选|直|单|组)\s*[零〇一二两三四五六七八九十百\d]+\s*倍)/g, '$1 $2');
  text = text.replace(/(?<!\d)(\d{3})[.。]\s*(\d{1,2})\s*(单|直|组)(?=\s*(?:$|[\r\n]|\d+(?:\.\d+)?\s*(?:元|米|块|毛|角)))/g,
    (match, number, times, play) => `${number} ${play === '单' ? '直' : play}${times}倍`);
  text = text.replace(/(?<!胆)独(?!胆)\s*(?=\d)/g, '独胆');
  text = text.replace(/((?:双飞|飞)\s*\d{2}|(?<![0-9Xx])[0-9Xx]{3}(?![0-9Xx]))\s*[，,]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1 $2$3');
  text = text.replace(/各\s*(\d+(?:\.\d+)?)\s*[/／]\s*(\d+(?:\.\d+)?)(?=\s*(?:$|[\r\n]))/g, '各$1元 合计$2元')
    .replace(/((?:一直一组|一单一组|直组|单组)(?:\s*各?\s*(?:[一二两三四五六七八九十]+|\d+(?:\.\d+)?)\s*倍)?)\s*[/／]\s*(\d+(?:\.\d+)?)(?=\s*(?:$|[\r\n]))/g, '$1 合计$2元')
    .replace(/((?:福彩|福|体彩|体|排三|排列三|3D)?\s*(?:双飞|飞))\s*\r?\n(?=\s*\d{2}(?!\d))/gi, '$1 ')
    .replace(/单挑\s*[:：]?\s*(\d{3}(?:[.、\s\-]+\d{3})*)\s*\r?\n\s*(一直一组|一单一组|直组|单组)/g, '$1 $2');
  // “各10/各20”一类无单位两位金额，按每项元数处理；“各一”“各2倍”仍是倍率。
  text = text.replace(/各\s*(\d{2,})(?![\d.]|\s*(?:倍|毛|角|元|米|块|注))(?=\s*(?:$|[,，;；。\r\n]|合计|共计|总计|共))/g, '各$1元');
  // A trailing standalone amount after a comma is a subtotal/claim, not another
  // stake (e.g. “...一直一组，16”). Preserve it for mismatch checking only.
  text = text.replace(/(.*(?:一直一组|一单一组|直组|单组)[^,，\r\n]*)[,，]\s*(\d+(?:\.\d+)?)\s*$/gm, '$1 合计$2元');
  text = text.replace(/(.*(?:组三|组六)[^,，\r\n]*(?:[一二两三四五六七八九十百\d]+\s*(?:毛|角|元|米|块)))[,，]\s*(\d+(?:\.\d+)?)\s*$/gm, '$1 合计$2元');
  text = normalizeStatedArithmeticTotals(text);
  text = text.replace(/(直选|组选|组六|组三|直组|单组)\s+((?<!\d)\d{3,10}(?:[ \t.、,，/\-]+\d{3,10})*)[ \t]+([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$2 $1各$3$4');
  text = normalizeEachStakeWording(text);
  text = text.replace(/(?<![零〇一二两三四五六七八九十百])(组选|组(?!三|六)|直选|直|单)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(组选|组(?!三|六)|直选|直|单)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g,
    (match, first, a, second, b, unit) => (/组/.test(first) !== /组/.test(second)) ? `${first}${a}${unit} ${second}${b}${unit}` : match);
  text = text.replace(/[沾粘]边(?:赖)?/g, '粘边赖');
  text = text.replace(/(?:直选|直|单)\s*[，,、]\s*(?:组选|组(?!三|六))\s*(?:各)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '直组各$1$2');
  text = text.replace(/(?:组选|组(?!三|六))\s*[，,、]\s*(?:直选|直|单)\s*(?:各)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '直组各$1$2');
  text = text.replace(/(?:直选|直|单)\s*(?:和|与|、)\s*(?:组选|组)(?![三六])/g, '直组');
  text = text.replace(/(直选|组选|直组|单组|直|单|组)\s*(?:每个|个)\s*(?:打\s*)?(?=[零〇一二两三四五六七八九十百\d])/g, '$1各');
  text = text.replace(/(直选|直|单)\s*(组选|组)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*[+＋]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1$3$5 $2$4$5');
  const clean = text.replace(/&#x(?:20|9);|&#(?:32|9);|&nbsp;/gi, ' ').replace(/O/g, '0')
    .replace(/倍\s*(\d+(?:\.\d+)?)\s*(元|米|块)/g, '倍 合计$1$2 ')
    .replace(/组三\s*(?:两码|二码)\s*(\d{2})\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1二码组三各$2$3')
    .replace(/(组三|组六)[ \t]*(\d+(?:\.\d+)?)[ \t]*(组三|组六)[ \t]*(\d+(?:\.\d+)?)[ \t]*(毛|角|元|米|块)/g, '$1$2$5 $3$4$5')
    .replace(/(?<![0-9Xx])([0-9Xx×]{3})(?![0-9Xx])/g, code => code.replace(/×/g, 'X'))
    .replace(/(独胆|胆|扣)\s*[，,：:]\s*(?=\d)/g, '$1')
    .replace(/定位(?=\s*\d+\s*注\s*(?:直选|直))/g, '')
    .replace(/(?:注数|总注数)\s*[:：=＝]?\s*\d+/g, ' ')
    .replace(/(?<!\d)\d+\s*期/g, ' ')
    .replace(/组三\s*(?:两码|二码)\s*(\d{2})\s*([零〇一二两三四五六七八九十百]*[十百][零〇一二两三四五六七八九十百]*)(?!\s*(?:倍|毛|角|元|米|块))/g, '$1二码组三$2元')
    .replace(/(?<!跨)跨(?!度)/g, '跨度')
    .replace(/(\d+\s*注)\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1各$2$3')
    .replace(/([一二两三四五六七八九十]+|\d+(?:\.\d+)?)[ \t]*倍[ \t]*(单|直选|直)(?!组)/g, '直$1倍')
    .replace(/(?:一单|一直)\s*[（(]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*[）)]/g, '直各$1$2')
    .replace(/\\(?=\*)/g, '')
    .replace(/四码\s*[:：]?\s*(\d{4})(?!\d)/g, '$1组六一倍')
    .replace(/(组三|组六)\s*[沾粘]边(?:赖)?\s*(\d+)/g, '粘边赖$1胆$2')
    .replace(/[～~]/g, ' ')
    .replace(/(\d{3,10})\s*[.。]?\s*百十个\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '百$1 十$1 个$1各$2$3')
    .replace(/((?:百|十|个)位?\s*\d+)\s*\/\s*(0\.\d+)(?!\d)/g, '$1各$2元')
    .replace(/(?<=\d)[.…]{2,}(?=\d{1,2}\s*(?:毛|角|元|米|块))/g, ' ')
    .replace(/双飞\s*[，,]\s*(?=\d{2})/g, '双飞 ')
    .replace(/(?<!\d)(\d{3})(?!\d)\s*[，,]\s*([一二两三四五六七八九十]|\d+)\s*倍(?=\s*[，,])/g, '$1直$2倍')
    .replace(/🈴/g, '合计')
    .replace(/合值/g, '和值')
    .replace(/(?<!不)一定/g, '一码定位')
    .replace(/(?<!\d)(\d)\s*和\s*(\d)(?=\s*双?飞)/g, '$1$2')
    .replace(/(^|[\r\n,，;；。])(\s*(?:(?:福彩|[福褔]|体彩|[体體]|排列三|排三|3\s*[Dd])\s*)?)(\d{1,10})\s*(百位?|十位?|个位?)(?=$|[\s,，;；。])/gi, '$1$2$4$3')
    .replace(/(百位?|十位?|个位?)\s*定\s*(?=\d)/g, '$1')
    .replace(/(直选|组选|直|组(?!三|六))\s*([一二两三四五六七八九十])(?=\s*(?:$|[,，;；。\r\n]|合计|共计|总计|共))/g, '$1$2倍')
    .replace(/组\s*([36])(?=\s*(?:[，,、]|(?:打|各)\s*(?:[一二两三四五六七八九十]|\d+)\s*倍))/g, (_, digit) => digit === '3' ? '组三' : '组六')
    .replace(/(组三|组六)\s*[，,、]\s*(?=\d{1,2}(?!\d))/g, '$1 ')
    .replace(/(?<!和)值(?=\s*[零〇一二两三四五六七八九十百\d])/g, '直')
    .replace(/二定/g, '两码定位')
    .replace(/两定/g, '定位')
    .replace(/(?<![\d*])[\d*]{3}(?![\d*])/g, code => /\d/.test(code) ? code.replace(/\*/g, 'X') : code)
    .replace(/(双飞|独胆|个位|十位|百位)\s*[:：]\s*/g, '$1 ')
    .replace(/(\d)\s*[，,]\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1 $2$3')
    .replace(/(组选|直选|直组|单组|直|组)\s*[，,]\s*(?=(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块))/g, '$1 ')
    .replace(/(\d+\s*注)\s*(0\.\d+)(?!\d)\s*(?=合计|总计|共|$)/g, '$1各$2元');
  const claimed = extractClaimedAmount(clean);
  const reasons = [];
  const lotteryFactor = lotteryTargets(clean).length;
  const sumSpanAndLeopardBlocks = calculateSumSpanAndLeopardBlocks(clean, claimed);
  if (sumSpanAndLeopardBlocks) return sumSpanAndLeopardBlocks;
  const sharedMultiGroupMultiplierByLotteryLines = calculateSharedMultiGroupMultiplierByLotteryLines(clean, claimed);
  if (sharedMultiGroupMultiplierByLotteryLines) return sharedMultiGroupMultiplierByLotteryLines;
  const sharedDirectGroupRatesByLotteryLines = calculateSharedDirectGroupRatesByLotteryLines(clean, claimed);
  if (sharedDirectGroupRatesByLotteryLines) return sharedDirectGroupRatesByLotteryLines;
  const trailingClaimAfterMultiplier = calculateTrailingClaimAfterExplicitMultiplier(clean, claimed);
  if (trailingClaimAfterMultiplier) return trailingClaimAfterMultiplier;
  const allDragGroup3 = calculateAllDragGroup3(clean, claimed, lotteryFactor);
  if (allDragGroup3) return allDragGroup3;
  const trailingLotteryMultiline = calculateTrailingLotteryMultiline(clean, claimed);
  if (trailingLotteryMultiline) return trailingLotteryMultiline;
  const itemizedDanFixedAmounts = calculateItemizedDanFixedAmounts(clean, claimed);
  if (itemizedDanFixedAmounts) return itemizedDanFixedAmounts;
  const sharedWildcardMoney = calculateSharedWildcardMoney(clean, claimed, lotteryFactor);
  if (sharedWildcardMoney) return sharedWildcardMoney;
  const splitBasicPlayLists = calculateSplitBasicPlayLists(clean, claimed, lotteryFactor);
  if (splitBasicPlayLists) return splitBasicPlayLists;
  const trailingMetadataListBet = calculateTrailingMetadataListBet(clean, claimed, lotteryFactor);
  if (trailingMetadataListBet) return trailingMetadataListBet;
  const slashDelimitedMultiGroupLines = calculateSlashDelimitedMultiGroupLines(clean, claimed, lotteryFactor);
  if (slashDelimitedMultiGroupLines) return slashDelimitedMultiGroupLines;
  const structuredGroupAndTwoCodeBlocks = calculateStructuredGroupAndTwoCodeBlocks(clean, claimed, lotteryFactor);
  if (structuredGroupAndTwoCodeBlocks) return structuredGroupAndTwoCodeBlocks;
  const boughtPlayMultipliers = calculateBoughtPlayMultipliers(clean, claimed, lotteryFactor);
  if (boughtPlayMultipliers) return boughtPlayMultipliers;
  const parentheticalSingleCount = clean.match(/[（(]\s*(\d+)\s*注\s*(?:直选|直|组选|组(?!三|六))/);
  if (parentheticalSingleCount) {
    const actual = extractThreeDigitNumbers(clean).length;
    if (actual && actual !== Number(parentheticalSingleCount[1])) return {
      amount: '', claimed, confident: false,
      reasons: [`括号标注${parentheticalSingleCount[1]}注，实际列出${actual}个三位号码；标注注数不是下注号码。`],
      needs: ['请核对号码列表或修正括号中的注数；不能按标注注数反推金额。']
    };
  }
  const houseMarkedNoteCount = calculateHouseMarkedNoteCount(clean, claimed);
  if (houseMarkedNoteCount) return houseMarkedNoteCount;
  const leadingSinglePriceWithSubtotal = calculateLeadingSinglePriceWithSubtotal(clean, lotteryFactor);
  if (leadingSinglePriceWithSubtotal) return leadingSinglePriceWithSubtotal;
  const implicitSingleDigitDan = calculateImplicitSingleDigitDan(clean, claimed, lotteryFactor);
  if (implicitSingleDigitDan) return implicitSingleDigitDan;
  const hangingDanBet = calculateHangingDanBet(clean, claimed, lotteryFactor);
  if (hangingDanBet) return hangingDanBet;
  const twoCodeMultiPlayBet = calculateTwoCodeMultiPlayBet(clean, claimed, lotteryFactor);
  if (twoCodeMultiPlayBet) return twoCodeMultiPlayBet;
  const twoCodeGroupBet = calculateTwoCodeGroupBet(clean, claimed, lotteryFactor);
  if (twoCodeGroupBet) return twoCodeGroupBet;
  const tieredFlyingBet = calculateTieredFlyingBet(clean, claimed, lotteryFactor);
  if (tieredFlyingBet) return tieredFlyingBet;
  if (allowCompound && !/[\r\n]/.test(clean) && /[；;]/.test(clean)) {
    const sharedSelectionMoney = calculateBareMultiGroupMoneyBet(clean, claimed, lotteryFactor);
    if (sharedSelectionMoney) return sharedSelectionMoney;
    const inlineCompound = calculateDelimitedCompound(clean, claimed);
    if (inlineCompound) return inlineCompound;
    const inlineSegments = clean.split(/[；;]/).map(segment => segment.trim()).filter(segment => segment
      && !/^(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?$/.test(segment));
    if (inlineSegments.length > 1 && inlineSegments.every(segment => /\d/.test(segment)
      && /(直|单|组|飞|定位|独胆|胆|对子|跨度|胆拖|复式|复试|转圈|粘边|沾边|豹子|和值)/.test(segment))) {
      return { amount: '', claimed, confident: false,
        reasons: ['同一行包含多个完整投注段，其中至少一段无法可靠计算；不能只记录已识别部分。'],
        needs: inlineSegments.map((segment, index) => `第${index + 1}段“${segment}”：请核对号码、玩法和金额或倍数。`) };
    }
  }
  const parentheticalSubtotal = calculateTrailingParentheticalSubtotal(clean, claimed);
  if (parentheticalSubtotal) return parentheticalSubtotal;
  const listedPerNoteMoneyBet = calculateListedPerNoteMoneyBet(clean, claimed, lotteryFactor);
  if (listedPerNoteMoneyBet) return listedPerNoteMoneyBet;
  const perLineMultiplierSingles = calculatePerLineMultiplierSingles(clean, claimed, lotteryFactor);
  if (perLineMultiplierSingles) return perLineMultiplierSingles;
  if (allowCompound) {
    const sharedTrailingMultilineStake = calculateSharedTrailingMultilineStake(clean, claimed);
    if (sharedTrailingMultilineStake) return sharedTrailingMultilineStake;
    const completeIndependentLines = calculateCompleteIndependentLines(clean, claimed);
    if (completeIndependentLines) return completeIndependentLines;
  }
  const itemizedPositionMoney = calculateItemizedPositionMoney(clean, claimed, lotteryFactor);
  if (itemizedPositionMoney) return itemizedPositionMoney;
  const directGroupWithItemizedPositions = calculateDirectGroupWithItemizedPositions(clean, claimed, lotteryFactor);
  if (directGroupWithItemizedPositions) return directGroupWithItemizedPositions;
  const mixedPositionAndDirectBet = calculateMixedPositionAndDirectBet(clean, claimed, lotteryFactor);
  if (mixedPositionAndDirectBet) return mixedPositionAndDirectBet;
  const groupAndDirectMultiBet = calculateGroupAndDirectMultiBet(clean, claimed, lotteryFactor);
  if (groupAndDirectMultiBet) return groupAndDirectMultiBet;
  // Let complete line-by-line calculations resolve known unitless multi-pick
  // amounts before the generic ambiguity guard. Mixed bet types are evaluated
  // per line, so a following single-play line cannot make a 4+ digit group
  // selection look like an ambiguous multiplier.
  const multiGroupLines = clean.split(/\r?\n/).filter(line => /\d{3,10}/.test(line) && /(?:组六|组三)/.test(line));
  const hasBareMultiGroupLine = multiGroupLines.length > 0 && multiGroupLines.every(line =>
    calculateBareMultiGroupMoneyBet(line, '', 1)?.confident);
  if (allowCompound && /[\r\n]/.test(clean) && hasBareMultiGroupLine) {
    const earlyMultilineCompound = calculateMultilineCompound(clean, claimed);
    if (earlyMultilineCompound) return earlyMultilineCompound;
  }
  if (/转子/.test(clean)) {
    const earlyRotorBet = calculateFixedAmountPlay(clean, claimed, lotteryFactor);
    if (earlyRotorBet) return earlyRotorBet;
  }
  const multiPairPositionBet = calculateMultiPairPositionBet(clean, claimed, lotteryFactor);
  if (multiPairPositionBet) return multiPairPositionBet;
  const bareMultiGroupMoneyBet = calculateBareMultiGroupMoneyBet(clean, claimed, lotteryFactor);
  if (bareMultiGroupMoneyBet) return bareMultiGroupMoneyBet;
  // 两位双飞后直接写整数，按用户约定是该双飞的固定金额；“倍”才是倍率。
  const bareFixedDoubleFlyBet = /(?<!\d)\d{2}(?!\d)\s*双?飞\s*(?:各(?:打)?|打)?\s*\d+(?:\.\d+)?(?![\d.]|\s*(?:倍|毛|角|元|米|块))/.test(clean)
    ? calculateFlyingBet(clean, claimed, lotteryFactor)
    : null;
  if (bareFixedDoubleFlyBet) return bareFixedDoubleFlyBet;
  const originalAmbiguity = ambiguousOriginalStake(text);
  if (originalAmbiguity) return { amount: '', claimed, confident: false,
    reasons: ['原文有未确认的额度或玩法，不能只计算部分项目后自动录入。'], needs: originalAmbiguity.split('\n') };
  const itemizedWildcardMoney = calculateItemizedWildcardMoney(clean, claimed);
  if (itemizedWildcardMoney) return itemizedWildcardMoney;
  const sharedDanTuoStakes = calculateSharedDanTuoStakes(clean, claimed, lotteryFactor);
  if (sharedDanTuoStakes) return sharedDanTuoStakes;
  const missingSpecialUnit = clean.match(/(?:组三|组六|组[36])[ \t]*(?:各(?:打)?|打)?[ \t]*\d{1,2}(?![\d.])(?=[ \t]*(?:$|[,，;；。\r\n]|组三|组六|直组|单组|合计|共计|总计|共))/)
    || clean.match(/\d{4,10}[ \t]*(?:组三|组六)[ \t]*(?:各(?:打)?|打)?[ \t]*\d+(?![\d.])(?=[ \t]*(?:$|[,，;；。\r\n]|组三|组六|直组|单组|合计|共计|总计|共))/);
  const missingSpecialLine = missingSpecialUnit
    ? clean.slice(clean.lastIndexOf('\n', missingSpecialUnit.index) + 1, clean.indexOf('\n', missingSpecialUnit.index) < 0 ? clean.length : clean.indexOf('\n', missingSpecialUnit.index))
    : '';
  const missingSpecialDanTuoLine = /(?:胆\s*)?\d+\s*拖\s*\d+/.test(missingSpecialLine);
  const missingSpecialIsDanTuoFixedAmount = missingSpecialUnit
    && missingSpecialDanTuoLine
    && (Number(missingSpecialUnit[0].match(/\d+(?:\.\d+)?\s*$/)?.[0]) >= 10
      || (/组三/.test(missingSpecialLine) && /组六/.test(missingSpecialLine)));
  const missingSpecialIsTwoCodeMoney = missingSpecialUnit && calculateTwoCodeGroupBet(missingSpecialLine, '', 1)?.confident;
  const missingSpecialIsMultiGroupMoney = missingSpecialUnit && calculateBareMultiGroupMoneyBet(missingSpecialLine, '', 1)?.confident;
  if (missingSpecialUnit && !missingSpecialIsDanTuoFixedAmount && !missingSpecialIsTwoCodeMoney && !missingSpecialIsMultiGroupMoney) {
    return { amount: '', claimed, confident: false,
      reasons: [`“${missingSpecialUnit[0]}”的投注额度未写单位，无法确定是金额还是倍数。`],
      needs: [`请在“${missingSpecialUnit[0]}”的额度后补“元/米/毛/角”或“倍”，不能仅凭原文合计推定。`] };
  }
  const oversizedSingleNumber = singleNumberValidationSource.split(/\r?\n/)
    .map(line => normalizedSingleBetNumberSource(line).match(/(?<!\d)\d{4,}(?!\d)/)?.[0])
    .find(Boolean);
  if (oversizedSingleNumber
    && (/直组|单组|一直一组|一单一组/.test(clean)
      || (/(?:直|单)/.test(clean) && /组(?!三|六)/.test(clean)))
    && !/(组三|组六|复式|复试|转圈|转子|百|十位|个位|定位|拖|飞|独胆|粘边赖)/.test(clean)) {
    return { amount: '', claimed, confident: false,
      reasons: [`直组单式中出现超过三位的数字“${oversizedSingleNumber}”，不能自动拆成三位号码。`],
      needs: [`请确认“${oversizedSingleNumber}”是完整复式号码，还是漏写分隔符的多个三位号码；复式请补明玩法，多个号码请加空格或标点。`] };
  }

  // Shared money before a simple direct/group pair applies to both plays.
  const leadingSharedMoney = clean.match(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*一(?:单|直)一组/);
  if (leadingSharedMoney && !/(飞|定位|独胆|组三|组六|拖|跨度)/.test(clean)) {
    const count = extractThreeDigitNumbers(clean).length;
    if (count) {
      const rate = chineseAmount(leadingSharedMoney[1]) * (['毛', '角'].includes(leadingSharedMoney[2]) ? 0.1 : 1);
      return { amount: Number((count * rate * 2 * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`${count}注 ×（直${rate}元 + 组${rate}元）`] };
    }
  }

  const wildcardCodes = (clean.match(/(?<![0-9Xx])[0-9Xx]{3}(?![0-9Xx])/g) || []).filter(code => /\d/.test(code) && /[Xx]/.test(code));
  const wildcardMoney = clean.match(/各\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (wildcardCodes.length && /定位/.test(clean) && wildcardMoney && !/(飞|组|单|直|胆拖|跨度)/.test(clean)) {
    const rate = chineseAmount(wildcardMoney[1]) * (['毛', '角'].includes(wildcardMoney[2]) ? 0.1 : 1);
    return { amount: Number((wildcardCodes.length * rate * lotteryFactor).toFixed(2)), claimed, confident: true,
      reasons: [`定位${wildcardCodes.length}项（${wildcardCodes.map(code => code.toUpperCase()).join('、')}） × 每项${rate}元`] };
  }

  const purchaseOrTwoCodeFixedMoney = calculatePurchaseOrTwoCodeFixedMoney(clean, claimed, lotteryFactor);
  if (purchaseOrTwoCodeFixedMoney) return purchaseOrTwoCodeFixedMoney;
  const explicitGroup3And6Money = calculateExplicitGroup3And6Money(clean, claimed, lotteryFactor);
  if (explicitGroup3And6Money) return explicitGroup3And6Money;

  if (extractThreeDigitNumbers(clean).length === 1 && /组三/.test(clean) && /组六/.test(clean)
    && !/(直|单|飞|定位|独胆|拖|跨度)/.test(clean)) {
    const stakes = ['组三', '组六'].map(label => clean.match(new RegExp(`${label}\\s*(\\d+(?:\\.\\d+)?)(?![\\d.]|\\s*倍)\\s*(毛|角|元|米|块)?`)));
    if (stakes.every(Boolean)) {
      const subtotal = stakes.reduce((total, match) => total + Number(match[1]) * (['毛', '角'].includes(match[2]) ? 0.1 : 1), 0);
      return { amount: Number((subtotal * lotteryFactor).toFixed(2)), claimed, confident: true,
        reasons: [`单个号码组三${stakes[0][1]}、组六${stakes[1][1]}按分别标注金额计算`] };
    }
  }

  const positionBlocksCompound = calculatePositionBlocksCompound(clean, claimed);
  if (positionBlocksCompound) return positionBlocksCompound;

  // 胆拖短写（如“0拖125体组六10元”）容易被普通三位号码兜底规则
  // 误当成单式号码。仅在该段没有其它并列玩法时提前交给胆拖专用解析器。
  if (/拖/.test(clean) && /组三|组六/.test(clean)
    && !/(直|单|飞|定位|独胆|双飞|和值|跨度|复式|复试|转圈|粘边)/.test(clean)) {
    const standaloneDanTuo = calculateDanTuoBet(clean, claimed, lotteryFactor);
    if (standaloneDanTuo) return standaloneDanTuo;
  }

  if (allowCompound) {
    const postfixedLotteryCompound = calculatePostfixedLotteryCompound(clean, claimed);
    if (postfixedLotteryCompound) return postfixedLotteryCompound;
    const delimitedCompound = calculateDelimitedCompound(clean, claimed);
    if (delimitedCompound) return delimitedCompound;
    const inlineLotteryCompound = calculateInlineLotteryCompound(clean, claimed);
    if (inlineLotteryCompound) return inlineLotteryCompound;
    const multilineCompound = calculateMultilineCompound(clean, claimed);
    if (multilineCompound) return multilineCompound;
  }
  const multiGroupSingleCompound = calculateMultiGroupSingleCompound(clean, claimed, lotteryFactor);
  if (multiGroupSingleCompound) return multiGroupSingleCompound;
  const multiAndSharedSingle = clean.match(/\d{4,10}\s*(?:组三\s*组六|组六\s*组三)\s*各\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块)/);
  if (multiAndSharedSingle) {
    const remainder = clean.replace(multiAndSharedSingle[0], ' ');
    if (extractThreeDigitNumbers(remainder).length && /(?:单组|直组)\s*各\s*(?:[一二两三四五六七八九十]|\d+)\s*倍/.test(remainder)
      && !/(飞|定位|独胆|对子|拖|跨度)/.test(remainder)) {
      const multi = calculateMultiGroupBet(multiAndSharedSingle[0], '', lotteryFactor);
      const direct = playStake(remainder, 'direct');
      const group = playStake(remainder, 'group');
      if (multi) return { amount: Number((multi.amount + extractThreeDigitNumbers(remainder).length * (direct + group) * lotteryFactor).toFixed(2)),
        claimed, confident: true, reasons: [...multi.reasons, `${extractThreeDigitNumbers(remainder).length}注 ×（直${direct}元 + 组${group}元）`] };
    }
  }
  const recognizedCompound = calculateRecognizedCompoundBet(clean, claimed, lotteryFactor);
  if (recognizedCompound) return recognizedCompound;
  const mixedDirectGroupFlyDan = calculateMixedDirectGroupFlyDan(clean, claimed, lotteryFactor);
  if (mixedDirectGroupFlyDan) return mixedDirectGroupFlyDan;
  // “全包组三 / 组三全包 / 打包组三”写了金额时，金额就是整项投注额，
  // 必须在通用组三、定位等规则之前优先返回，避免被不完整玩法识别拦截。
  const isFullPackGroup3 = /(?:全包\s*组三|组三\s*全包|打包\s*组三)/.test(clean);
  const fullPackBases = isFullPackGroup3 ? lotteryTargets(clean).map(lottery => ({
    lottery, base: isWelfareGroup3FullPack(clean, lottery) ? plays.group3Multi.base : plays.group3Pack.base
  })) : [];
  const fullPackGroup3Times = isFullPackGroup3 ? multiplierStake(clean, 1) : null;
  if (fullPackGroup3Times != null) return { amount: Number(fullPackBases.reduce((total, part) => total + part.base * fullPackGroup3Times, 0).toFixed(2)),
    claimed, confident: true, reasons: fullPackBases.map(part => `${part.lottery}组三全包每倍${part.base}元 × ${fullPackGroup3Times}倍 = ${part.base * fullPackGroup3Times}元`) };
  const fullPackGroup3Amount = isFullPackGroup3
    ? (claimed !== '' ? claimed : explicitMoney(clean))
    : null;
  if (fullPackGroup3Amount != null) {
    return { amount: fullPackGroup3Amount, claimed: fullPackGroup3Amount, confident: true,
      reasons: ['已识别全包组三，原文已写明确金额，直接按原文金额计算。'] };
  }
  // “413.314直四块组六块”是常见的简写：直4元、组6元。
  // 这里的“组六块”表示组六按6元，而非仅写了玩法名称。
  const compactDirectGroup = clean.match(/直\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*组六\s*(毛|角|元|米|块)/);
  if (compactDirectGroup) {
    const numbers = extractThreeDigitNumbers(clean);
    if (numbers.length) {
      const directStake = chineseAmount(compactDirectGroup[1]) * (['毛', '角'].includes(compactDirectGroup[2]) ? 0.1 : 1);
      const groupStake = 6 * (['毛', '角'].includes(compactDirectGroup[3]) ? 0.1 : 1);
      const amount = numbers.length * (directStake + groupStake) * lotteryFactor;
      return { amount: Number(amount.toFixed(2)), claimed, confident: true,
        reasons: [`${numbers.length}个号码 ×（直${directStake}元 + 组六${groupStake}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
    }
  }
  // 定位含有三位数字集合时，必须先按百/十/个位做笛卡尔组合；
  // 不能先被“直各X元”的通用单式规则截获。
  const positionWithInheritedUnpositioned = calculatePositionWithInheritedUnpositioned(clean, claimed, lotteryFactor);
  if (positionWithInheritedUnpositioned) return positionWithInheritedUnpositioned;
  const unpositionedBet = calculateUnpositionedBet(clean, claimed, lotteryFactor);
  if (unpositionedBet) return unpositionedBet;
  const plainDigitPositionBet = calculatePlainDigitPositionBet(clean, claimed, lotteryFactor);
  if (plainDigitPositionBet) return plainDigitPositionBet;
  const leadingDigitSharedPositions = calculateLeadingDigitSharedPositions(clean, claimed, lotteryFactor);
  if (leadingDigitSharedPositions) return leadingDigitSharedPositions;
  const positionBet = calculatePositionBet(clean, claimed, lotteryFactor);
  if (positionBet) return positionBet;
  const dashedIndividualMoneyBet = calculateDashedIndividualMoneyBet(clean, claimed, lotteryFactor);
  if (dashedIndividualMoneyBet) return dashedIndividualMoneyBet;
  const chineseExplicitDirectGroupMoney = calculateChineseExplicitDirectGroupMoney(clean, claimed, lotteryFactor);
  if (chineseExplicitDirectGroupMoney) return chineseExplicitDirectGroupMoney;
  if (/\d+\s*注\s*一(?:单|直)\s*\d+(?:\.\d+)?\s*(?:元|米|块)/.test(clean)
    && !/(组|飞|定位|独胆|跨度|拖)/.test(clean)) {
    const count = extractThreeDigitNumbers(clean).length;
    if (count) return { amount: count * 2 * lotteryFactor, claimed, confident: true,
      reasons: [`实际${count}注 × 直选1倍2元`] };
  }
  const trailingDirectGroupMoney = calculateTrailingDirectGroupMoney(clean, claimed, lotteryFactor);
  if (trailingDirectGroupMoney) return trailingDirectGroupMoney;
  const explicitDirectGroupMoneyBet = calculateExplicitDirectGroupMoneyBet(clean, claimed, lotteryFactor);
  if (explicitDirectGroupMoneyBet) return explicitDirectGroupMoneyBet;
  const itemizedSingleMoney = calculateItemizedSingleMoney(clean, claimed, lotteryFactor);
  if (itemizedSingleMoney) return itemizedSingleMoney;
  const aggregateEachGroupBet = calculateAggregateEachGroupBet(clean, claimed, lotteryFactor);
  if (aggregateEachGroupBet) return aggregateEachGroupBet;
  const normalizedBasicSingleBet = calculateNormalizedBasicSingleBet(clean, claimed, lotteryFactor);
  if (normalizedBasicSingleBet) return normalizedBasicSingleBet;
  const leadingPlayTailRateBet = calculateLeadingPlayTailRateBet(clean, claimed, lotteryFactor);
  if (leadingPlayTailRateBet) return leadingPlayTailRateBet;
  const explicitEachMoneyBet = calculateExplicitEachMoneyBet(clean, claimed, lotteryFactor);
  if (explicitEachMoneyBet) return explicitEachMoneyBet;
  const directGroupWithSingleDigit = calculateDirectGroupWithSingleDigit(clean, claimed, lotteryFactor);
  if (directGroupWithSingleDigit) return directGroupWithSingleDigit;
  const wildcardFixedAmount = calculateWildcardFixedAmount(clean, claimed, lotteryFactor);
  if (wildcardFixedAmount) return wildcardFixedAmount;
  const wildcardPositionCombination = calculateWildcardPositionCombination(clean, claimed, lotteryFactor);
  if (wildcardPositionCombination) return wildcardPositionCombination;
  const fixedAmountPlay = calculateFixedAmountPlay(clean, claimed, lotteryFactor);
  if (fixedAmountPlay) return fixedAmountPlay;
  const stickyBet = calculateStickyBet(clean, claimed, lotteryFactor);
  if (stickyBet) return stickyBet;
  const flyingBet = calculateFlyingBet(clean, claimed, lotteryFactor);
  if (flyingBet) return flyingBet;
  const singleDigitBet = calculateSingleDigitBet(clean, claimed, lotteryFactor);
  if (singleDigitBet) return singleDigitBet;
  const implicitTwoDigitFlyBet = calculateImplicitTwoDigitFlyBet(clean, claimed, lotteryFactor);
  if (implicitTwoDigitFlyBet) return implicitTwoDigitFlyBet;
  const pairOrSpanBet = calculatePairOrSpanBet(clean, claimed, lotteryFactor);
  if (pairOrSpanBet) return pairOrSpanBet;
  const sumOrLeopardBet = calculateSumOrLeopardBet(clean, claimed, lotteryFactor);
  if (sumOrLeopardBet) return sumOrLeopardBet;
  const allDanTuoBet = calculateAllDanTuoBet(clean, claimed, lotteryFactor);
  if (allDanTuoBet) return allDanTuoBet;
  const danTuoBet = calculateDanTuoBet(clean, claimed, lotteryFactor);
  if (danTuoBet) return danTuoBet;
  const listedSingleGroupBet = calculateListedSingleGroupBet(clean, claimed, lotteryFactor);
  if (listedSingleGroupBet) return listedSingleGroupBet;
  const multiGroupBet = calculateMultiGroupBet(clean, claimed, lotteryFactor);
  if (multiGroupBet) return multiGroupBet;

  const orderedBasicPlaySegments = calculateOrderedBasicPlaySegments(clean, claimed, lotteryFactor);
  if (orderedBasicPlaySegments) return orderedBasicPlaySegments;

  const noteCount = clean.match(/(\d+)\s*注/);
  const perRate = rateFromText(clean);
  if (noteCount && perRate != null) {
    const amount = Number(noteCount[1]) * perRate * lotteryFactor;
    reasons.push(`${noteCount[1]}注 × 每注${perRate}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`);
    return { amount: Number(amount.toFixed(2)), claimed, confident: true, reasons };
  }

  const numbers = extractThreeDigitNumbers(clean);
  const count = numbers.length;
  if (count) {
  const both = hasExplicitDirectAndGroup(clean);
    const direct = both || /直选|直|一直|一单|单挑|\d单/.test(clean);
    const group = both || /组选|组|组六|组三/.test(clean);
    if (direct && group) {
      const directStake = playStake(clean, 'direct');
      const groupStake = playStake(clean, 'group');
      const amount = count * (directStake + groupStake) * lotteryFactor;
      reasons.push(`${count}个号码 ×（直${directStake}元 + 组${groupStake}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`);
      return { amount: Number(amount.toFixed(2)), claimed, confident: true, reasons };
    }
    if (direct || group) {
      const per = playStake(clean, direct ? 'direct' : 'group');
      const amount = count * per * lotteryFactor;
      reasons.push(`${count}个号码 × 每个${per}元${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`);
      return { amount: Number(amount.toFixed(2)), claimed, confident: !/(胆码|拖|防|定位)/.test(clean), reasons };
    }
  }

  if (claimed !== '') {
    reasons.push('已识别原文金额，但无法从原文可靠拆出全部投注项目。');
    return { amount: '', claimed, confident: false, reasons,
      needs: requiredBetDetails(originalText) };
  }
  reasons.push('未识别到可可靠计算的玩法和金额。');
  return { amount: '', claimed: '', confident: false, reasons,
    needs: requiredBetDetails(originalText) };
}

function requiredBetDetails(text, { includeFallback = true } = {}) {
  const lines = String(text).split(/\r?\n/).map((line, index) => ({
    text: line.trim(),
    label: `第${index + 1}行「${line.trim()}」`
  })).filter(line => line.text);
  const playPattern = /直选|组选|组六|组三|直组|直|组|单|飞|定位|百位|十位|个位|独胆|胆码|胆|毒|扣|对子|跨度|跨|胆拖|复式|复试|转圈|粘边赖|豹子|和值/;
  const numberRows = [];
  const playRows = [];
  const rateRows = [];
  const issues = [];
  for (const line of lines) {
    const body = normalizeWelfare3DMarker(line.text).replace(/^(?:福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])\s*[:：]?\s*/, '')
      .replace(/(?:合计|总计|共计|一共|共|总)\s*[:：]?\s*\d.*$/, '').trim();
    if (!body) continue;
    if (/(?<!\d)\d{3}(?!\d)|[0-9Xx*]{3}(?=\s*[-—－:：=])|(?:百|十|个)位?\s*[:：]?\s*\d|(?:胆|毒|扣|飞|和值|跨度|对子)\s*\d/.test(body)) {
      numberRows.push(line);
    }
    if (playPattern.test(body)) playRows.push(line);
    if (/(?:\d+(?:\.\d+)?|[零〇一二两三四五六七八九十百]+)\s*(?:倍|毛|角|元|米|块)|(?:直|组|单|飞|各|打)\s*\d+(?:\.\d+)?\s*$/.test(body)) {
      rateRows.push(line);
    }
    const bareRate = body.match(/(?:各打|各|打)[ \t]*\d+\s*$/);
    if (bareRate) {
      issues.push(`${line.label}：「${bareRate[0].trim()}」未写单位或“倍”，这一写法无法确定是金额还是倍数。`);
    }
    const incompletePosition = body.match(/^([\d*Xx]{3})\s*[-—－:：=＝]\s*$/);
    if (incompletePosition && /[*Xx]/.test(incompletePosition[1])) {
      issues.push(`${line.label}：定位号码 ${incompletePosition[1]} 后面缺金额或倍数，请补在分隔符后。`);
    }
    const sum = body.match(/^和值\s*[:：]?\s*(\d{1,2})(?!\d)(?=\s|$)/);
    if (sum && Number(sum[1]) > 27) issues.push(`${line.label}：和值 ${sum[1]} 超出 0–27，请核对这个和值。`);
  }
  if (issues.length) return issues;
  if (numberRows.length && !playRows.length && !rateRows.length) {
    return [`${numberRows[0].label}：识别到号码，但整段找不到可对应的玩法和投注金额。请在这组号码后写明玩法及金额，例如「直各2元」。`];
  }
  if (numberRows.length && !playRows.length) {
    return [`${numberRows[0].label}：找到了号码和金额，但无法确定这组号码按什么玩法计，请补上对应的玩法。`];
  }
  if (numberRows.length && playRows.length && !rateRows.length) {
    return [`${playRows[0].label}：找到了玩法和号码，但找不到对应的投注金额或倍数。原报合计仅用于核对，请在该玩法后补每注金额或倍数。`];
  }
  if (!numberRows.length && playRows.length && !/和值|跨度|对子|豹子|全包|大小|单双|拖|组三|组六|飞|定位/.test(text)) {
    return [`${playRows[0].label}：识别到玩法，但找不到能与它配对的三位号码。请核对这项对应的号码。`];
  }
  if (!includeFallback || !lines.length) return [];
  const relevant = [...new Set([...numberRows, ...playRows, ...rateRows])];
  const references = (relevant.length ? relevant : lines).slice(0, 4).map(line => line.label);
  return [`无法确定这些内容如何配成一项投注：${references.join('、')}。请明确哪组号码对应哪个玩法和额度。`];
}

function numericValue(value) {
  const map = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  return map[value] || Number(value) || 1;
}

function playStake(text, kind) {
  text = normalizeEachStakeWording(text);
  const explicitGroupSelection = kind === 'group' ? parseExplicitGroupSelectionMoney(text) : null;
  if (explicitGroupSelection) return explicitGroupSelection.stake;
  // “排列三/排三”是彩票名称，其中的“三”不能被当成“直选三倍”。
  text = text.replace(/排列三|排三/g, '体彩');
  const keyword = kind === 'direct' ? '(?:直选|直|单)' : '(?:组选|组六|组三|组)';
  const decimal = '((?:0|[1-9]\\d?)\\.\\d{1,2})';
  const eachUnitTimes = [...text.matchAll(/(?:各|每)\s*(?:打\s*)?([一二两三四五六七八九十]|\d+)\s*(单|直|组)/g)]
    .find(match => kind === 'direct' ? match[2] !== '组' : match[2] === '组');
  if (eachUnitTimes) return numericValue(eachUnitTimes[1]) * 2;
  const pairedAfter = text.match(new RegExp(`(?:直选|直|单)\\s*${decimal}\\s*(?:组选|组)\\s*${decimal}`));
  if (pairedAfter) return Number(pairedAfter[kind === 'direct' ? 1 : 2]);
  const pairedBefore = text.match(new RegExp(`${decimal}\\s*(?:直选|直|单)\\s*${decimal}\\s*(?:组选|组)`));
  if (pairedBefore) return Number(pairedBefore[kind === 'direct' ? 1 : 2]);
  const leadingTimes = text.match(new RegExp(`([一二两三四五六七八九十]|\\d+(?:\\.\\d+)?)\\s*倍\\s*${keyword}`));
  if (leadingTimes) return numericValue(leadingTimes[1]) * 2;
  const moneyAfter = text.match(new RegExp(`${keyword}\\s*([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)`));
  if (moneyAfter) return chineseAmount(moneyAfter[1]) * (['毛', '角'].includes(moneyAfter[2]) ? 0.1 : 1);
  const moneyBefore = text.match(new RegExp(`([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)\\s*${keyword}`));
  if (moneyBefore) return chineseAmount(moneyBefore[1]) * (['毛', '角'].includes(moneyBefore[2]) ? 0.1 : 1);
  const timesAfter = text.match(new RegExp(`${keyword}\\s*([一二两三四五六七八九十]|\\d+(?:\\.\\d+)?)\\s*倍`));
  if (timesAfter) return numericValue(timesAfter[1]) * 2;
  // 只接受常规金额小数（如0.5直）；三位号码的分隔写法“752.275直”不能当金额。
  const decimalBefore = text.match(new RegExp(`(?<![\\d.])((?:0|[1-9]\\d?)\\.\\d{1,2})\\s*${keyword}`));
  if (decimalBefore) return Number(decimalBefore[1]);
  const decimalAfter = text.match(new RegExp(`${keyword}\\s*((?:0|[1-9]\\d?)\\.\\d{1,2})(?![\\d.])`));
  if (decimalAfter) return Number(decimalAfter[1]);
  if (kind === 'direct') {
    const beforeGroup = text.match(/直\s*(\d+(?:\.\d+)?)\s*(?=组)/);
    if (beforeGroup) return Number(beforeGroup[1]);
  }
  const timesBefore = text.match(new RegExp(`([一二两三四五六七八九十]|(?<!\\d)\\d{1,2})\\s*${keyword}`));
  if (timesBefore) return numericValue(timesBefore[1]) * 2;
  const eachRate = rateFromText(text);
  if (eachRate != null) return eachRate;
  const generalTimes = text.match(/([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
  return generalTimes ? numericValue(generalTimes[1]) * 2 : 2;
}

function specialStake(text, base, entry, itemCount = 1) {
  const eachMoney = text.match(/各(?:打)?\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/);
  if (eachMoney) return Number(eachMoney[1]) * (['毛', '角'].includes(eachMoney[2]) ? 0.1 : 1);
  const times = text.match(/([一二两三四五六七八九十]|\d+(?:\.\d+)?)\s*倍/);
  if (times) return base * numericValue(times[1]);
  if (itemCount === 1 && Number(entry.amount) > 0) return Number(entry.amount);
  return base;
}

function positionStake(text, bet, base, entry) {
  const nearby = text.slice(bet.end, bet.end + 32);
  const prefix = '[\\s，,、:：()（）]*(?:都)?(?:各)?(?:打)?\\s*';
  const money = nearby.match(new RegExp(`^${prefix}(\\d+(?:\\.\\d+)?)\\s*(毛|角|元|米|块)`));
  if (money) return Number(money[1]) * (['毛', '角'].includes(money[2]) ? 0.1 : 1);
  const times = nearby.match(new RegExp(`^${prefix}([一二两三四五六七八九十]|\\d+(?:\\.\\d+)?)\\s*倍`));
  if (times) return base * numericValue(times[1]);
  return specialStake(nearby, base, entry, bet.digits.length);
}

function lotteryTargets(text) {
  text = normalizeBetAliases(normalizeAuditNotation(normalizeWelfare3DMarker(text)));
  const welfare = /福彩|[福褔]|3\s*[Dd]|三\s*[DdBb]|三[弟地]/i.test(text);
  const sports = /体彩|[体體]|排列三|排三|排家|(?:^|[\s,，.。:：;；])排(?=$|[\s,，.。:：;；\d]|直|组|单)/.test(text);
  const targets = [];
  if (welfare) targets.push('福彩');
  if (sports) targets.push('体彩');
  if (!targets.length) {
    targets.push('福彩');
  }
  return targets;
}

function calculateGroupAndDirectMultiBet(text, claimed, lotteryFactor) {
  const withoutClaim = text.replace(/\s*(?:合计|总计|共计|共)\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '').trim();
  const plays = '(?:(?:组三|组六)\\s*复试|(?:组三|组六)\\s*(?:和|与|及|加|、)\\s*(?:复试|复式)|复试\\s*(?:组三|组六)|(?:复试|复式)\\s*(?:和|与|及|加|、)\\s*(?:组三|组六))';
  const numbers = '(\\d{4,10}(?:[\\s,，、.]+\\d{4,10})*)';
  const amount = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  const prefix = '(?:(?:福彩|福|体彩|体|排列三|排三|3D|三地|福体)\\s*)?';
  const patterns = [
    new RegExp(`^${prefix}${numbers}\\s*${plays}\\s*各(?:打)?\\s*${amount}$`, 'i'),
    new RegExp(`^${prefix}${plays}\\s*${numbers}\\s*各(?:打)?\\s*${amount}$`, 'i')
  ];
  const match = patterns.map(pattern => withoutClaim.match(pattern)).find(Boolean);
  if (!match) return null;
  const selections = (match[1].match(/\d{4,10}/g) || []);
  const groupLabel = (withoutClaim.match(/组三|组六/) || ['组选'])[0];
  const value = chineseAmount(match[2]);
  const rate = value * (match[3] === '倍' ? 10 : ['毛', '角'].includes(match[3]) ? 0.1 : 1);
  return { amount: Number((selections.length * rate * 2 * lotteryFactor).toFixed(2)), claimed, confident: true,
    reasons: [`${selections.length}组完整选码（${selections.join('、')}）×（${groupLabel}${money(rate)}元 + 直选复式${money(rate)}元）${lotteryFactor === 2 ? ' × 福彩体彩两边' : ''}`] };
}

// Common shorthand used in source messages: 福排 means both 福彩 and 体彩;
// 全倒 is the local shorthand for 转圈. Normalize before any parser or payout scan.
function normalizeBetAliases(text) {
  // Full play names (直选/组选) already route to direct/group parsers; normalize common circle synonyms globally.
  let normalized = String(text || '')
    .replace(/[—–－﹣]/g, '-')
    .replace(/组\s*([36])(?=\s*(?:毛|角|元|米|块))/g, '组选$1')
    .replace(/(?<!独)(?:胆|胆码)\s*(\d)(?!\d)(?=\s*(?:打|记|买)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角|倍))/g, '独胆$1')
    .replace(/(?<!\d)(\d(?:[、，,./\-]\d)+)\s*胆\s*各(?:打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)(?:\s*(倍|毛|角|元|米|块))?(?!\d)/g,
      (_, digits, amount, unit) => `独胆${digits}各${amount}${unit || '元'}`)
    .replace(/(独胆\d(?:[、，,./\-]\d)*\s*各\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块))[ \t]+(?=\d{3,10}\s*组[三六])/g, '$1\n')
    .replace(/^((?:(?:福彩|体彩|[福体])\s*\d\s*){2,})各(?:打)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?\s*$/,
      (_, selections, amount, unit) => [...selections.matchAll(/(福彩|体彩|[福体])\s*(\d)/g)].map(match => `${match[1]}独胆${match[2]}各${amount}${unit || '元'}`).join('\n'))
    .replace(/((?<!\d)\d{3}\s*[,，]?\s*(?:转圈|转子)\s*(?:直选|直|单)?\s*[零〇一二两三四五六七八九十百\d]+\s*倍)\s*(\d+(?:\.\d+)?)\s*(?:元|米|块)?\s*(福彩|体彩|[福体])\s*$/g, '$3 $1 合计$2元')
    .replace(/(?<!\d)([0-9])\s*(?:独码|独胆)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?(?=\s*(?:$|[，,、。;；\r\n]|合计|总计|共计|共|福彩|福|体彩|体))/g,
      (_, digit, amount, unit) => `独胆${digit} ${amount}${unit || '元'}`)
    .replace(/[【\[［（(]\s*(\d+)\s*[】\]］）)]\s*(?=注)/g, '$1')
    .replace(/(^|\n)\s*(\d{2}(?:[ \t、，,.\/-]+\d{2})*)\s*(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體])\s*(?=组三|组六)/gi, '$1$3 $2')
    .replace(/((?:组三|组六)\s*(?:各打|各|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*倍)\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=[ \t]*(?:$|\r?\n))/g, '$1 合计$2$3')
    .replace(/((?:直组|单组|组直|组单)\s*(?:各打|各|打)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:毛|角|元|米|块))\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=[ \t]*(?:$|\r?\n))/g, '$1 合计$2$3')
    .replace(/[沾粘]边(?:赖)?\s*(组三|组六)\s*一码\s*([0-9])(?!\d)/g, '粘边赖$1 $2 ')
    .replace(/(组三|组六)\s*[沾粘]边(?:赖)?\s*一码\s*([0-9])(?!\d)/g, '粘边赖$1 $2 ')
    .replace(/一码\s*([0-9])\s*[沾粘]边(?:赖)?\s*(组三|组六)/g, '粘边赖$2 $1 ')
    .replace(/一码\s*[沾粘]边(?:赖)?\s*([0-9])\s*(组三|组六)/g, '粘边赖$2 $1 ')
    .replace(/(?<!\d)((?:[一二两三四五六七八九十]+|\d{1,2})\s*(?:直选|直|单)\s*(?:[一二两三四五六七八九十]+|\d{1,2})\s*(?:组选|组)|(?:[一二两三四五六七八九十]+|\d{1,2})\s*(?:组选|组)\s*(?:[一二两三四五六七八九十]+|\d{1,2})\s*(?:直选|直|单))\s*(\d+(?:\.\d+)?)\s*(元|米|块)(?=\s*(?:合计|总计|共计|一共|共))/g, '$1 合计$2$3')
    .replace(/([零〇一二两三四五六七八九十百]+|(?<![\d.])\d+(?:\.\d+)?)\s*(毛|角|元|米|块)\s*(?:组单|单组|组直|直组)/g, '直$1$2组$1$2')
    .replace(/(?:组单|组直)\s*(?:各\s*)?([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '直$1$2组$1$2')
    // “福3十2米”是“福直3米组2米”的紧凑写法，其中“十”是“直”的录入误写。
    .replace(/([福褔体體])\s*(\d+(?:\.\d+)?)\s*十\s*(\d+(?:\.\d+)?)\s*(毛|角|元|米|块)/g, '$1直$2$4组$3$4')
    .replace(/(?:打\s*)?([零〇一二两三四五六七八九十]+|\d+)\s*个\s*单/g, ' $1直')
    .replace(/((?<!\d)\d{3}(?!\d)(?:[ \t、,，.。\-]+\d{3}(?!\d))*)[ \t]*各[ \t]*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)[ \t]*(毛|角|元|米|块)[ \t]*(直选|组选|直|组)[ \t]*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)[ \t]*(毛|角|元|米|块)[ \t]*(直选|组选|直|组)/g,
      (match, numbers, first, firstUnit, firstPlay, second, secondUnit, secondPlay) => /组/.test(firstPlay) !== /组/.test(secondPlay)
        ? `${numbers} ${firstPlay}${first}${firstUnit} ${secondPlay}${second}${secondUnit}` : match)
    .replace(/[！!]+/g, '\n')
    .replace(/陪/g, '倍')
    .replace(/祖六/g, '组六')
    .replace(/组\s*([36])(?!\d)/g, (_, digit) => digit === '3' ? '组三' : '组六')
    .replace(/(组三组六|组六组三)\s*个(?=\s*\d)/g, '$1各')
    .replace(/三码\s*(直选|组选)/g, '$1')
    .replace(/胆码\s*(?=\d(?!\d)\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:元|米|块|毛|角|倍))/g, '独胆')
    .replace(/([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*快/g, '$1块')
    .replace(/毒\s*(?:胆|但)?/g, '独胆')
    .replace(/(?:福彩|[福褔]|3\s*[Dd]|三\s*[DdBb]|三[弟地])(?:\s*[，,、:：/＋+和与及]?\s*(?:福彩|[福褔]|3\s*[Dd]|三\s*[DdBb]|三[弟地]))+/gi, '福')
    .replace(/福\s*排/g, '福体')
    .replace(/全\s*倒/g, '转圈')
    .replace(/转一圈/g, '转圈')
    // Keep “转子” intact for the dedicated circle parser (which supports
    // short forms such as “258转子1倍”); normalize only bare “转”.
    .replace(/转(?!圈|子)/g, '转圈')
    // “独胆3买70”里的“买70”是固定金额，不是未标单位的倍率。
    .replace(/((?:独胆|胆|独)\s*\d)\s*买\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)(?![\d.]|\s*(?:倍|毛|角|元|米|块))(?=\s*(?:$|[，,；;。\r\n]|合计|共计|总计|共|福彩|福|体彩|体|排列三|排三))/g, '$1 $2元');
  // With long multi-digit selections and explicit 组三/组六 labels, “转子”
  // is the circle-play alias. Keep short single-number “转子N倍” for its
  // dedicated permutation parser above.
  if (/转子/.test(normalized) && /\d{4,10}/.test(normalized) && /(?:组三|组六)/.test(normalized)) {
    normalized = normalized.replace(/转子/g, '转圈');
  }
  return normalized;
}

function hasExplicitDirectAndGroup(text) {
  return /直组|组直|单组|一直一组|一单一组|直选组选|组和直|组与直|组加直|直和组|直与组|直加组/.test(text);
}

function entryLotteryTargets(entry) {
  return Array.isArray(entry.lotteries) && entry.lotteries.length
    ? entry.lotteries
    : lotteryTargets(entry.original || '');
}

function extractMultiSets(text, label) {
  const values = [];
  const before = new RegExp(`(?<!\\d)(\\d{4,10})(?!\\d)\\s*${label}`, 'g');
  const after = new RegExp(`${label}\\s*[:：]?\\s*(\\d{4,10})`, 'g');
  for (const match of text.matchAll(before)) {
    if (!/拖\s*$/.test(text.slice(0, match.index))) values.push(match[1]);
  }
  values.push(...[...text.matchAll(after)].map(match => match[1]));
  return values;
}

function makeWinningEntry(entry, lottery, playName, hit, stake, odds, index) {
  return {
    id: `auto-win-${entry.id}-${lottery}-${playName}-${index}`,
    sourceBetId: entry.sourceBetId || entry.id,
    record: entry.record,
    batchId: entryBatchId(entry),
    batchRecord: batchRecordNumber(entry),
    lottery,
    playName, hit,
    match: `${playName}：${hit}`,
    stake: Number(stake.toFixed(2)),
    odds: Number(odds.toFixed(4)),
    prize: Number((stake * odds).toFixed(2))
  };
}

function parseWildcardPositionPicks(text) {
  const normalized = normalizeChineseClaimedTotals(String(text)).replace(/\\?\*/g, 'X').replace(/[。.,，；;]+\s*$/, '');
  const markers = normalized.match(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi) || [];
  if (markers.length > 1) return null;
  let body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(/福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi, ' ')
    .replace(/^\s*[:：]/, '')
    .replace(/(?:两码定位|二码定位|2码定位|一码定位|[二两2一1]定(?:码)?|定位)/g, ' ')
    .trim();
  const rate = body.match(/(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?\s*$/);
  if (!rate || (!rate[2] && !rate[1].includes('.'))) return null;
  body = body.slice(0, rate.index).trim();
  if (!/^[0-9Xx]{3}(?:[\s、，,.。/+＋;；\-]+[0-9Xx]{3})*[\s、，,.。/+＋;；\-]*$/.test(body)) return null;
  const codes = body.match(/[0-9Xx]{3}/g).map(code => code.toUpperCase());
  if (codes.some(code => { const wildcards = (code.match(/X/g) || []).length; return wildcards < 1 || wildcards > 2; })) return null;
  const stake = chineseAmount(rate[1]) * (rate[2] === '倍' ? 10 : /毛|角/.test(rate[2]) ? 0.1 : 1);
  return { codes, stake };
}

function parseStandaloneFlyPicks(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markerPattern = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(markerPattern) || []).length > 1) return null;
  const body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[，,:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(markerPattern, ' ').trim();
  const picks = '(\\d{2}(?:[\\s、，,.。/\\-]+\\d{2})*)';
  const stake = '([零〇一二两三四五六七八九十百]+|\\d+(?:\\.\\d+)?)\\s*(倍|毛|角|元|米|块)?';
  const suffix = new RegExp(`^${picks}\\s*(?:双飞|飞)\\s*(?:各打|各|打|记|买)?\\s*${stake}$`);
  const prefix = new RegExp(`^(?:双飞|飞)\\s*${picks}\\s*(?:各打|各|打|记|买)?\\s*${stake}$`);
  const match = body.match(suffix) || body.match(prefix);
  if (!match) return null;
  const amount = chineseAmount(match[2]) * (match[3] === '倍' ? 10 : /毛|角/.test(match[3] || '') ? 0.1 : 1);
  return { pairs: match[1].match(/\d{2}/g), stake: amount };
}

function parseStandaloneMultiGroupStakes(text) {
  const normalized = normalizeChineseClaimedTotals(String(text));
  const markerPattern = /福彩体彩|福体|福彩\s*3\s*[Dd]|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排]/gi;
  if ((normalized.match(markerPattern) || []).length > 1) return null;
  let body = normalized.replace(/(?:合计|总计|共计|一共|共|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/, '')
    .replace(markerPattern, ' ').trim();
  const selected = body.match(/^(\d{4,10}(?:[\s、，,.。/\-]+\d{4,10})*)/);
  if (!selected) return null;
  const selections = selected[1].match(/\d{4,10}/g);
  body = body.slice(selected[0].length).trim();
  const rates = [];
  const combined = body.match(/^(组三\s*组六|组六\s*组三)\s*(各(?:打)?)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?\s*$/);
  if (combined) {
    if (!combined[2] && combined[4] && combined[4] !== '倍') return null;
    const stake = chineseAmount(combined[3]) * (combined[4] === '倍' ? 10 : /毛|角/.test(combined[4] || '') ? 0.1 : 1);
    rates.push({ label: '组三', stake }, { label: '组六', stake });
  } else {
    while (body) {
      body = body.replace(/^[\s、，,.。;；:：-]+/, '');
      if (!body) break;
      const rate = body.match(/^(组三|组六)\s*(?:各打|各|打|记|买)?\s*([零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(倍|毛|角|元|米|块)?/);
      if (!rate || (!rate[3] && /^\d{4,}$/.test(rate[2]))) return null;
      const stake = chineseAmount(rate[2]) * (rate[3] === '倍' ? 10 : /毛|角/.test(rate[3] || '') ? 0.1 : 1);
      rates.push({ label: rate[1], stake });
      body = body.slice(rate[0].length);
    }
  }
  return rates.length ? { selections, rates } : null;
}

function settleDanTuoParts(entry, lottery, draw, parts) {
  const drawDigits = [...draw];
  const drawSet = new Set(drawDigits);
  const wins = [];
  for (const part of parts) {
    if (!lotteryTargets(part.lottery).includes(lottery)) continue;
    const [dan, drag] = part.selection.split('拖');
    const digits = [...new Set((dan + drag).split(''))];
    const play = part.play === '组三' ? plays.group3Dan : plays.group6Dan;
    const correctType = drawSet.size === (part.play === '组三' ? 2 : 3);
    if (correctType && [...new Set(dan)].every(digit => drawDigits.includes(digit)) && drawDigits.every(digit => digits.includes(digit)) && play.prizeBySize[digits.length]) {
      wins.push(makeWinningEntry(entry, lottery, part.stake == null ? `${play.name}（金额分配待确认）` : play.name, `胆${dan}拖${drag}`, part.stake ?? 0, part.stake == null ? 0 : play.prizeBySize[digits.length] / play.base, wins.length));
    }
  }
  return wins;
}

function scanEntryForDraw(entry, lottery, draw) {
  if (entry.refunded) return [];
  const explicitSingle=parseExplicitSingleSelectRows(entry.original);
  if(explicitSingle&&/^\d{3}$/.test(draw)){const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const part of explicitSingle.parts){if(!lotteryTargets(part.lottery).includes(lottery))continue;for(const n of part.numbers){if(n===draw&&part.direct)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,part.direct,plays.direct.prize/plays.direct.base,wins.length));if(part.group&&set.size>1&&[...n].sort().join('')===sorted){const play=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,part.group,play.prize/play.base,wins.length));}}}return wins;}
  const rawAdjacentDirect=parseAdjacentNumberPlaySegments(entry.original);
  if(rawAdjacentDirect&&rawAdjacentDirect.length>=2&&rawAdjacentDirect.every(p=>p.direct>0&&!p.group)&&/^\d{3}$/.test(draw)){const wins=[];for(const part of rawAdjacentDirect)if(lotteryTargets(part.lottery).includes(lottery))for(const n of part.numbers)if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,part.direct,plays.direct.prize/plays.direct.base,wins.length));return wins;}
  const rewrittenTwoCode=rewriteHeadedTwoCodeShared(entry.original);
  if(rewrittenTwoCode!==String(entry.original||'').trim())return scanEntryForDraw({...entry,original:rewrittenTwoCode},lottery,draw);
  const rawTwoCode=parseTwoCodeGroup3Order(entry.original);
  if(rawTwoCode&&/^\d{3}$/.test(draw)){if(!lotteryTargets(entry.original).includes(lottery))return [];const set=new Set(draw);if(set.size!==2)return [];return rawTwoCode.selections.filter(pair=>[...set].every(d=>pair.includes(d))).map((pair,i)=>makeWinningEntry(entry,lottery,'两码组三',pair,rawTwoCode.stake,plays.group3Multi.prizeBySize[2]/plays.group3Multi.base,i));}
  const headedPoolAmount=parseHeadedGroupPoolAmount(entry.original);
  if(headedPoolAmount&&/^\d{3}$/.test(draw)){if(!lotteryTargets(headedPoolAmount.lottery).includes(lottery))return [];const set=new Set(draw),p=plays[headedPoolAmount.type];if(set.size!==(headedPoolAmount.type==='group3Multi'?2:3)||![...set].every(d=>headedPoolAmount.pool.includes(d)))return [];return [makeWinningEntry(entry,lottery,p.name,headedPoolAmount.pool,headedPoolAmount.stake,p.prizeBySize[headedPoolAmount.pool.length]/p.base,0)];}
  const rawDanPack=parseDanAndUnspecifiedGroup3(entry.original);
  if(rawDanPack&&/^\d{3}$/.test(draw))return rawDanPack.parts.flatMap((part,index)=>{if(!lotteryTargets(part.lottery).includes(lottery))return [];if(part.type==='和值'){const sum=[...draw].reduce((n,d)=>n+Number(d),0);return sum===Number(part.selection)&&plays.sum.prizes[sum]?[makeWinningEntry(entry,lottery,plays.sum.name,part.selection,part.stake,plays.sum.prizes[sum]/plays.sum.base,index)]:[];}if(part.type.startsWith('和值'))return [];const bet=part.type==='胆'?`${lottery}独胆${part.selection} ${part.stake}元`:`${lottery}组三全包${part.stake}元`;return scanEntryForDraw({...entry,original:bet,amount:part.stake},lottery,draw).map(w=>({...w,id:`${w.id}-rawdan-${index}`}));});
  const rawGroupDanFly=parseGroupDanFlyCombination(entry.original);
  if(rawGroupDanFly&&/^\d{3}$/.test(draw))return rawGroupDanFly.parts.flatMap((part,index)=>{const targets=lotteryTargets(part.original);if(!targets.includes(lottery))return [];return scanEntryForDraw({...entry,original:part.original.replace(/福体|福彩体彩/g,lottery),amount:part.amount/targets.length},lottery,draw).map(w=>({...w,id:`${w.id}-rawgroup-${index}`}));});
  const directRateFormula=parseHeadedDirectRateFormula(entry.original);
  if(directRateFormula&&/^\d{3}$/.test(draw)){if(directRateFormula.numbers.length!==directRateFormula.count||directRateFormula.count!==directRateFormula.formulaCount||directRateFormula.stake!==directRateFormula.formulaRate||!lotteryTargets(directRateFormula.lottery).includes(lottery))return [];return directRateFormula.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,directRateFormula.stake,plays.direct.prize/plays.direct.base,i));}
  const groupSubtotalRows=parseRepeatedGroupSubtotalRows(entry.original);
  if(groupSubtotalRows&&/^\d{3}$/.test(draw)){const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');if(set.size<2)return [];for(const row of groupSubtotalRows.rows){if(!lotteryTargets(row.lottery).includes(lottery))continue;for(const n of row.numbers)if([...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,row.stake,p.prize/p.base,wins.length));}}return wins;}
  const basicAndSum=parseBasicAndSumRows(entry.original);
  if(basicAndSum&&/^\d{3}$/.test(draw)){if(!lotteryTargets(basicAndSum.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of basicAndSum.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,basicAndSum.rates.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,basicAndSum.rates.group,p.prize/p.base,wins.length));}}if([...draw].reduce((s,d)=>s+Number(d),0)===basicAndSum.sum)wins.push(makeWinningEntry(entry,lottery,plays.sum.name,String(basicAndSum.sum),basicAndSum.sumStake,plays.sum.prizes[basicAndSum.sum]/plays.sum.base,wins.length));return wins;}
  const positionMixed=parsePositionThenMixedGroupRows(entry.original);
  if(positionMixed&&/^\d{3}$/.test(draw)){if(positionMixed.some(p=>!autoCalculateBet(p,false).confident))return [];return positionMixed.flatMap((part,index)=>scanEntryForDraw({...entry,original:part,amount:autoCalculateBet(part,false).amount},lottery,draw).map(w=>({...w,id:`${w.id}-positionmixed-${index}`})));}
  const simpleSingleSelect=parseSimpleSingleSelect(entry.original);
  if(simpleSingleSelect&&/^\d{3}$/.test(draw)){if(!lotteryTargets(simpleSingleSelect.lottery).includes(lottery))return [];return simpleSingleSelect.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,simpleSingleSelect.stake,plays.direct.prize/plays.direct.base,i));}
  const countedBlocks=parseCountedBlocksWithPosition(entry.original);
  if(countedBlocks&&/^\d{3}$/.test(draw)){if(!autoCalculateBet(entry.original,false).confident)return [];let wins=[countedBlocks.first,countedBlocks.second,countedBlocks.pool].flatMap((part,index)=>scanEntryForDraw({...entry,original:part,amount:autoCalculateBet(part,false).amount},lottery,draw).map(w=>({...w,id:`${w.id}-countedblock-${index}`})));if(lotteryTargets(countedBlocks.lottery).includes(lottery)){const counts=countedBlocks.position.map((digits,i)=>[...digits].filter(d=>d===draw[i]).length),count=counts.reduce((a,b)=>a*b,1);for(let i=0;i<count;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,countedBlocks.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;}
  const headedEachDirect=parseHeadedListEachDirect(entry.original);
  if(headedEachDirect&&/^\d{3}$/.test(draw)){if(!lotteryTargets(headedEachDirect.lottery).includes(lottery))return [];return headedEachDirect.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,headedEachDirect.stake,plays.direct.prize/plays.direct.base,i));}
  const prefixedPoolRates=parsePoolPrefixedGroupRates(entry.original);
  if(prefixedPoolRates&&/^\d{3}$/.test(draw)){if(!lotteryTargets(prefixedPoolRates.lottery).includes(lottery))return [];const set=new Set(draw);if((set.size!==2&&set.size!==3)||![...set].every(d=>prefixedPoolRates.pool.includes(d)))return [];const row=prefixedPoolRates.rows.find(r=>r.type===(set.size===2?'group3Multi':'group6Multi')),p=plays[row.type];return [makeWinningEntry(entry,lottery,p.name,prefixedPoolRates.pool,row.stake,p.prizeBySize[prefixedPoolRates.pool.length]/p.base,0)];}
  const completedShorthand=completeBasicGroupShorthand(entry.original);
  if(completedShorthand!==String(entry.original))return scanEntryForDraw({...entry,original:completedShorthand},lottery,draw);
  const basicThenGroup=parseBasicThenGroupWithTrailingLottery(entry.original);
  if(basicThenGroup&&/^\d{3}$/.test(draw)){if(!lotteryTargets(basicThenGroup.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of basicThenGroup.basic){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,basicThenGroup.basicStake,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,basicThenGroup.basicStake,p.prize/p.base,wins.length));}}if(set.size>1)for(const n of basicThenGroup.groups)if([...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,basicThenGroup.groupStake,p.prize/p.base,wins.length));}return wins;}
  const mixedPoolRows=parseMultiplePoolMixedRows(entry.original);
  if(mixedPoolRows&&/^\d{3}$/.test(draw)){if(mixedPoolRows.some(p=>!autoCalculateBet(p,false).confident))return [];return mixedPoolRows.flatMap((part,index)=>scanEntryForDraw({...entry,original:part,amount:autoCalculateBet(part,false).amount},lottery,draw).map(win=>({...win,id:`${win.id}-poolrow-${index}`})));}
  const multiplePools=parseMultiplePoolsBothGroups(entry.original);
  if(multiplePools&&/^\d{3}$/.test(draw)){if(!lotteryTargets(multiplePools.lottery).includes(lottery))return [];const set=new Set(draw),wins=[];if(set.size!==2&&set.size!==3)return [];const p=plays[set.size===2?'group3Multi':'group6Multi'];for(const pool of multiplePools.pools)if([...set].every(d=>pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,p.name,pool,multiplePools.stake,p.prizeBySize[pool.length]/p.base,wins.length));return wins;}
  const threeBoth=parseThreeDigitBothGroupsEachMoney(entry.original);
  if(threeBoth&&/^\d{3}$/.test(draw)){if(!lotteryTargets(threeBoth.lottery).includes(lottery))return [];const set=new Set(draw);if((set.size!==2&&set.size!==3)||![...set].every(d=>threeBoth.pool.includes(d)))return [];const p=plays[set.size===2?'group3Multi':'group6'],odds=set.size===2?p.prizeBySize[3]/p.base:p.prize/p.base;return [makeWinningEntry(entry,lottery,p.name,threeBoth.pool,threeBoth.stake,odds,0)];}
  const countedPools=parseGroupPoolsWithCountedLabels(entry.original);
  if(countedPools&&/^\d{3}$/.test(draw)){if(!lotteryTargets(countedPools.lottery).includes(lottery)||countedPools.rows.some(r=>r.size!==r.pool.length))return [];const set=new Set(draw),wins=[],p=plays[countedPools.type];if(set.size!==(countedPools.type==='group6Multi'?3:2))return [];for(const r of countedPools.rows)if([...set].every(d=>r.pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,p.name,r.pool,r.stake,p.prizeBySize[r.pool.length]/p.base,wins.length));return wins;}
  const spacedList=parseSpacedDigitListAndRates(entry.original);
  if(spacedList&&/^\d{3}$/.test(draw)){if(!lotteryTargets(spacedList.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of spacedList.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,spacedList.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,spacedList.group,p.prize/p.base,wins.length));}}return wins;}
  if(isUnnumberedStickyPlay(entry.original))return [];
  const basicPrefix=parseListSharedBasicPrefixRate(entry.original);
  if(basicPrefix&&/^\d{3}$/.test(draw)){if(!lotteryTargets(basicPrefix.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of basicPrefix.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,basicPrefix.stake,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,basicPrefix.stake,p.prize/p.base,wins.length));}}return wins;}
  const trailingSections=parseTrailingLotteryTotalSections(entry.original);
  if(trailingSections&&/^\d{3}$/.test(draw)){if(trailingSections.parts.some(p=>!autoCalculateBet(p,false).confident))return [];return trailingSections.parts.flatMap((part,index)=>scanEntryForDraw({...entry,original:part,amount:autoCalculateBet(part,false).amount},lottery,draw).map(win=>({...win,id:`${win.id}-section-${index}`})));}
  const doubleDan=parseUnspecifiedDoubleDan(entry.original);
  if(doubleDan&&/^\d{3}$/.test(draw)){if(!lotteryTargets(doubleDan.lottery).includes(lottery)||![...doubleDan.digits].every(d=>draw.includes(d)))return [];return [makeWinningEntry(entry,lottery,plays.doubleFly.name,doubleDan.digits,doubleDan.stake,plays.doubleFly.prize/plays.doubleFly.base,0)];}
  const countedUnit=parseHeadedCountedUnitList(entry.original);
  if(countedUnit&&/^\d{3}$/.test(draw)){if(countedUnit.count!==countedUnit.numbers.length||!lotteryTargets(countedUnit.lottery).includes(lottery))return [];const set=new Set(draw),sorted=[...draw].sort().join(''),wins=[];for(const n of countedUnit.numbers){if(countedUnit.play==='direct'&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,countedUnit.stake,plays.direct.prize/plays.direct.base,wins.length));if(countedUnit.play==='group'&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,countedUnit.stake,p.prize/p.base,wins.length));}}return wins;}
  const headedDirect=parseHeadedDirectSubtotalList(entry.original);
  if(headedDirect&&/^\d{3}$/.test(draw)){if(!lotteryTargets(headedDirect.lottery).includes(lottery))return [];return headedDirect.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,headedDirect.stake,plays.direct.prize/plays.direct.base,i));}
  const ticketSections=parseGroupedTicketSections(entry.original);
  if(ticketSections&&/^\d{3}$/.test(draw)){if(!lotteryTargets(ticketSections.lottery).includes(lottery))return [];const set=new Set(draw),sorted=[...draw].sort().join(''),wins=[];if(set.size<2)return [];for(const section of ticketSections.sections)for(const n of section.numbers)if([...n].sort().join('')===sorted){const p=plays[set.size===2?'group3':'group6'];wins.push(makeWinningEntry(entry,lottery,p.name,n,section.stake,p.prize/p.base,wins.length));}return wins;}
  const bossPool=parseBossFusanGroupPool(entry.original);
  if(bossPool&&/^\d{3}$/.test(draw)){if(lottery!=='福彩')return [];const set=new Set(draw);if(set.size!==(bossPool.type==='group6Multi'?3:2)||![...set].every(d=>bossPool.pool.includes(d)))return [];const p=plays[bossPool.type];return [makeWinningEntry(entry,lottery,p.name,bossPool.pool,bossPool.stake,p.prizeBySize[bossPool.pool.length]/p.base,0)];}
  const tailCombined=parseTrailingLotteryCombinedPools(entry.original);
  if(tailCombined&&/^\d{3}$/.test(draw)){if(!lotteryTargets(tailCombined.lottery).includes(lottery))return [];const set=new Set(draw);if((set.size!==2&&set.size!==3)||![...set].every(d=>tailCombined.pool.includes(d)))return [];const play=plays[set.size===2?'group3Multi':'group6Multi'],prize=play.prizeBySize[tailCombined.pool.length];return prize?[makeWinningEntry(entry,lottery,play.name,tailCombined.pool,tailCombined.stake,prize/play.base,0)]:[];}
  const listedDan=parseListedDanEach(entry.original);
  if(listedDan&&/^\d{3}$/.test(draw)){if(!lotteryTargets(listedDan.lottery).includes(lottery))return [];return listedDan.digits.filter(d=>draw.includes(d)).map((d,i)=>makeWinningEntry(entry,lottery,plays.singleDigit.name,d,listedDan.stake,plays.singleDigit.prize/plays.singleDigit.base,i));}
  const directRotorRows=parseDirectAndRotorSubtotalRows(entry.original);
  if(directRotorRows&&/^\d{3}$/.test(draw)){if(directRotorRows.rows.some(r=>r.subtotal!==r.amount*lotteryTargets(r.lottery).length))return [];const wins=[],sorted=[...draw].sort().join('');for(const r of directRotorRows.rows){if(!lotteryTargets(r.lottery).includes(lottery))continue;if(r.rotor?new Set(draw).size===3&&[...r.number].sort().join('')===sorted:r.number===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,r.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;}
  const originalRepeatedRows=parseRepeatedDirectGroupRows(entry.original);
  const ratedCounted=parseGroupHeaderRatedAndCounted(entry.original);
  if(ratedCounted&&/^\d{3}$/.test(draw)){if(ratedCounted.count!==ratedCounted.numbers.length||!lotteryTargets(ratedCounted.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');if(set.size<2)return wins;const p=set.size===2?plays.group3:plays.group6;for(const [number,stake] of [[ratedCounted.rated,ratedCounted.ratedStake],...ratedCounted.numbers.map(n=>[n,2])])if([...number].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,p.name,number,stake,p.prize/p.base,wins.length));return wins;}
  const trailingRows=parseTrailingLotteryIndependentRows(entry.original);
  if(trailingRows&&/^\d{3}$/.test(draw)){if(!lotteryTargets(trailingRows.lottery).includes(lottery))return [];const wins=[];for(const line of trailingRows.lines){const original=`${trailingRows.lottery}${line}`,result=autoCalculateBet(original,false);if(!result.confident)return [];for(const win of scanEntryForDraw({...entry,original,amount:result.amount},lottery,draw))wins.push({...win,id:`${win.id}-tail-${wins.length}`});}return wins;}
  const poolsBasic=parseGroupPoolsThenBasic(entry.original);
  if(poolsBasic&&/^\d{3}$/.test(draw)){if(!lotteryTargets(poolsBasic.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join(''),poolPlay=plays[poolsBasic.type];for(const pool of poolsBasic.pools)if(set.size===(poolsBasic.type==='group6Multi'?3:2)&&[...set].every(d=>pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,poolPlay.name,pool,poolsBasic.groupStake,poolPlay.prizeBySize[pool.length]/poolPlay.base,wins.length));for(const n of poolsBasic.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,poolsBasic.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,poolsBasic.group,p.prize/p.base,wins.length));}}return wins;}
  const countedGroup3=parseCountedGroupAndGroup3(entry.original);
  if(countedGroup3&&/^\d{3}$/.test(draw)){if(countedGroup3.ambiguous.length||countedGroup3.count!==countedGroup3.numbers.length||!lotteryTargets(countedGroup3.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of countedGroup3.numbers){if(set.size===3&&[...n].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,plays.group6.name,n,countedGroup3.group,plays.group6.prize/plays.group6.base,wins.length));if(set.size===2&&[...set].every(d=>n.includes(d)))wins.push(makeWinningEntry(entry,lottery,'三码组三',n,countedGroup3.group3,plays.group3Multi.prizeBySize[3]/plays.group3Multi.base,wins.length));}return wins;}
  const suffixDans=parseDigitsEachStakeThenDan(entry.original);
  if(suffixDans&&/^\d{3}$/.test(draw)){if(!lotteryTargets(suffixDans.lottery).includes(lottery))return [];return suffixDans.digits.filter(d=>draw.includes(d)).map((d,i)=>makeWinningEntry(entry,lottery,plays.singleDigit.name,d,suffixDans.stake,plays.singleDigit.prize/plays.singleDigit.base,i));}
  const mixedDantuoLists=parseMixedBasicAndDantuoLists(entry.original);
  if(mixedDantuoLists&&/^\d{3}$/.test(draw)){if(mixedDantuoLists.incomplete)return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const r of mixedDantuoLists.rows){if(!lotteryTargets(r.lottery).includes(lottery))continue;if(r.type==='special'){const result=autoCalculateBet(r.source,false);if(!result.confident)return [];for(const win of scanEntryForDraw({...entry,original:r.source,amount:result.amount},lottery,draw))wins.push({...win,id:`${win.id}-mixed-${wins.length}`});continue;}for(const n of r.numbers){if(r.direct&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,r.direct,plays.direct.prize/plays.direct.base,wins.length));if(r.group&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,r.group,p.prize/p.base,wins.length));}}}return wins;}
  const scopedBasicRows=parseScopedBasicSubtotalRows(entry.original);
  if(scopedBasicRows&&/^\d{3}$/.test(draw)){const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const r of scopedBasicRows.rows){if(!lotteryTargets(r.lottery).includes(lottery))continue;for(const n of r.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,r.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,r.group,p.prize/p.base,wins.length));}}}return wins;}
  const scopedRotation=parseScopedFlyGroupRotation(entry.original);
  if(scopedRotation&&/^\d{3}$/.test(draw)){const wins=[],digits=new Set(draw),sorted=[...draw].sort().join('');for(const r of scopedRotation.rows){if(!lotteryTargets(r.lottery).includes(lottery))continue;for(const code of r.codes){if(r.type==='fly'&&[...code].every(d=>draw.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,code,r.stake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));if(r.type==='group3'&&digits.size===2&&[...digits].every(d=>code.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.group3Multi.name,code,r.stake,plays.group3Multi.prizeBySize[2]/plays.group3Multi.base,wins.length));if(r.type==='rotor'&&digits.size===3&&[...code].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,r.stake,plays.direct.prize/plays.direct.base,wins.length));}}return wins;}
  const defaultGroupPools=parseDefaultGroupPoolHeader(entry.original);
  if(defaultGroupPools&&/^\d{3}$/.test(draw)){if(defaultGroupPools.incomplete||!lotteryTargets(defaultGroupPools.lottery).includes(lottery))return [];const wins=[],digits=new Set(draw),p=plays[defaultGroupPools.type];if(digits.size!==(defaultGroupPools.type==='group6Multi'?3:2))return wins;for(const pool of defaultGroupPools.pools)if([...digits].every(d=>pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,p.name,pool,defaultGroupPools.stake,p.prizeBySize[pool.length]/p.base,wins.length));return wins;}
  const headerPrice=parseHeaderBasicPriceTotal(entry.original);
  if(headerPrice&&/^\d{3}$/.test(draw)){if(!lotteryTargets(headerPrice.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join(''),direct=/直|单/.test(headerPrice.play),group=/组/.test(headerPrice.play);for(const n of headerPrice.numbers){if(direct&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,headerPrice.stake,plays.direct.prize/plays.direct.base,wins.length));if(group&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,headerPrice.stake,p.prize/p.base,wins.length));}}return wins;}
  const countLotteryFormula=parseCountLotteryDirectFormula(entry.original);
  if(countLotteryFormula&&/^\d{3}$/.test(draw)){if(countLotteryFormula.numbers.length!==countLotteryFormula.count||countLotteryFormula.formulaCount!==countLotteryFormula.count||countLotteryFormula.formulaStake!==countLotteryFormula.stake||!lotteryTargets(countLotteryFormula.lottery).includes(lottery))return [];return countLotteryFormula.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,countLotteryFormula.stake,plays.direct.prize/plays.direct.base,i));}
  const sharedLotteryList=parseSharedLotteryBasicList(entry.original);
  if(sharedLotteryList&&/^\d{3}$/.test(draw)){if(!lotteryTargets(sharedLotteryList.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of sharedLotteryList.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,sharedLotteryList.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,sharedLotteryList.group,p.prize/p.base,wins.length));}}return wins;}
  const equalsGroups=parseGroupEqualsRows(entry.original);
  if(equalsGroups&&/^\d{3}$/.test(draw)){const wins=[],set=new Set(draw);for(const r of equalsGroups.rows){if(!lotteryTargets(r.lottery).includes(lottery)||set.size!==(r.type==='group3Multi'?2:3)||![...set].every(d=>r.pool.includes(d)))continue;const p=plays[r.type],odds=r.type==='group6Multi'&&r.pool.length===3?plays.group6.prize/plays.group6.base:p.prizeBySize[r.pool.length]/p.base;wins.push(makeWinningEntry(entry,lottery,p.name,r.pool,r.stake,odds,wins.length));}return wins;}
  const inlineBasicGroup=parseInlineBasicThenGroup(entry.original);
  if(inlineBasicGroup&&/^\d{3}$/.test(draw)){if(!lotteryTargets(inlineBasicGroup.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of inlineBasicGroup.basic){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,inlineBasicGroup.basicStake,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,inlineBasicGroup.basicStake,p.prize/p.base,wins.length));}}if(set.size>1)for(const n of inlineBasicGroup.groups)if([...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,inlineBasicGroup.groupStake,p.prize/p.base,wins.length));}return wins;}
  const structuredMixed=parseLotteryBasicGroupRotorRows(entry.original);
  if(structuredMixed&&/^\d{3}$/.test(draw)){if(structuredMixed.incomplete)return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const r of structuredMixed.rows){if(!lotteryTargets(r.lottery).includes(lottery))continue;if(r.type==='basic'){for(const n of r.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,r.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,r.group,p.prize/p.base,wins.length));}}}else if(r.type==='pool'&&set.size===3&&[...set].every(d=>r.pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.group6Multi.name,r.pool,r.stake,plays.group6Multi.prizeBySize[r.pool.length]/plays.group6Multi.base,wins.length));else if(r.type==='rotor'&&set.size===3&&[...r.pool].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,r.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;}
  const listCountFormula=parseListCountPlayFormula(entry.original);
  if(listCountFormula&&/^\d{3}$/.test(draw)){if(listCountFormula.numbers.length!==listCountFormula.count||listCountFormula.formulaCount!==listCountFormula.count||listCountFormula.stake!==listCountFormula.formulaStake||!lotteryTargets(listCountFormula.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of listCountFormula.numbers){if(listCountFormula.play==='direct'&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,listCountFormula.stake,plays.direct.prize/plays.direct.base,wins.length));if(listCountFormula.play==='group'&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,listCountFormula.stake,p.prize/p.base,wins.length));}}return wins;}
  const positionPairs=parseTrailingTwoPositionRows(entry.original);
  if(positionPairs&&/^\d{3}$/.test(draw)){if(!lotteryTargets(positionPairs.lottery).includes(lottery))return [];return positionPairs.picks.filter(p=>[...p].every((d,i)=>d==='X'||d===draw[i])).map((p,i)=>makeWinningEntry(entry,lottery,plays.pos2.name,p,positionPairs.stake,plays.pos2.prize/plays.pos2.base,i));}
  const danPos=parseBasicDantuoPosition(entry.original);
  if(danPos&&/^\d{3}$/.test(draw)){if(!lotteryTargets(danPos.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of danPos.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,danPos.basic,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,danPos.basic,p.prize/p.base,wins.length));}}if(set.size===3&&draw.includes(danPos.dan)&&[...set].every(d=>(danPos.dan+danPos.drag).includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.group6Dan.name,`${danPos.dan}拖${danPos.drag}`,danPos.danStake,plays.group6Dan.prizeBySize[1+danPos.drag.length]/plays.group6Dan.base,wins.length));if([...danPos.position].every((d,i)=>d==='X'||d===draw[i]))wins.push(makeWinningEntry(entry,lottery,plays.pos2.name,danPos.position,danPos.positionStake,plays.pos2.prize/plays.pos2.base,wins.length));return wins;}
  const groupHeaderCount=parseGroupHeaderCountAndTotal(entry.original);
  if(groupHeaderCount&&/^\d{3}$/.test(draw)){if(groupHeaderCount.numbers.length!==groupHeaderCount.count||!lotteryTargets(groupHeaderCount.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');if(set.size<2)return wins;const p=set.size===2?plays.group3:plays.group6;for(const n of groupHeaderCount.numbers)if([...n].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,p.name,n,2,p.prize/p.base,wins.length));return wins;}
  const matrix=parseHorizontalPositionMatrices(entry.original);
  if(matrix&&/^\d{3}$/.test(draw)){if(matrix.incomplete||!lotteryTargets(matrix.lottery).includes(lottery))return [];const wins=[];for(const group of matrix.rows)for(const positions of group){const count=positions.reduce((n,d,i)=>n*[...d].filter(x=>x===draw[i]).length,1);for(let i=0;i<count;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,matrix.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;}
  const countedFormula=parseCountedGroupFormula(entry.original);
  if(countedFormula&&/^\d{3}$/.test(draw)){if(countedFormula.count!==countedFormula.numbers.length||countedFormula.formulaCount!==countedFormula.count||countedFormula.formulaStake!==countedFormula.stake||!lotteryTargets(countedFormula.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of countedFormula.numbers){if(countedFormula.play==='direct'&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,countedFormula.stake,plays.direct.prize/plays.direct.base,wins.length));if(countedFormula.play==='group'&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,countedFormula.stake,p.prize/p.base,wins.length));}}return wins;}
  const group3Direct=parseGroup3DirectPool(entry.original);
  if(group3Direct&&/^\d{3}$/.test(draw)){if(group3Direct.invalid||!lotteryTargets(group3Direct.lottery).includes(lottery))return [];const digits=new Set(draw);if(digits.size!==2||![...digits].every(d=>group3Direct.pool.includes(d)))return [];return [makeWinningEntry(entry,lottery,plays.direct.name,draw,group3Direct.times*2,plays.direct.prize/plays.direct.base,0)];}
  const mixedRows=parseBasicFlyGroupRows(entry.original);
  if(mixedRows&&/^\d{3}$/.test(draw)){if(!lotteryTargets(mixedRows.lottery).includes(lottery)||mixedRows.numbers.length*mixedRows.basicStake*2!==mixedRows.basicClaim)return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of mixedRows.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,mixedRows.basicStake,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,mixedRows.basicStake,p.prize/p.base,wins.length));}}for(const fly of mixedRows.flies)if([...fly].every(d=>draw.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,fly,mixedRows.flyStake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));if(set.size===3)for(const pool of mixedRows.pools)if([...set].every(d=>pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.group6Multi.name,pool,mixedRows.groupStake,plays.group6Multi.prizeBySize[pool.length]/plays.group6Multi.base,wins.length));return wins;}
  const adjacentDans=parseAdjacentDansSharedStake(entry.original);
  if(adjacentDans&&/^\d{3}$/.test(draw)){if(!lotteryTargets(adjacentDans.lottery).includes(lottery))return [];return adjacentDans.digits.filter(d=>draw.includes(d)).map((d,i)=>makeWinningEntry(entry,lottery,plays.singleDigit.name,d,adjacentDans.stake,plays.singleDigit.prize/plays.singleDigit.base,i));}
  const tailCountedList=parseCountedListPlayTotal(entry.original);
  if(tailCountedList&&/^\d{3}$/.test(draw)){if(tailCountedList.count!==tailCountedList.numbers.length||!lotteryTargets(tailCountedList.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of tailCountedList.numbers){if(tailCountedList.play==='direct'&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,tailCountedList.stake,plays.direct.prize/plays.direct.base,wins.length));if(tailCountedList.play==='group'&&set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,tailCountedList.stake,p.prize/p.base,wins.length));}}return wins;}
  const sharedPools=parseSharedGroupPoolHeader(entry.original);
  if(sharedPools&&/^\d{3}$/.test(draw)){if(!lotteryTargets(sharedPools.lottery).includes(lottery))return [];const wins=[],digits=new Set(draw);if(digits.size<2)return wins;for(const pool of sharedPools.pools){if(![...digits].every(d=>pool.includes(d)))continue;const p=digits.size===2?plays.group3Multi:plays.group6Multi, odds=digits.size===3&&pool.length===3?plays.group6.prize/plays.group6.base:p.prizeBySize[pool.length]/p.base;if(Number.isFinite(odds))wins.push(makeWinningEntry(entry,lottery,p.name,pool,sharedPools.stake,odds,wins.length));}return wins;}
  const trailingBasic=parseBasicListWithTrailingTotal(entry.original);
  if(trailingBasic&&/^\d{3}$/.test(draw)){if(!lotteryTargets(trailingBasic.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of trailingBasic.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,trailingBasic.stake,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,trailingBasic.stake,p.prize/p.base,wins.length));}}return wins;}
  entry = {...entry, original: normalizeChatDanDrag(normalizeBasicPlayColloquialisms(entry.original || ''))};
  const sharedPositions=parseSharedPositionRows(entry.original);
  if(sharedPositions&&/^\d{3}$/.test(draw)){const wins=[];for(const row of sharedPositions.rows){if(!lotteryTargets(row.lottery).includes(lottery))continue;const count=row.positions.reduce((n,d,i)=>n*[...d].filter(x=>x===draw[i]).length,1);for(let i=0;i<count;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,sharedPositions.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;}
  const countedBasic=parseCountedBasicTail(entry.original);
  if(countedBasic&&/^\d{3}$/.test(draw)){if(countedBasic.count!==countedBasic.numbers.length||!lotteryTargets(countedBasic.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const n of countedBasic.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,countedBasic.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,countedBasic.group,p.prize/p.base,wins.length));}}return wins;}
  const spanRows=parseSharedSpanRows(entry.original);
  if(spanRows && /^\d{3}$/.test(draw)){if(!lotteryTargets(spanRows.lottery).includes(lottery))return [];const n=[...draw].map(Number),span=Math.max(...n)-Math.min(...n);return spanRows.digits.filter(x=>x===span).map((x,i)=>makeWinningEntry(entry,lottery,plays.span.name,String(x),spanRows.stake,plays.span.prizes[x]/plays.span.base,i));}
  const repeatedRows=originalRepeatedRows||parseRepeatedDirectGroupRows(entry.original);
  if(repeatedRows&&/^\d{3}$/.test(draw)){if(!lotteryTargets(repeatedRows.lottery).includes(lottery))return [];const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');for(const r of repeatedRows.rows){if(r.number===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,r.number,r.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...r.number].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,r.number,r.group,p.prize/p.base,wins.length));}}return wins;}
  const inlinePools=parseInlineBasicAndGroupPools(entry.original);
  if(inlinePools && /^\d{3}$/.test(draw)){
    if(!lotteryTargets(inlinePools.lottery).includes(lottery)||inlinePools.numbers.length*(inlinePools.direct+inlinePools.group)!==inlinePools.basicClaim||inlinePools.pools.length*(inlinePools.six+inlinePools.three)!==inlinePools.groupClaim)return [];
    const wins=[],set=new Set(draw),sorted=[...draw].sort().join('');
    for(const n of inlinePools.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,inlinePools.direct,plays.direct.prize/plays.direct.base,wins.length));if(set.size>1&&[...n].sort().join('')===sorted){const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,n,inlinePools.group,p.prize/p.base,wins.length));}}
    for(const pool of inlinePools.pools){const p=set.size===2?plays.group3Multi:plays.group6Multi;const stake=set.size===2?inlinePools.three:inlinePools.six;if(set.size>1&&[...set].every(d=>pool.includes(d))&&p.prizeBySize[pool.length])wins.push(makeWinningEntry(entry,lottery,p.name,pool,stake,p.prizeBySize[pool.length]/p.base,wins.length));}return wins;
  }
  const positionRows=parseOnePositionRows(entry.original);
  if(positionRows && /^\d{3}$/.test(draw)){if(positionRows.incomplete||!lotteryTargets(positionRows.lottery).includes(lottery))return [];const wins=[];for(const row of positionRows.rows)for(const digit of row.digits)if(draw['百十个'.indexOf(row.position)]===digit)wins.push(makeWinningEntry(entry,lottery,plays.pos1.name,row.position+digit,row.rate,plays.pos1.prize/plays.pos1.base,wins.length));return wins;}
  const bracketed=parseBracketedDirectList(entry.original);
  if(bracketed && /^\d{3}$/.test(draw)){if(bracketed.count!==bracketed.numbers.length||!lotteryTargets(bracketed.lottery).includes(lottery))return [];return bracketed.numbers.filter(n=>n===draw).map((n,i)=>makeWinningEntry(entry,lottery,plays.direct.name,n,bracketed.stake,plays.direct.prize/plays.direct.base,i));}
  const groupDan=parseGroupAndDANAmounts(entry.original);
  if(groupDan && /^\d{3}$/.test(draw)) {
    if(!lotteryTargets(groupDan.lottery).includes(lottery))return [];
    const wins=[], set=new Set(draw);
    if(set.size>1 && [...draw].sort().join('')===[...groupDan.number].sort().join('')) {const p=set.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,p.name,groupDan.number,groupDan.group,p.prize/p.base,wins.length));}
    for(const digit of groupDan.digits)if(draw.includes(digit))wins.push(makeWinningEntry(entry,lottery,plays.singleDigit.name,digit,groupDan.dan,plays.singleDigit.prize/plays.singleDigit.base,wins.length));
    return wins;
  }
  const combinedCircle = parseCombinedCircleShorthand(entry.original);
  if (combinedCircle && /^\d{3}$/.test(draw)) {
    if (!combinedCircle.lotteries.includes(lottery) || !(combinedCircle.times > 0)) return [];
    const digits = [...new Set(draw)];
    return combinedCircle.rows
      .filter(row => digits.length === (row.play === plays.circle3 ? 2 : 3) && digits.every(digit => row.digits.includes(digit)))
      .map((row, index) => makeWinningEntry(entry, lottery, row.play.name, row.digits.join(''),
        row.base * combinedCircle.times, row.play.prize / row.base, index));
  }
  const stickyList = parseListedStickyBets(entry.original);
  if (stickyList && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(stickyList.lottery).includes(lottery)) return [];
    const distinct = new Set(draw);
    const wins = [];
    for (const part of stickyList.parts) {
      if (distinct.size !== (part.label === '组三' ? 2 : 3)) continue;
      for (const digit of part.digits.filter(value => distinct.has(value))) {
        wins.push(makeWinningEntry(entry, lottery, part.play.name, `胆${digit}`, part.base * part.times, part.play.prize / part.base, wins.length));
      }
    }
    return wins;
  }
  if (isUnpricedGroupDanDrag(entry.original)) return [];
  const sharedDanDrag = parseSharedSingleDanDrag(entry.original);
  if (sharedDanDrag && /^\d{3}$/.test(draw)) {
    return settleDanTuoParts(entry, lottery, draw, sharedDanDrag.danTuoParts);
  }
  const namedPositions = parseNamedSinglePositions(entry.original);
  if (namedPositions && /^\d{3}$/.test(draw)) {
    if (namedPositions.stake === null || !namedPositions.lotteries.includes(lottery)) return [];
    const indexes = { 百: 0, 十: 1, 个: 2 };
    return namedPositions.positions.filter(([, position, digit]) => draw[indexes[position]] === digit)
      .map(([, position, digit], index) => makeWinningEntry(entry, lottery, plays.pos1.name,
        `${position}位${digit}`, namedPositions.stake, plays.pos1.prize / plays.pos1.base, index));
  }
  const sixSegments=parseTwoCodeSixSegments(entry.original);
  if(sixSegments && /^\d{3}$/.test(draw)) {
    const wins=[];
    for(const row of sixSegments.rows) if(lotteryTargets(row.lottery).includes(lottery)) for(const number of row.numbers) {
      const match=row.type==='six'?[...number].every(d=>draw.includes(d)):number===draw;
      if(match){const play=row.type==='six'?plays.doubleFly:plays.direct;wins.push(makeWinningEntry(entry,lottery,play.name,number,row.stake,play.prize/play.base,wins.length));}
    }
    return wins;
  }
  const priced = parsePricedListsAndRotors(entry.original || '');
  if (priced && /^\d{3}$/.test(draw)) {
    const wins=[];
    if (priced.type==='direct') for(const row of priced.rows) if(lotteryTargets(row.lottery).includes(lottery)) for(const n of row.numbers) if(n===draw) wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,row.stake,plays.direct.prize/plays.direct.base,wins.length));
    if (priced.type==='group') for(const row of priced.rows) {const digits=new Set(draw);const play=plays.group6Multi;if(lotteryTargets(row.lottery).includes(lottery)&&digits.size===3&&[...digits].every(d=>row.pool.includes(d))&&play.prizeBySize[row.pool.length]) wins.push(makeWinningEntry(entry,lottery,play.name,row.pool,row.stake,play.prizeBySize[row.pool.length]/play.base,wins.length));}
    if (priced.type==='directRotor' && lotteryTargets(priced.lottery).includes(lottery) && priced.subtotals.every((n,i)=>n==null||Number(n)===[priced.numbers.length*priced.stake,6*priced.rotorStake][i])) {
      for(const n of priced.numbers) if(n===draw) wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,priced.stake,plays.direct.prize/plays.direct.base,wins.length));
      if(new Set(draw).size===2 && [...new Set(draw)].every(d=>priced.pool.includes(d))) wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,priced.rotorStake,plays.direct.prize/plays.direct.base,wins.length));
    }
    return wins;
  }
  const directFormula = parseListedDirectPriceFormula(entry.original || '');
  if (directFormula) {
    if (directFormula.numbers.length !== directFormula.count || !lotteryTargets(directFormula.lottery).includes(lottery) || !/^\d{3}$/.test(draw)) return [];
    return directFormula.numbers.filter(number => number === draw).map((number, index) => makeWinningEntry(entry, lottery, plays.direct.name, number, directFormula.price, plays.direct.prize / plays.direct.base, index));
  }
  const fixedDans=parseTrailingFixedDans(entry.original||'');
  if(fixedDans&&/^\d{3}$/.test(draw)){if(fixedDans.incomplete||!lotteryTargets(fixedDans.lottery).includes(lottery))return [];const wins=[];for(const p of fixedDans.rows)if(draw.includes(p.digit))wins.push(makeWinningEntry(entry,lottery,plays.singleDigit.name,p.digit,p.stake,plays.singleDigit.prize/plays.singleDigit.base,wins.length));return wins;}
  const mixedRotors=parseMixedRotorRows(entry.original||'');
  if(mixedRotors&&/^\d{3}$/.test(draw)){if(mixedRotors.incomplete)return [];const wins=[],set=new Set(draw);for(const p of mixedRotors.rows){if(!lotteryTargets(p.lottery).includes(lottery))continue;const play=plays[p.play];if(p.play==='singleDigit'){if(draw.includes(p.pool))wins.push(makeWinningEntry(entry,lottery,play.name,p.pool,p.stake,play.prize/play.base,wins.length));continue;}if(set.size!==(p.play==='circle6'?3:2)||![...set].every(x=>p.pool.includes(x)))continue;wins.push(makeWinningEntry(entry,lottery,play.name,p.pool,p.stake,play.prize/play.baseBySize[p.pool.length],wins.length));}return wins;}
  const mixedTwoCodes=parseMixedTwoCodeGroups(entry.original||'');
  if (mixedTwoCodes) {
    if (mixedTwoCodes.incomplete || !/^\d{3}$/.test(draw) || !lotteryTargets(mixedTwoCodes.lottery).includes(lottery)) return [];
    const { codes, groupStake, numbers, basicStake } = mixedTwoCodes;
    const sections = [
      { original: `${lottery} ${codes.join(' ')} 组六组三各${groupStake}元`, amount: codes.length * groupStake * 2 },
      { original: `${lottery} ${numbers.join(' ')} 直${basicStake}元组${basicStake}元`, amount: numbers.length * basicStake * 2 }
    ];
    return sections.flatMap((section, index) =>
      scanEntryForDraw({ ...entry, ...section, lotteries: [lottery] }, lottery, draw)
        .map(win => ({ ...win, id: `${win.id}-mixed-two-code-${index}` })));
  }
  const trailingPositionGroups=parseTrailingLotteryPositionAndGroups(entry.original||'');
  if(trailingPositionGroups&&/^\d{3}$/.test(draw)){
    if(trailingPositionGroups.incomplete||trailingPositionGroups.parts.some(p=>p.declaredSize&&p.declaredSize!==p.pool.length))return [];const wins=[],set=new Set(draw);
    for(const p of trailingPositionGroups.parts){if(!lotteryTargets(p.lottery).includes(lottery))continue;if(p.type==='position'){const count=[...p.position.百].filter(x=>x===draw[0]).length*[...p.position.十].filter(x=>x===draw[1]).length*[...p.position.个].filter(x=>x===draw[2]).length;for(let i=0;i<count;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,p.stake,plays.direct.prize/plays.direct.base,wins.length));}else{const play=plays[p.type];if(set.size===(p.type==='group6Multi'?3:2)&&[...set].every(x=>p.pool.includes(x)))wins.push(makeWinningEntry(entry,lottery,play.name,p.pool,p.stake,play.prizeBySize[p.pool.length]/play.base,wins.length));}}return wins;
  }
  const structuredRewrite=rewriteStructuredCommonBets(entry.original||'');
  if(structuredRewrite&&/^\d{3}$/.test(draw)){if(structuredRewrite.incomplete)return [];const wins=[];for(const part of structuredRewrite.parts){const r=autoCalculateBet(part,false);if(!r.confident)return [];for(const win of scanEntryForDraw({...entry,original:part,amount:r.amount},lottery,draw))wins.push({...win,id:`${win.id}-structured-${wins.length}`});}return wins;}
  const twoCodeGroupFly=parseTwoCodeGroupAndFly(entry.original||'');
  if(twoCodeGroupFly&&/^\d{3}$/.test(draw)){
    if(twoCodeGroupFly.incomplete||!lotteryTargets(twoCodeGroupFly.lottery).includes(lottery))return [];const wins=[],set=new Set(draw);
    for(const code of twoCodeGroupFly.codes){if(set.size===2&&[...set].every(x=>code.includes(x)))wins.push(makeWinningEntry(entry,lottery,plays.group3Multi.name,code,twoCodeGroupFly.stake,plays.group3Multi.prizeBySize[2]/plays.group3Multi.base,wins.length));if([...code].every(x=>draw.includes(x)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,code,twoCodeGroupFly.stake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));}return wins;
  }
  const singleFlyRows=parseSingleFlyAmountRows(entry.original||'');
  if(singleFlyRows&&/^\d{3}$/.test(draw)){if(singleFlyRows.incomplete||!lotteryTargets(singleFlyRows.lottery).includes(lottery))return [];const wins=[];for(const p of singleFlyRows.rows)if(draw.includes(p.digit))wins.push(makeWinningEntry(entry,lottery,plays.singleDigit.name,p.digit,p.stake,plays.singleDigit.prize/plays.singleDigit.base,wins.length));return wins;}
  const starPositionRows=parseStarPositionRows(entry.original||'');
  if(starPositionRows&&/^\d{3}$/.test(draw)){if(starPositionRows.incomplete)return [];const wins=[];for(const p of starPositionRows.rows)if(lotteryTargets(p.lottery).includes(lottery)&&[...p.code].every((x,i)=>x==='X'||x===draw[i]))wins.push(makeWinningEntry(entry,lottery,plays.pos2.name,p.code,p.stake,plays.pos2.prize/plays.pos2.base,wins.length));return wins;}
  const guardSharedFly=parseGuardGroupWithSharedFly(entry.original||'');
  if(guardSharedFly&&/^\d{3}$/.test(draw)){
    if(guardSharedFly.incomplete||!lotteryTargets(guardSharedFly.lottery).includes(lottery))return [];const wins=[],set=new Set(draw);
    for(const [type,stake] of [['group6Multi',guardSharedFly.group6],['group3Multi',guardSharedFly.group3]]){const play=plays[type];if(set.size===(type==='group6Multi'?3:2)&&[...set].every(x=>guardSharedFly.pool.includes(x)))wins.push(makeWinningEntry(entry,lottery,play.name,guardSharedFly.pool,stake,play.prizeBySize[guardSharedFly.pool.length]/play.base,wins.length));}
    for(const fly of guardSharedFly.flies)if([...fly.pair].every(x=>draw.includes(x)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,fly.pair,fly.stake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));return wins;
  }
  const plusRateBlocks=parsePlusSeparatedRateBlocks(entry.original||'');
  if(plusRateBlocks&&/^\d{3}$/.test(draw)){
    if(plusRateBlocks.incomplete||!lotteryTargets(plusRateBlocks.lottery).includes(lottery))return [];const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const p of plusRateBlocks.parts)for(const n of p.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,p.direct,plays.direct.prize/plays.direct.base,wins.length));if(size>1&&[...n].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,p.group,play.prize/play.base,wins.length));}}return wins;
  }
  const trailingLotteryTotal=parseBasicListWithTrailingLotteryTotal(entry.original||'');
  if(trailingLotteryTotal&&/^\d{3}$/.test(draw)){
    if(trailingLotteryTotal.incomplete||!lotteryTargets(trailingLotteryTotal.lottery).includes(lottery))return [];
    const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const n of trailingLotteryTotal.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,2,plays.direct.prize/plays.direct.base,wins.length));if(size>1&&[...n].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,2,play.prize/play.base,wins.length));}}
    return wins;
  }
  let original = normalizeAuditNotation(entry.original || '');
  if (!/(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|三\s*[DdBb]|三[弟地]|[福褔体體排])/i.test(original)) original=`福 ${original}`;
  if (!/组三|组六/.test(original)) {
    original = original.replace(/((?:转圈|转子|全倒)\s*(?:直选|直|单)?\s*(?:各打|各|打)?)\s*0\.5\s*倍/g, '$1 1元');
  }
  entry = { ...entry, original };
  const prefixGroupSlash=parsePrefixGroupSlashPrice(original);
  if(prefixGroupSlash&&/^\d{3}$/.test(draw)){
    if(prefixGroupSlash.incomplete||!lotteryTargets(prefixGroupSlash.lottery).includes(lottery))return [];const drawSet=new Set(draw),play=plays[prefixGroupSlash.play];
    if(drawSet.size!==(prefixGroupSlash.play==='group6Multi'?3:2)||![...drawSet].every(d=>prefixGroupSlash.pool.includes(d)))return [];
    return [makeWinningEntry(entry,lottery,play.name,prefixGroupSlash.pool,prefixGroupSlash.stake,play.prizeBySize[prefixGroupSlash.pool.length]/play.base,0)];
  }
  const scopedBasicGroupFly=parseScopedBasicGroupFly(original);
  if(scopedBasicGroupFly&&/^\d{3}$/.test(draw)){
    if(scopedBasicGroupFly.incomplete)return [];const wins=[],drawSet=new Set(draw),sorted=[...draw].sort().join('');
    for(const p of scopedBasicGroupFly.parts){if(!lotteryTargets(p.lottery).includes(lottery))continue;
      if(p.type==='basic'){for(const n of p.numbers){if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,2,plays.direct.prize/plays.direct.base,wins.length));if(drawSet.size>1&&[...n].sort().join('')===sorted){const play=drawSet.size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,2,play.prize/play.base,wins.length));}}}
      else if(p.type==='fly'){for(const pair of p.pairs)if([...pair].every(d=>draw.includes(d))){
        const play=pair.length===1?plays.singleDigit:plays.doubleFly;
        wins.push(makeWinningEntry(entry,lottery,play.name,pair,p.stake,play.prize/play.base,wins.length));
      }}
      else {const play=plays[p.type];if(drawSet.size===(p.type==='group6Multi'?3:2)&&[...drawSet].every(d=>p.pool.includes(d)))wins.push(makeWinningEntry(entry,lottery,play.name,p.pool,p.stake,play.prizeBySize[p.pool.length]/play.base,wins.length));}
    }return wins;
  }
  const repeatedBasic=parseRepeatedBasicBlocks(original);
  if(repeatedBasic&&/^\d{3}$/.test(draw)){
    if(repeatedBasic.incomplete)return [];const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const p of repeatedBasic.parts){if(!lotteryTargets(p.lottery).includes(lottery))continue;if(p.leopard!=null && size===1)wins.push(makeWinningEntry(entry,lottery,plays.leopardPack.name,draw,p.leopard,plays.leopardPack.prize/plays.leopardPack.base,wins.length));if(p.flies)for(const fly of p.flies)if([...fly].every(d=>draw.includes(d)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,fly,p.flyStake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));for(const n of p.numbers){
      if(n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,p.direct,plays.direct.prize/plays.direct.base,wins.length));
      if(size>1&&[...n].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,p.group,play.prize/play.base,wins.length));}
    }}return wins;
  }
  const compactDanLeopard=parseCompactDanAndLeopard(original);
  if(compactDanLeopard&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(compactDanLeopard.lottery).includes(lottery))return [];const wins=[];
    if(compactDanLeopard.type==='dan'){for(const digit of compactDanLeopard.digits)if(draw.includes(digit))wins.push(makeWinningEntry(entry,lottery,plays.singleDigit.name,digit,compactDanLeopard.stake,plays.singleDigit.prize/plays.singleDigit.base,wins.length));}
    else if(new Set(draw).size===1)wins.push(makeWinningEntry(entry,lottery,plays.leopardPack.name,draw,compactDanLeopard.stake,plays.leopardPack.prize/plays.leopardPack.base,0));
    return wins;
  }
  const positionMulti=parseSeparatePositionMulti(original);
  if(positionMulti&&/^\d{3}$/.test(draw)){
    if(positionMulti.incomplete)return [];const wins=[];
    for(const p of positionMulti.parts){if(!lotteryTargets(p.lottery).includes(lottery))continue;const count=[...p.positions.百].filter(x=>x===draw[0]).length*[...p.positions.十].filter(x=>x===draw[1]).length*[...p.positions.个].filter(x=>x===draw[2]).length;for(let i=0;i<count;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,p.stake,plays.direct.prize/plays.direct.base,wins.length));}return wins;
  }
  const headedDantuo=parseHeadedListsWithDantuo(original);
  if(headedDantuo&&/^\d{3}$/.test(draw)){
    if(headedDantuo.incomplete)return [];const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const p of headedDantuo.parts){if(!lotteryTargets(p.lottery).includes(lottery))continue;
      if(p.type==='special'){const r=autoCalculateBet(p.source,false);if(!r.confident)return [];const sub=scanEntryForDraw({...entry,original:p.source,amount:r.amount},lottery,draw);for(const win of sub)wins.push({...win,id:`${win.id}-headed-${wins.length}`});continue;}
      for(const n of p.nums){if(p.direct&&n===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,n,p.stake,plays.direct.prize/plays.direct.base,wins.length));if(p.group&&size>1&&[...n].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,n,p.stake,play.prize/play.base,wins.length));}}
    }return wins;
  }
  const pricedGroupRows=parsePricedGroupRows(original);
  if(pricedGroupRows&&/^\d{3}$/.test(draw)){
    if(pricedGroupRows.incomplete||!lotteryTargets(pricedGroupRows.lottery).includes(lottery)||new Set(draw).size===1)return [];
    const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join(''),play=size===2?plays.group3:plays.group6;
    for(const part of pricedGroupRows.parts)for(const number of part.numbers)if([...number].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,play.name,number,part.stake,play.prize/play.base,wins.length));
    return wins;
  }
  const distinctDirect=parseDistinctDirectMulti(original);
  if(distinctDirect&&/^\d{3}$/.test(draw)){
    if(distinctDirect.incomplete||!lotteryTargets(distinctDirect.lottery).includes(lottery)||new Set(draw).size!==3||![...draw].every(d=>distinctDirect.digits.includes(d)))return [];
    return [makeWinningEntry(entry,lottery,plays.direct.name,draw,distinctDirect.stake,plays.direct.prize/plays.direct.base,0)];
  }
  const sharedImplicit=parseSharedRatesAndImplicitGroup(original);
  if(sharedImplicit&&/^\d{3}$/.test(draw)){
    if(sharedImplicit.incomplete||!lotteryTargets(sharedImplicit.lottery).includes(lottery))return [];
    const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const number of sharedImplicit.nums){
      if(number===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,number,sharedImplicit.direct,plays.direct.prize/plays.direct.base,wins.length));
      if(size>1&&[...number].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,number,sharedImplicit.group,play.prize/play.base,wins.length));}
    }
    if(size===3)for(const group of sharedImplicit.groups)if([...draw].every(d=>group.selection.includes(d)))wins.push(makeWinningEntry(entry,lottery,`${group.selection.length}码组六`,group.selection,group.stake,plays.group6Multi.prizeBySize[group.selection.length]/plays.group6Multi.base,wins.length));
    return wins;
  }
  const separatedItems=parseSeparatedLotteryItems(original);
  if(separatedItems&&/^\d{3}$/.test(draw)){
    if(separatedItems.incomplete)return [];
    const wins=[],digits=new Set(draw);
    for(const part of separatedItems.parts){
      if(!lotteryTargets(part.lottery).includes(lottery))continue;
      const play=plays[part.play];let hit=false,odds=play.prize/play.base;
      if(part.play==='pos1')hit=draw[{百:0,十:1,个:2}[part.position]]===part.selection;
      else if(part.play==='singleDigit')hit=draw.includes(part.selection);
      else if(part.play==='doubleFly')hit=[...part.selection].every(d=>draw.includes(d));
      else {hit=digits.size===(part.play==='group6Multi'?3:2)&&[...digits].every(d=>part.selection.includes(d));odds=play.prizeBySize[part.selection.length]/play.base;}
      if(hit)wins.push(makeWinningEntry(entry,lottery,play.name,part.position?part.position+part.selection:part.selection,part.stake,odds,wins.length));
    }
    return wins;
  }
  const standalonePositions=parseStandalonePositionList(original);
  if(standalonePositions&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(standalonePositions.lottery).includes(lottery))return [];
    const wins=[];for(const code of standalonePositions.codes)if([...code].every((digit,index)=>digit==='X'||digit===draw[index]))wins.push(makeWinningEntry(entry,lottery,plays.pos2.name,code,standalonePositions.stake,plays.pos2.prize/plays.pos2.base,wins.length));
    return wins;
  }
  const explicitLotterySections=parseLabeledMultiPositionSections(original);
  if(explicitLotterySections&&/^\d{3}$/.test(draw)){
    if(explicitLotterySections.incomplete)return [];
    const wins=[],drawSet=new Set(draw);
    for(const part of explicitLotterySections.parts){
      if(!lotteryTargets(part.lottery).includes(lottery))continue;
      for(const selection of part.selections){
        if(part.play==='pos2'){
          if([...selection].every((digit,index)=>digit==='X'||digit===draw[index]))wins.push(makeWinningEntry(entry,lottery,plays.pos2.name,selection,part.stake,plays.pos2.prize/plays.pos2.base,wins.length));
        } else {
          const pool=new Set(selection),play=plays[part.play];
          if([...drawSet].every(digit=>pool.has(digit))&&(part.play==='directMulti'||drawSet.size===(part.play==='group6Multi'?3:2)))wins.push(makeWinningEntry(entry,lottery,`${selection.length}码${part.play==='directMulti'?'直选复式':part.play==='group6Multi'?'组六':'组三'}`,selection,part.stake,play.prizeBySize[selection.length]/play.base,wins.length));
        }
      }
    }
    return wins;
  }
  const numberedRateBlocks=parseNumberBlocksWithLotteryRates(original);
  if(numberedRateBlocks&&/^\d{3}$/.test(draw)){
    if(numberedRateBlocks.incomplete)return [];
    const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const block of numberedRateBlocks.blocks)for(const rate of block.rates){
      if(!lotteryTargets(rate.lottery).includes(lottery))continue;
      for(const code of block.numbers){
        if(!rate.group&&code===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,code,rate.stake,plays.direct.prize/plays.direct.base,wins.length));
        if(rate.group&&size>1&&[...code].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,code,rate.stake,play.prize/play.base,wins.length));}
      }
    }
    return wins;
  }
  const headedBasic=parseBasicHeadedBlocks(original);
  if(headedBasic&&/^\d{3}$/.test(draw)){
    if(headedBasic.incomplete||!lotteryTargets(headedBasic.lottery).includes(lottery))return [];
    const wins=[],size=new Set(draw).size,sorted=[...draw].sort().join('');
    for(const part of headedBasic.parts)for(const code of part.numbers){
      if(!part.group&&code===draw)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,code,part.stake,plays.direct.prize/plays.direct.base,wins.length));
      if(part.group&&size>1&&[...code].sort().join('')===sorted){const play=size===2?plays.group3:plays.group6;wins.push(makeWinningEntry(entry,lottery,play.name,code,part.stake,play.prize/play.base,wins.length));}
    }
    return wins;
  }
  const groupSixRotors=parseGroupSixDirectRotors(original);
  if(groupSixRotors&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(groupSixRotors.lottery).includes(lottery)||new Set(draw).size!==3)return [];
    const sorted=[...draw].sort().join(''),wins=[];
    for(const number of groupSixRotors.numbers)if([...number].sort().join('')===sorted)wins.push(makeWinningEntry(entry,lottery,plays.circle6.name,number,groupSixRotors.stake,plays.circle6.prize/plays.circle6.baseBySize[3],wins.length));
    return wins;
  }
  const sharedLeadingPositions=parseLeadingDigitSharedPositions(original);
  if(sharedLeadingPositions&&sharedLeadingPositions.positions.length===3&&sharedLeadingPositions.digits.size>1&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(original).includes(lottery)||![...draw].every(digit=>sharedLeadingPositions.digits.has(digit)))return [];
    const stake=sharedLeadingPositions.value*(sharedLeadingPositions.unit==='倍'?2:/毛|角/.test(sharedLeadingPositions.unit)?0.1:1);
    return [makeWinningEntry(entry,lottery,plays.direct.name,draw,stake,plays.direct.prize/plays.direct.base,0)];
  }
  const positionDashRows=parsePositionDashPriceRows(original);
  if(positionDashRows&&/^\d{3}$/.test(draw)){
    if(positionDashRows.incomplete||!lotteryTargets(positionDashRows.lottery).includes(lottery))return [];
    const wins=[];
    for(const row of positionDashRows.rows){
      if(![...row.code].every((digit,index)=>digit==='X'||digit===draw[index]))continue;
      const play=plays[row.play];
      wins.push(makeWinningEntry(entry,lottery,play.name,row.code,row.stake,play.prize/play.base,wins.length));
    }
    return wins;
  }
  const sharedTwoCodeGroupPlays = parseSharedTwoCodeGroupPlays(original);
  if (sharedTwoCodeGroupPlays && /^\d{3}$/.test(draw)) {
    const { lottery: selectedLottery, pairs, stake } = sharedTwoCodeGroupPlays;
    if (!lotteryTargets(selectedLottery).includes(lottery)) return [];
    return ['双飞', '组三'].flatMap(play => scanEntryForDraw({
      ...entry,
      original: `${lottery} ${pairs.join(' ')} ${play}各${stake}元`,
      amount: pairs.length * stake,
      lotteries: [lottery]
    }, lottery, draw));
  }
  const sharedPositionRows=parseSharedRatePositionRows(original);
  if(sharedPositionRows&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(sharedPositionRows.lottery).includes(lottery))return [];
    const wins=[];
    for(const row of sharedPositionRows.rows){
      const occurrences=(digits,digit)=>[...digits].filter(value=>value===digit).length;
      const hits=occurrences(row.hundreds,draw[0])*occurrences(row.tens,draw[1])*occurrences(row.ones,draw[2]);
      for(let i=0;i<hits;i++)wins.push(makeWinningEntry(entry,lottery,plays.direct.name,draw,sharedPositionRows.stake,plays.direct.prize/plays.direct.base,wins.length));
    }
    return wins;
  }
  const eachBareFly=parseEachBareTwoCodeFly(original);
  if(eachBareFly&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(eachBareFly.lottery).includes(lottery))return [];
    const wins=[];for(const pair of eachBareFly.selections)if([...pair].every(digit=>draw.includes(digit)))wins.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,pair,eachBareFly.stake,plays.doubleFly.prize/plays.doubleFly.base,wins.length));
    return wins;
  }
  const sharedDanRate = parseSharedDanRateAndDigits(original);
  if (sharedDanRate && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(sharedDanRate.lottery).includes(lottery)) return [];
    const wins=[];
    for (const digit of sharedDanRate.digits) if (draw.includes(digit)) wins.push(makeWinningEntry(entry,lottery,plays.singleDigit.name,digit,sharedDanRate.stake,plays.singleDigit.prize/plays.singleDigit.base,wins.length));
    return wins;
  }
  const pricedList = parseListRateBeforePlayWithTotal(original);
  if (pricedList && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(pricedList.lottery).includes(lottery)) return [];
    const wins=[],size=new Set(draw).size,sortedDraw=[...draw].sort().join('');
    for (const number of pricedList.numbers) {
      if (!pricedList.group && number === draw) wins.push(makeWinningEntry(entry,lottery,plays.direct.name,number,pricedList.stake,plays.direct.prize/plays.direct.base,wins.length));
      if (pricedList.group && size>1 && [...number].sort().join('') === sortedDraw) {
        const play=size===2?plays.group3:plays.group6;
        wins.push(makeWinningEntry(entry,lottery,play.name,number,pricedList.stake,play.prize/play.base,wins.length));
      }
    }
    return wins;
  }
  const sharedThreePlays = parseSharedThreeGroupPlays(original);
  if (sharedThreePlays && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(sharedThreePlays.lottery).includes(lottery)) return [];
    const {selection,size,stake} = sharedThreePlays;
    const digits = new Set(draw), covered = [...digits].every(digit => selection.includes(digit));
    if (!covered) return [];
    const wins = [];
    if (size === 3) {
      if (digits.size === 3) {
        wins.push(makeWinningEntry(entry,lottery,plays.circle6.name,selection,stake,plays.circle6.prize/plays.circle6.baseBySize[3],wins.length));
        wins.push(makeWinningEntry(entry,lottery,plays.group6.name,selection,stake,plays.group6.prize/plays.group6.base,wins.length));
      }
    } else {
      wins.push(makeWinningEntry(entry,lottery,`${size}码直选复式`,selection,stake,plays.directMulti.prizeBySize[size]/plays.directMulti.base,wins.length));
      if (digits.size === 3) wins.push(makeWinningEntry(entry,lottery,`${size}码组六`,selection,stake,plays.group6Multi.prizeBySize[size]/plays.group6Multi.base,wins.length));
    }
    if (digits.size === 2) wins.push(makeWinningEntry(entry,lottery,`${size}码组三`,selection,stake,plays.group3Multi.prizeBySize[size]/plays.group3Multi.base,wins.length));
    return wins;
  }
  const countedList = calculateCountedListWithTrailingPlay(original);
  if (countedList && /^\d{3}$/.test(draw)) {
    if (!countedList.confident || !lotteryTargets(countedList.lottery).includes(lottery)) return [];
    const wins = [], sortedDraw = [...draw].sort().join(''), size = new Set(draw).size;
    for (const number of countedList.numbers) {
      if (countedList.direct && number === draw) wins.push(makeWinningEntry(entry,lottery,plays.direct.name,number,countedList.rate,plays.direct.prize/plays.direct.base,wins.length));
      if (countedList.group && size > 1 && [...number].sort().join('') === sortedDraw) {
        const groupPlay = size === 2 ? plays.group3 : plays.group6;
        wins.push(makeWinningEntry(entry,lottery,groupPlay.name,number,countedList.rate,groupPlay.prize/groupPlay.base,wins.length));
      }
    }
    return wins;
  }
  const directMultiGroup6=parseDirectMultiAndGroup6(original);
  if(directMultiGroup6&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(directMultiGroup6.lottery).includes(lottery)||directMultiGroup6.missingOdds)return [];
    const result=[],drawSet=new Set(draw);
    for(const selection of directMultiGroup6.selections){
      const pool=[...new Set(selection)];if(![...draw].every(digit=>pool.includes(digit)))continue;
      const directPrize=plays.directMulti.prizeBySize[pool.length];if(directPrize)result.push(makeWinningEntry(entry,lottery,`${pool.length}码直选复式`,selection,directMultiGroup6.stake,directPrize/plays.directMulti.base,result.length));
      const groupPrize=plays.group6Multi.prizeBySize[pool.length];if(drawSet.size===3&&groupPrize)result.push(makeWinningEntry(entry,lottery,`${pool.length}码组六`,selection,directMultiGroup6.stake,groupPrize/plays.group6Multi.base,result.length));
    }
    return result;
  }
  const wildcardFly=parseWildcardAndFlySections(original);
  if(wildcardFly&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(wildcardFly.lottery).includes(lottery))return [];
    const result=[];
    for(const code of wildcardFly.selections)if([...code].every((digit,index)=>digit==='X'||digit===draw[index]))result.push(makeWinningEntry(entry,lottery,plays.pos2.name,code,wildcardFly.positionStake,plays.pos2.prize/plays.pos2.base,result.length));
    for(const pair of wildcardFly.fly)if([...pair].every(digit=>draw.includes(digit)))result.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,pair,wildcardFly.flyStake,plays.doubleFly.prize/plays.doubleFly.base,result.length));
    return result;
  }
  const implicitDirect=parseImplicitSingleDirect(original);
  if(implicitDirect&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(implicitDirect.lottery).includes(lottery))return [];
    const result=[];for(const number of implicitDirect.numbers)if(number===draw)result.push(makeWinningEntry(entry,lottery,plays.direct.name,number,implicitDirect.stake,plays.direct.prize/plays.direct.base,result.length));
    return result;
  }
  const adjacentMultiGroups=parseAdjacentMultiGroups(original);
  if(adjacentMultiGroups&&/^\d{3}$/.test(draw)){
    const drawDigits=[...new Set(draw)],result=[];
    for(const part of adjacentMultiGroups.parts){
      if(!lotteryTargets(part.lottery).includes(lottery))continue;
      const pool=[...new Set(part.selection)],group3=part.play==='组三',play=group3?plays.group3Multi:plays.group6Multi,prize=play.prizeBySize[pool.length];
      if(drawDigits.length===(group3?2:3)&&drawDigits.every(d=>pool.includes(d))&&prize)result.push(makeWinningEntry(entry,lottery,`${pool.length}码${part.play}`,part.selection,part.stake,prize/play.base,result.length));
    }
    return result;
  }
  const sharedFly=parseSharedFlyEachAmount(original);
  if(sharedFly&&/^\d{3}$/.test(draw)){
    if(!sharedFly.lottery||!lotteryTargets(sharedFly.lottery).includes(lottery))return [];
    const result=[];for(const pair of sharedFly.selections)if([...pair].every(d=>draw.includes(d)))result.push(makeWinningEntry(entry,lottery,plays.doubleFly.name,pair,sharedFly.stake,plays.doubleFly.prize/plays.doubleFly.base,result.length));
    return result;
  }
  const danGroup3Pack=parseDanAndUnspecifiedGroup3(original);
  if(danGroup3Pack&&/^\d{3}$/.test(draw))return danGroup3Pack.parts.flatMap((part,index)=>{
    if(!lotteryTargets(part.lottery).includes(lottery))return [];
    const bet=part.type==='胆'?`${lottery}独胆${part.selection} ${part.stake}元`:`${lottery}${part.type}${part.stake}元`;
    return scanEntryForDraw({...entry,original:bet,amount:part.stake,lotteries:[lottery]},lottery,draw).map(win=>({...win,id:`${win.id}-dan-pack-${index}`}));
  });
  const directDashMoney=parseDirectNumberDashMoney(original);
  if(directDashMoney&&/^\d{3}$/.test(draw)){
    if(!lotteryTargets(directDashMoney.lottery).includes(lottery)||directDashMoney.number!==draw)return [];
    return [makeWinningEntry(entry,lottery,plays.direct.name,draw,directDashMoney.stake,plays.direct.prize/plays.direct.base,0)];
  }
  const implicitGroup6=parseImplicitMultiGroup6(original);
  if(implicitGroup6 && /^\d{3}$/.test(draw)) {
    if(!implicitGroup6.lottery || !lotteryTargets(implicitGroup6.lottery).includes(lottery))return [];
    const digits=[...new Set(draw)],result=[];
    for(const selection of implicitGroup6.selections){const pool=[...new Set(selection)],prize=plays.group6Multi.prizeBySize[pool.length];if(digits.length===3&&digits.every(d=>pool.includes(d))&&prize)result.push(makeWinningEntry(entry,lottery,`${pool.length}码组六`,selection,implicitGroup6.stake,prize/plays.group6Multi.base,result.length));}
    return result;
  }
  const multilineSum = parseMultilineSumList(original);
  if (multilineSum && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(multilineSum.lottery).includes(lottery)) return [];
    const drawSum = [...draw].reduce((sum,digit)=>sum+Number(digit),0), result=[];
    for (const sum of multilineSum.sums) if (sum === drawSum && plays.sum.prizes[sum]) result.push(makeWinningEntry(entry,lottery,'和值',String(sum),multilineSum.stake,plays.sum.prizes[sum]/plays.sum.base,result.length));
    return result;
  }
  const groupDanFly = parseGroupDanFlyCombination(original);
  if (groupDanFly && /^\d{3}$/.test(draw)) return groupDanFly.parts.flatMap((part,index) => {
    const targets = lotteryTargets(part.original);
    if (!targets.includes(lottery)) return [];
    const scoped = {...entry,original:part.original.replace(/福体|福彩体彩/g,lottery),amount:part.amount/targets.length,lotteries:[lottery]};
    return scanEntryForDraw(scoped,lottery,draw).map(win=>({...win,id:`${win.id}-group-dan-fly-${index}`}));
  });
  const flexibleScopes = parseFlexibleSpecialScopes(original);
  if (flexibleScopes && /^\d{3}$/.test(draw)) return flexibleScopes.parts.flatMap((part, index) => {
    if (!lotteryTargets(part.original).includes(lottery)) return [];
    const scoped = { ...entry, original: part.original.replace(/福体|福彩体彩/g, lottery), amount: part.amount / lotteryTargets(part.original).length, lotteries: [lottery] };
    return scanEntryForDraw(scoped, lottery, draw).map(win => ({ ...win, id: `${win.id}-special-${index}` }));
  });
  const sameLotteryParts = parseSameLotteryFlexibleParts(original);
  if (sameLotteryParts?.ambiguous) return [];
  if (sameLotteryParts && /^\d{3}$/.test(draw)) return sameLotteryParts.parts.flatMap((part, index) => {
    if (!lotteryTargets(part.original).includes(lottery)) return [];
    const scoped = { ...entry, original: part.original.replace(/福体|福彩体彩/g, lottery), amount: part.amount / lotteryTargets(part.original).length, lotteries: [lottery] };
    return scanEntryForDraw(scoped, lottery, draw).map(win => ({ ...win, id: `${win.id}-same-${index}` }));
  });
  const flexiblePosition = parseFlexiblePositionMoney(original);
  if (flexiblePosition && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(original).includes(lottery)) return [];
    const indexes = { 百: 0, 十: 1, 个: 2 }, result = [];
    if (flexiblePosition.two) {
      const [first, second] = flexiblePosition.positions;
      for (const a of first.digits) for (const b of second.digits) if (draw[indexes[first.position]] === a && draw[indexes[second.position]] === b)
        result.push(makeWinningEntry(entry, lottery, plays.pos2.name, `${first.position}${a}${second.position}${b}`, flexiblePosition.stake, plays.pos2.prize / plays.pos2.base, result.length));
    } else {
      for (const item of flexiblePosition.positions) for (const digit of item.digits) if (draw[indexes[item.position]] === digit)
        result.push(makeWinningEntry(entry, lottery, plays.pos1.name, `${item.position}位${digit}`, flexiblePosition.stake, plays.pos1.prize / plays.pos1.base, result.length));
    }
    return result;
  }
  const flexibleSpecial = parseFlexibleSpecialMoney(original);
  if (flexibleSpecial && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(original).includes(lottery)) return [];
    const digits = [...draw], unique = new Set(digits), selection = flexibleSpecial.selection;
    let hit = false, playName = flexibleSpecial.play, odds = 0;
    if (playName === '独胆') { hit = digits.includes(selection); odds = plays.singleDigit.prize / plays.singleDigit.base; }
    else if (playName === '双飞') { hit = [...selection].every(digit => digits.includes(digit)); odds = plays.doubleFly.prize / plays.doubleFly.base; }
    else if (playName === '和值') { hit = digits.reduce((sum, digit) => sum + Number(digit), 0) === Number(selection); odds = plays.sum.prizes[Number(selection)] / plays.sum.base; }
    else if (playName === '跨度') { hit = Math.max(...digits) - Math.min(...digits) === Number(selection); odds = plays.span.prizes[Number(selection)] / plays.span.base; }
    else if (playName === '对子') { hit = digits.filter(digit => digit === selection[0]).length >= 2; odds = plays.pair.prize / plays.pair.base; }
    else {
      const group3 = playName === '组三', play = group3 ? plays.group3Multi : plays.group6Multi;
      const repeatedSingle = group3 && selection.length === 3 && new Set(selection).size === 2;
      hit = repeatedSingle ? [...selection].sort().join('') === [...draw].sort().join('') : unique.size === (group3 ? 2 : 3) && digits.every(digit => selection.includes(digit));
      odds = repeatedSingle ? plays.group3.prize / plays.group3.base : play.prizeBySize[selection.length] / play.base;
      playName = repeatedSingle ? plays.group3.name : `${selection.length}码${playName}`;
    }
    return hit && Number.isFinite(odds) ? [makeWinningEntry(entry, lottery, playName, selection, flexibleSpecial.stake, odds, 0)] : [];
  }
  const flexibleCash = parseFlexibleDirectGroupMoney(original);
  if (flexibleCash && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(original).includes(lottery)) return [];
    const result = [], sorted = [...draw].sort().join('');
    for (const number of flexibleCash.numbers) {
      if (number === draw) result.push(makeWinningEntry(entry, lottery, plays.direct.name, number, flexibleCash.direct, plays.direct.prize / plays.direct.base, result.length));
      if (new Set(draw).size > 1 && [...number].sort().join('') === sorted) {
        const play = new Set(draw).size === 2 ? plays.group3 : plays.group6;
        result.push(makeWinningEntry(entry, lottery, play.name, number, flexibleCash.group, play.prize / play.base, result.length));
      }
    }
    return result;
  }
  const text = normalizePositionSelectionLists(normalizeBetAliases(String(entry.original || '').replace(/&#x20;|&nbsp;/gi, ' ').replace(/O/g, '0').replace(/[沾粘]边(?:赖)?/g, '粘边赖')));
  if (/[\r\n，,；;]/.test(entry.original) && /^\d{3}$/.test(draw)) {
    const compound = autoCalculateBet(entry.original);
    if (compound?.confident && compound.parts?.length > 1) {
      return compound.parts.flatMap((part, index) => {
        const targets = lotteryTargets(part.original);
        if (!targets.includes(lottery)) return [];
        const scopedEntry = { ...entry, original: part.original.replace(/福体|福彩体彩/g, lottery), amount: part.amount / targets.length, lotteries: [lottery] };
        return scanEntryForDraw(scopedEntry, lottery, draw).map(win => ({ ...win, id: `${win.id}-part-${index}` }));
      });
    }
  }
  const unitDirectGroup = parseUnitDirectGroupWithTrailingSubtotal(entry.original);
  if (unitDirectGroup && /^\d{3}$/.test(draw)) {
    if (!lotteryTargets(unitDirectGroup.lottery).includes(lottery)) return [];
    const results = [];
    const drawSet = new Set(draw);
    const sortedDraw = [...draw].sort().join('');
    for (const number of unitDirectGroup.numbers) {
      if (number === draw) results.push(makeWinningEntry(entry, lottery, plays.direct.name, number, 2, plays.direct.prize / plays.direct.base, results.length));
      if (drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
        const play = drawSet.size === 2 ? plays.group3 : plays.group6;
        results.push(makeWinningEntry(entry, lottery, play.name, number, 2, play.prize / play.base, results.length));
      }
    }
    return results;
  }
  const sharedRows = parseScopedRowsWithSharedRates(entry.original);
  if (sharedRows?.incomplete) return [];
  if (sharedRows && /^\d{3}$/.test(draw)) {
    const results = [];
    const drawSet = new Set(draw);
    const sortedDraw = [...draw].sort().join('');
    for (const [index, part] of sharedRows.parts.entries()) {
      const targets = lotteryTargets(part.lottery);
      if (!targets.includes(lottery)) continue;
      if (part.original) {
        const marker = /^(福彩体彩|福体|福彩|体彩|排列三|排三|3\s*[Dd]|[福褔体體排])\s*/i;
        const scopedEntry = { ...entry, original: `${lottery} ${part.original.replace(marker, '')}`, lotteries: [lottery], amount: part.amount / targets.length };
        results.push(...scanEntryForDraw(scopedEntry, lottery, draw).map(win => ({ ...win, id: `${win.id}-shared-${index}` })));
        continue;
      }
      for (const number of part.numbers) {
        if (part.direct > 0 && number === draw) results.push(makeWinningEntry(entry, lottery, plays.direct.name, number, part.direct, plays.direct.prize / plays.direct.base, results.length));
        if (part.group > 0 && drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
          const play = drawSet.size === 2 ? plays.group3 : plays.group6;
          results.push(makeWinningEntry(entry, lottery, play.name, number, part.group, play.prize / play.base, results.length));
        }
      }
    }
    return results;
  }
  const trailingBasicLists = parseTrailingBasicLotteryLists(entry.original);
  if (trailingBasicLists?.incomplete) return [];
  if (trailingBasicLists && /^\d{3}$/.test(draw)) {
    const results = [];
    const drawSet = new Set(draw);
    const sortedDraw = [...draw].sort().join('');
    for (const part of trailingBasicLists.parts) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const number of part.numbers) {
        if (part.direct > 0 && number === draw) results.push(makeWinningEntry(entry, lottery, plays.direct.name, number, part.direct, plays.direct.prize / plays.direct.base, results.length));
        if (part.group > 0 && drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
          const play = drawSet.size === 2 ? plays.group3 : plays.group6;
          results.push(makeWinningEntry(entry, lottery, play.name, number, part.group, play.prize / play.base, results.length));
        }
      }
    }
    return results;
  }
  if (!entryLotteryTargets(entry).includes(lottery) || !/^\d{3}$/.test(draw)) return [];
  const lotterySections = parseExplicitLotterySections(entry.original || '');
  if (lotterySections && !parseScopedDanAndGroupAmounts(text)) {
    return lotterySections.flatMap((section, index) => {
      if (!lotteryTargets(section.lottery).includes(lottery)) return [];
      const targets = lotteryTargets(section.lottery);
      const scopedEntry = { ...entry, original: `${lottery} ${section.original.slice(section.lottery.length)}`, amount: section.amount / targets.length, lotteries: [lottery] };
      return scanEntryForDraw(scopedEntry, lottery, draw).map(win => ({ ...win, id: `${win.id}-section-${index}` }));
    });
  }
  const wins = [];
  const drawDigits = draw.split('');
  const drawSet = new Set(drawDigits);
  const sortedDraw = [...drawDigits].sort().join('');
  const structuredDanTuo = calculateStructuredDanTuo(entry.original, '');
  if (structuredDanTuo?.confident && structuredDanTuo.danTuoParts) {
    return settleDanTuoParts(entry, lottery, draw, structuredDanTuo.danTuoParts);
  }
  const categoryBet = parseSumCategoryBet(entry.original);
  if (categoryBet) {
    const play = plays.sumCategory;
    if (hitsSumCategory(draw, categoryBet.category)) {
      wins.push(makeWinningEntry(entry, lottery, play.name, `和值${categoryBet.category}`, categoryBet.stake, play.prize / play.base, wins.length));
    }
    return wins;
  }
  const bareSum = parseBareSingleSumMoney(entry.original);
  if (bareSum) {
    if (drawDigits.reduce((total, digit) => total + Number(digit), 0) === bareSum.sum && plays.sum.prizes[bareSum.sum]) {
      wins.push(makeWinningEntry(entry, lottery, '和值', String(bareSum.sum), bareSum.stake, plays.sum.prizes[bareSum.sum] / plays.sum.base, wins.length));
    }
    return wins;
  }
  const flyPicks = parseStandaloneFlyPicks(entry.original);
  if (flyPicks) {
    for (const pair of flyPicks.pairs) {
      if ([...pair].every(digit => drawDigits.includes(digit))) wins.push(makeWinningEntry(entry, lottery, plays.doubleFly.name, pair, flyPicks.stake, plays.doubleFly.prize / plays.doubleFly.base, wins.length));
    }
    return wins;
  }
  const multiGroupStakes = parseStandaloneMultiGroupStakes(entry.original)
    || parseBareMultiGroupMoneyBet(normalizeBetAliases(entry.original));
  if (multiGroupStakes) {
    for (const selection of multiGroupStakes.selections) {
      const digits = [...new Set(selection)];
      for (const rate of multiGroupStakes.rates) {
        const group3 = rate.label === '组三';
        const isSingle = selection.length === 3 && digits.length === (group3 ? 2 : 3);
        if (isSingle) {
          if ([...selection].sort().join('') === sortedDraw) {
            const play = group3 ? plays.group3 : plays.group6;
            wins.push(makeWinningEntry(entry, lottery, play.name, selection, rate.stake, play.prize / play.base, wins.length));
          }
          continue;
        }
        if (digits.length < (group3 ? 2 : 3)) continue;
        const play = group3 ? plays.group3Multi : plays.group6Multi;
        if (drawSet.size === (group3 ? 2 : 3) && drawDigits.every(digit => digits.includes(digit)) && play.prizeBySize[digits.length]) {
          wins.push(makeWinningEntry(entry, lottery, `${digits.length}码${rate.label}`, selection, rate.stake, play.prizeBySize[digits.length] / play.base, wins.length));
        }
      }
    }
    return wins;
  }
  const itemizedWildcardPosition = calculateItemizedWildcardPosition(entry.original);
  if (itemizedWildcardPosition) {
    return itemizedWildcardPosition.parts.flatMap((part, index) =>
      scanEntryForDraw({ ...entry, original: part.original, amount: part.amount }, lottery, draw)
        .map(win => ({ ...win, id: `${win.id}-itemized-position-${index}` })));
  }
  const wildcardPicks = parseWildcardPositionPicks(entry.original);
  if (wildcardPicks) {
    for (const code of wildcardPicks.codes) {
      if ([...code].every((digit, index) => digit === 'X' || digit === draw[index])) {
        const play = [...code].filter(digit => digit === 'X').length === 1 ? plays.pos2 : plays.pos1;
        wins.push(makeWinningEntry(entry, lottery, play.name, code, wildcardPicks.stake, play.prize / play.base, wins.length));
      }
    }
    return wins;
  }
  const scopedHeaders = parsePrefixedBasicTrailingRates(String(entry.original || '')) || parseScopedBasicHeaderLists(String(entry.original || ''));
  if (scopedHeaders) {
    for (const part of scopedHeaders.parts) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const number of part.numbers) {
        if (part.direct > 0 && number === draw) wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, part.direct, plays.direct.prize / plays.direct.base, wins.length));
        if (part.group > 0 && drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
          const play = drawSet.size === 2 ? plays.group3 : plays.group6;
          wins.push(makeWinningEntry(entry, lottery, play.name, number, part.group, play.prize / play.base, wins.length));
        }
      }
    }
    return wins;
  }
  const completeGroupMoneyBlocks = parseCompleteGroupMoneyBlocks(String(entry.original || ''));
  if (completeGroupMoneyBlocks) {
    for (const part of completeGroupMoneyBlocks.parts) {
      if (part.type === 'basic') {
        for (const number of part.numbers) {
          if (number === draw) wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, part.direct, plays.direct.prize / plays.direct.base, wins.length));
          if (drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
            const play = drawSet.size === 2 ? plays.group3 : plays.group6;
            wins.push(makeWinningEntry(entry, lottery, play.name, number, part.group, play.prize / play.base, wins.length));
          }
        }
      } else if (part.type === 'rotor') {
        for (const number of part.numbers) if ([...number].sort().join('') === sortedDraw) wins.push(makeWinningEntry(entry, lottery, '转圈直选', number, part.stake, plays.direct.prize / plays.direct.base, wins.length));
      } else {
        const digits = [...new Set(part.selection)];
        for (const rate of part.rates) {
          const group3 = rate.label === '组三', play = group3 ? plays.group3Multi : plays.group6Multi;
          if (drawSet.size === (group3 ? 2 : 3) && drawDigits.every(digit => digits.includes(digit)) && play.prizeBySize[digits.length]) wins.push(makeWinningEntry(entry, lottery, `${digits.length}码${rate.label}`, part.selection, rate.stake, play.prizeBySize[digits.length] / play.base, wins.length));
        }
      }
    }
    return wins;
  }
  const implicitRotor = calculateImplicitRotorDirectBet(entry.original, '', lotteryTargets(entry.original).length);
  if (implicitRotor?.confident && implicitRotor.rotorParts) {
    for (const part of implicitRotor.rotorParts) {
      if (part.targets.includes(lottery) && threePositionPermutations(part.digits).has(draw)) {
        wins.push(makeWinningEntry(entry, lottery, '全倒直选', part.digits, part.times * 2, plays.direct.prize / plays.direct.base, wins.length));
      }
    }
    return wins;
  }
  const sharedTailGroupAmount = parseSharedTailGroupAmount(String(entry.original || ''));
  if (sharedTailGroupAmount) {
    const play = sharedTailGroupAmount.group3 ? plays.group3Multi : plays.group6Multi;
    for (const part of sharedTailGroupAmount.parts) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const selection of part.selections) {
        const unique = [...new Set(selection)];
        if (drawSet.size === (sharedTailGroupAmount.group3 ? 2 : 3) && drawDigits.every(digit => unique.includes(digit)) && play.prizeBySize[unique.length]) wins.push(makeWinningEntry(entry, lottery, `${unique.length}码${sharedTailGroupAmount.group3 ? '组三' : '组六'}`, selection, sharedTailGroupAmount.stake, play.prizeBySize[unique.length] / play.base, wins.length));
      }
    }
    return wins;
  }
  const sharedTwoCodeRows = parseSharedTwoCodeRows(String(entry.original || ''));
  if (sharedTwoCodeRows?.play === '组六') {
    if (!lotteryTargets(sharedTwoCodeRows.lottery).includes(lottery)) return [];
    for (const pair of sharedTwoCodeRows.selections) {
      if ([...pair].every(digit => drawDigits.includes(digit))) {
        const play = plays.doubleFly;
        wins.push(makeWinningEntry(entry, lottery, play.name, pair, sharedTwoCodeRows.stake, play.prize / play.base, wins.length));
      }
    }
    return wins;
  }
  if (sharedTwoCodeRows && sharedTwoCodeRows.play === '组三') {
    if (!lotteryTargets(sharedTwoCodeRows.lottery).includes(lottery)) return [];
    for (const pair of sharedTwoCodeRows.selections) if (drawSet.size === 2 && drawDigits.every(digit => pair.includes(digit))) wins.push(makeWinningEntry(entry, lottery, '两码组三', pair, sharedTwoCodeRows.stake, plays.group3Multi.prizeBySize[2] / plays.group3Multi.base, wins.length));
    return wins;
  }
  const twoCodeGroup3Order = parseTwoCodeGroup3Order(String(entry.original || ''));
  if (twoCodeGroup3Order) {
    for (const pair of twoCodeGroup3Order.selections) if (drawSet.size === 2 && drawDigits.every(digit => pair.includes(digit))) wins.push(makeWinningEntry(entry, lottery, '两码组三', pair, twoCodeGroup3Order.stake, plays.group3Multi.prizeBySize[2] / plays.group3Multi.base, wins.length));
    return wins;
  }
  const scopedDanAndGroups = parseScopedDanAndGroupAmounts(text);
  if (scopedDanAndGroups) {
    for (const part of scopedDanAndGroups) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const selection of part.selections) {
        const unique = [...new Set(selection)];
        const play = part.type === 'dan' ? plays.singleDigit : part.type === 'group3' ? plays.group3Multi : plays.group6Multi;
        const hit = part.type === 'dan' ? drawDigits.includes(selection)
          : drawSet.size === (part.type === 'group3' ? 2 : 3) && drawDigits.every(digit => unique.includes(digit));
        const prize = part.type === 'dan' ? play.prize : play.prizeBySize[unique.length];
        if (hit && prize) wins.push(makeWinningEntry(entry, lottery, part.type === 'dan' ? play.name : `${unique.length}码${part.type === 'group3' ? '组三' : '组六'}`, selection, part.stake, prize / play.base, wins.length));
      }
    }
    return wins;
  }
  const namedLeopardSingles = parseNamedLeopardSingles(text);
  if (namedLeopardSingles) {
    for (const number of namedLeopardSingles.numbers) if (number === draw) wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, namedLeopardSingles.stake, plays.direct.prize / plays.direct.base, wins.length));
    return wins;
  }
  const leadingPriceSubtotal = parseLeadingSinglePriceWithSubtotal(String(entry.original || ''));
  if (leadingPriceSubtotal) {
    for (const number of leadingPriceSubtotal.numbers) {
      const hit = leadingPriceSubtotal.group ? drawSet.size > 1 && [...number].sort().join('') === sortedDraw : number === draw;
      if (!hit) continue;
      const play = leadingPriceSubtotal.group ? (drawSet.size === 2 ? plays.group3 : plays.group6) : plays.direct;
      wins.push(makeWinningEntry(entry, lottery, play.name, number, leadingPriceSubtotal.unitPrice, play.prize / play.base, wins.length));
    }
    return wins;
  }
  const sharedDirectGroupRates = parseSharedDirectGroupRates(String(entry.original || ''));
  if (sharedDirectGroupRates) {
    for (const number of sharedDirectGroupRates.numbers) {
      if (number === draw) wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, sharedDirectGroupRates.direct, plays.direct.prize / plays.direct.base, wins.length));
      if (drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
        const play = drawSet.size === 2 ? plays.group3 : plays.group6;
        wins.push(makeWinningEntry(entry, lottery, play.name, number, sharedDirectGroupRates.group, play.prize / play.base, wins.length));
      }
    }
    return wins;
  }
  const adjacentNumberPlays = parseAdjacentNumberPlaySegments(String(entry.original || ''));
  if (adjacentNumberPlays) {
    for (const part of adjacentNumberPlays) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const number of part.numbers) {
        if (part.direct && number === draw) wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, part.direct, plays.direct.prize / plays.direct.base, wins.length));
        if (part.group && drawSet.size > 1 && [...number].sort().join('') === sortedDraw) {
          const play = drawSet.size === 2 ? plays.group3 : plays.group6;
          wins.push(makeWinningEntry(entry, lottery, play.name, number, part.group, play.prize / play.base, wins.length));
        }
      }
    }
    return wins;
  }
  const threePositionTrailingMoney = parseThreePositionTrailingMoney(text);
  if (threePositionTrailingMoney) {
    if (threePositionTrailingMoney.positions.every(position => position.digits.includes(drawDigits[position.index]))) {
      const copies = threePositionTrailingMoney.positions.reduce((total, position) => total * [...position.digits].filter(digit => digit === drawDigits[position.index]).length, 1);
      wins.push(makeWinningEntry(entry, lottery, '定位直选', draw, threePositionTrailingMoney.stake * copies, plays.direct.prize / plays.direct.base, 0));
    }
    return wins;
  }
  const defaultGroup3ListMoney = parseDefaultGroup3ListMoney(text);
  if (defaultGroup3ListMoney) {
    for (const selection of defaultGroup3ListMoney.selections) {
      const unique = [...new Set(selection)];
      const prize = plays.group3Multi.prizeBySize[unique.length];
      if (prize && drawSet.size === 2 && drawDigits.every(digit => unique.includes(digit))) {
        wins.push(makeWinningEntry(entry, lottery, `${unique.length}码组三`, selection, defaultGroup3ListMoney.stake, prize / plays.group3Multi.base, wins.length));
      }
    }
    return wins;
  }
  const sharedMixedGroups = parseSharedMixedGroupRates(text);
  if (sharedMixedGroups) {
    for (const part of sharedMixedGroups.parts) {
      if (!lotteryTargets(part.lottery).includes(lottery)) continue;
      for (const selection of part.selection.match(/\d{4,10}/g) || []) {
        const unique = [...new Set(selection)];
        for (const rate of sharedMixedGroups.rates) {
          const group3 = rate.label === '组三';
          const play = plays[group3 ? 'group3Multi' : 'group6Multi'];
          const prize = play.prizeBySize[unique.length];
          if (prize && drawSet.size === (group3 ? 2 : 3) && drawDigits.every(digit => unique.includes(digit))) {
            wins.push(makeWinningEntry(entry, lottery, `${unique.length}码${rate.label}`, selection, rate.stake, prize / play.base, wins.length));
          }
        }
      }
    }
    return wins;
  }
  const sharedSingleAndGroup3 = parseSharedSingleAndGroup3(String(entry.original || '')) || parseSharedSingleAndGroup3(text);
  if (sharedSingleAndGroup3) {
    for (const number of sharedSingleAndGroup3.numbers) {
      if (number === draw && sharedSingleAndGroup3.directStake > 0) {
        wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, sharedSingleAndGroup3.directStake, plays.direct.prize / plays.direct.base, wins.length));
      }
      if (drawSet.size === 3 && [...number].sort().join('') === sortedDraw) {
        wins.push(makeWinningEntry(entry, lottery, plays.group6.name, number, sharedSingleAndGroup3.groupStake, plays.group6.prize / plays.group6.base, wins.length));
      } else if (drawSet.size === 2 && drawDigits.every(digit => number.includes(digit))) {
        wins.push(makeWinningEntry(entry, lottery, '三码组三', number, sharedSingleAndGroup3.group3Stake, plays.group3Multi.prizeBySize[3] / plays.group3Multi.base, wins.length));
      }
    }
    return wins;
  }
  const compoundSelections = parseCompoundSelectionBasis(text);
  if (compoundSelections) {
    for (const selection of compoundSelections) {
      let play;
      let multiplier;
      let hit = false;
      if (selection.rotor) {
        hit = [...selection.selection].sort().join('') === sortedDraw;
        play = '全倒直选';
        multiplier = plays.direct.prize / plays.direct.base;
      } else if (selection.label === '组三' && selection.unique === 2) {
        hit = [...selection.selection].sort().join('') === sortedDraw;
        play = plays.group3.name;
        multiplier = plays.group3.prize / plays.group3.base;
      } else {
        const group3 = selection.label === '组三';
        hit = (!group3 || drawSet.size === 2) && drawDigits.every(digit => selection.selection.includes(digit));
        const compoundPlay = group3 ? plays.group3Multi : plays.directMulti;
        play = `${selection.unique}码${compoundPlay.name}`;
        multiplier = compoundPlay.prizeBySize[selection.unique] / compoundPlay.base;
      }
      if (hit && Number.isFinite(multiplier)) wins.push(makeWinningEntry(entry, lottery, play, selection.selection, selection.stake, multiplier, wins.length));
    }
    return wins;
  }
  const threeDigitNumbers = extractThreeDigitNumbers(text.replace(/(?:胆\s*)?\d+\s*拖\s*\d+/g, ' '));
  const both = hasExplicitDirectAndGroup(text);
  const wantsDirect = both || /直选|直|单挑|\d单/.test(text);
  const wantsGroup = both || /组选|组六|组三|\d组|组\s*(?:\d|[一二两三四五六七八九十])|一组|两组|三组|四组|五组/.test(text);
  const directStake = playStake(text, 'direct');
  const groupStake = playStake(text, 'group');
  let winIndex = 0;

  for (const number of threeDigitNumbers) {
    if (wantsDirect && number === draw) {
      wins.push(makeWinningEntry(entry, lottery, plays.direct.name, number, directStake, plays.direct.prize / plays.direct.base, winIndex++));
    }
    if (wantsGroup && [...number].sort().join('') === sortedDraw && drawSet.size > 1) {
      const explicitGroup3 = /组三/.test(text) && !/组六/.test(text);
      const explicitGroup6 = /组六/.test(text) && !/组三/.test(text);
      if ((!explicitGroup3 || drawSet.size === 2) && (!explicitGroup6 || drawSet.size === 3)) {
        const group3 = drawSet.size === 2;
        const groupPlay = group3 ? plays.group3 : plays.group6;
        wins.push(makeWinningEntry(entry, lottery, groupPlay.name, number, groupStake, groupPlay.prize / groupPlay.base, winIndex++));
      }
    }
  }

  const group6Sets = extractMultiSets(text, '组六');
  for (const digits of group6Sets) {
    const unique = [...new Set(digits)];
    if (drawSet.size === 3 && drawDigits.every(digit => unique.includes(digit)) && plays.group6Multi.prizeBySize[unique.length]) {
      const stake = specialStake(text, 10, entry, group6Sets.length);
      wins.push(makeWinningEntry(entry, lottery, `${unique.length}码组六`, digits, stake, plays.group6Multi.prizeBySize[unique.length] / 10, winIndex++));
    }
  }

  const group3Sets = extractMultiSets(text, '组三');
  for (const digits of group3Sets) {
    const unique = [...new Set(digits)];
    if (drawSet.size === 2 && drawDigits.every(digit => unique.includes(digit)) && plays.group3Multi.prizeBySize[unique.length]) {
      const stake = specialStake(text, 10, entry, group3Sets.length);
      wins.push(makeWinningEntry(entry, lottery, `${unique.length}码组三`, digits, stake, plays.group3Multi.prizeBySize[unique.length] / 10, winIndex++));
    }
  }

  if (/(独胆|毒|扣)/.test(text) || /胆\s*\d+(?!\s*(?:拖|粘边赖))/.test(text)) {
    const after = text.match(/(?:独胆|毒|扣|胆)\s*([0-9](?:[、，,.。/\-]?[0-9])*)/);
    const before = text.match(/([0-9](?:[、，,.。/\-][0-9])*)\s*(?:独胆|毒|扣|胆)/);
    const digits = (after?.[1] || before?.[1] || '').replace(/\D/g, '').split('').filter(Boolean);
    const stake = specialStake(text, 10, entry, digits.length);
    digits.forEach(digit => {
      if (drawDigits.includes(digit)) wins.push(makeWinningEntry(entry, lottery, plays.singleDigit.name, digit, stake, plays.singleDigit.prize / plays.singleDigit.base, winIndex++));
    });
  }

  if (/双飞/.test(text)) {
    const pairs = text.match(/(?<!\d)\d{2}(?!\d)/g) || [];
    const stake = specialStake(text, 10, entry, pairs.length);
    pairs.forEach(pair => {
      if ([...pair].every(digit => drawDigits.includes(digit))) wins.push(makeWinningEntry(entry, lottery, plays.doubleFly.name, pair, stake, plays.doubleFly.prize / plays.doubleFly.base, winIndex++));
    });
  }

  if (/对子/.test(text) && drawSet.size < 3) {
    const repeated = drawDigits.find((digit, index) => drawDigits.indexOf(digit) !== index);
    const selected = extractPairSelections(text);
    const stake = rateFromText(text) ?? multiplierStake(text, 10) ?? explicitMoney(text) ?? specialStake(text, 10, entry, selected.length);
    selected.forEach(value => {
      if (value.includes(repeated)) wins.push(makeWinningEntry(entry, lottery, plays.pair.name, value, stake, plays.pair.prize / plays.pair.base, winIndex++));
    });
  }

  const positionIndexes = { 百: 0, 百位: 0, 十: 1, 十位: 1, 个: 2, 个位: 2 };
  const positionBets = [...text.matchAll(/(百位?|十位?|个位?)\s*[:：]?\s*(\d+)/g)]
    .filter(match => !(/^[百十个]$/.test(match[1])
      && /^\s*(?:毛|角|元|米|块)/.test(text.slice(match.index + match[0].length))))
    .map(match => ({
      label: match[1],
      index: positionIndexes[match[1]],
      digits: [...new Set(match[2].split(''))],
      end: match.index + match[0].length
    }));
  const hasDuplicatePosition = positionBets.length !== new Set(positionBets.map(bet => bet.index)).size;
  const explicitTwoPosition = /(?:两码定位|二码定位|2码定位|[二两2]定(?:码)?)/.test(text);
  if (!hasDuplicatePosition && positionBets.length === 2 && explicitTwoPosition) {
    const stake = specialStake(text, plays.pos2.base, entry, 1);
    if (positionBets.every(bet => bet.digits.includes(drawDigits[bet.index]))) {
      const hit = positionBets.map(bet => `${bet.label}${drawDigits[bet.index]}`).join('、');
      wins.push(makeWinningEntry(entry, lottery, plays.pos2.name, hit, stake,
        plays.pos2.prize / plays.pos2.base, winIndex++));
    }
  } else if (!hasDuplicatePosition && positionBets.length > 0 && positionBets.length <= 2) {
    for (const bet of positionBets) {
      const stake = positionStake(text, bet, plays.pos1.base, entry);
      bet.digits.filter(digit => drawDigits[bet.index] === digit).forEach(digit => {
        wins.push(makeWinningEntry(entry, lottery, plays.pos1.name, `${bet.label}${digit}`, stake,
          plays.pos1.prize / plays.pos1.base, winIndex++));
      });
    }
  }

  if (/跨度|\d跨/.test(text)) {
    const actualSpan = Math.max(...drawDigits.map(Number)) - Math.min(...drawDigits.map(Number));
    const spans = [...text.matchAll(/(\d)\s*跨|跨度\s*(\d)/g)].map(match => Number(match[1] ?? match[2]));
    const stake = specialStake(text, 10, entry, spans.length);
    spans.forEach(span => {
      if (span === actualSpan) wins.push(makeWinningEntry(entry, lottery, '跨度', String(span), stake, plays.span.prizes[span] / 10, winIndex++));
    });
  }

  if (/(?:打包\s*组三|组三\s*全包|全包\s*组三)/.test(text) && drawSet.size === 2) {
    const welfareFullPack = isWelfareGroup3FullPack(text, lottery);
    const base = welfareFullPack ? plays.group3Multi.base : plays.group3Pack.base;
    const prize = welfareFullPack ? plays.group3Multi.prizeBySize[10] : plays.group3Pack.prize;
    const stake = specialStake(text, base, entry, 1);
    wins.push(makeWinningEntry(entry, lottery, welfareFullPack ? '组三复式全包' : plays.group3Pack.name, draw, stake, prize / base, winIndex++));
  }

  if (/和值/.test(text)) {
    const actualSum = drawDigits.map(Number).reduce((total, value) => total + value, 0);
    const selectedSums = [...text.matchAll(/(\d{1,2})\s*和值|和值\s*(\d{1,2})/g)]
      .map(match => Number(match[1] ?? match[2])).filter(value => value >= 0 && value <= 27);
    if (selectedSums.includes(actualSum)) {
      const pricedSums = [...text.matchAll(/(?<!\d)(\d{1,2})\s*和值\s*(?:各打|各|打了?|记|买)?\s*(\d+(?:\.\d+)?)\s*(倍|元|米|块|毛|角)/g)];
      const pricedHits = pricedSums.filter(match => Number(match[1]) === actualSum);
      const stakes = pricedHits.length
        ? pricedHits.map(match => Number(match[2]) * (match[3] === '倍' ? plays.sum.base : /毛|角/.test(match[3]) ? 0.1 : 1))
        : [specialStake(text, plays.sum.base, entry, selectedSums.length)];
      for (const stake of stakes) {
        wins.push(makeWinningEntry(entry, lottery, '和值', String(actualSum), stake, plays.sum.prizes[actualSum] / plays.sum.base, winIndex++));
      }
    }
  }

  if ((/豹子全包/.test(text) || (/豹子\s*各/.test(text) && !/(?<!\d)([0-9])\1\1(?!\d)/.test(text))) && drawSet.size === 1) {
    const packSegment = text.match(/豹子(?:全包)?\s*(?:各(?:打)?|打|记|买)?\s*(?:[零〇一二两三四五六七八九十百]+|\d+(?:\.\d+)?)\s*(?:倍|毛|角|元|米|块)/);
    const packAmount = packSegment && calculateSumOrLeopardBet(packSegment[0], '', 1);
    const stake = packAmount?.confident ? packAmount.amount : specialStake(text, 10, entry, 1);
    wins.push(makeWinningEntry(entry, lottery, plays.leopardPack.name, draw, stake, plays.leopardPack.prize / plays.leopardPack.base, winIndex++));
  }

  if (lottery === '体彩' && /转一?圈/.test(text)) {
    const setMatch = text.match(/转一?圈[^\d]{0,8}(\d{2,10})|(?<!\d)(\d{2,10})(?!\d)[^\d]{0,8}转一?圈/);
    const circleDigits = [...new Set((setMatch?.[1] || setMatch?.[2] || '').split('').filter(Boolean))];
    const circlePlay = /组三/.test(text) ? plays.circle3 : plays.circle6;
    const correctType = /组三/.test(text) ? drawSet.size === 2 : drawSet.size === 3;
    const circleBase = circlePlay.baseBySize[circleDigits.length];
    if (correctType && circleBase && drawDigits.every(digit => circleDigits.includes(digit))) {
      const stake = specialStake(text, circleBase, entry, 1);
      wins.push(makeWinningEntry(entry, lottery, circlePlay.name, circleDigits.join(''), stake, circlePlay.prize / circleBase, winIndex++));
    }
  }

  if (/(?:胆\s*)?\d+\s*拖\s*\d+/.test(text)) {
    const danMatch = text.match(/(?:胆\s*)?(\d+)\s*拖\s*(\d+)/);
    const danDigits = [...new Set((danMatch?.[1] || '').split(''))];
    const dragDigits = [...new Set((danMatch?.[2] || '').split(''))];
    const allDigits = [...new Set([...danDigits, ...dragDigits])];
    const danPlay = /组三/.test(text) ? plays.group3Dan : plays.group6Dan;
    const correctType = /组三/.test(text) ? drawSet.size === 2 : drawSet.size === 3;
    const payout = danPlay.prizeBySize[allDigits.length];
    const matched = correctType && danDigits.every(digit => drawDigits.includes(digit)) &&
      drawDigits.every(digit => danDigits.includes(digit) || dragDigits.includes(digit));
    if (matched && payout) {
      const stake = specialStake(text, 10, entry, 1);
      wins.push(makeWinningEntry(entry, lottery, danPlay.name, `胆${danDigits.join('')}拖${dragDigits.join('')}`, stake, payout / 10, winIndex++));
    }
  }

  const sharedStickyDigits = text.match(/([0-9]{1,7})\s*[沾粘]边(?:赖)?/)?.[1]
    || text.match(/[沾粘]边(?:赖)?\s*(?:胆)?\s*([0-9]{1,7})/)?.[1];
  const stickyType = sharedStickyDigits && /组三/.test(text) && !/组六/.test(text) ? 'sticky3'
    : sharedStickyDigits && /组六/.test(text) && !/组三/.test(text) ? 'sticky6'
      : /粘边赖组三/.test(text) ? 'sticky3' : /粘边赖组六/.test(text) ? 'sticky6' : '';
  if (stickyType) {
    const selectedMatch = text.match(/(?:胆|组三|组六)\s*([0-9]+)/);
    const selectedDigits = [...new Set((sharedStickyDigits || selectedMatch?.[1] || '').split('').filter(Boolean))];
    const stickyPlay = plays[stickyType];
    const correctType = stickyType === 'sticky6' ? drawSet.size === 3 : drawSet.size === 2;
    const stickyBase = stickyPlay.baseByCount[selectedDigits.length];
    if (correctType && stickyBase) {
      selectedDigits.filter(digit => drawDigits.includes(digit)).forEach(digit => {
        const stake = specialStake(text, stickyBase, entry, selectedDigits.length);
        wins.push(makeWinningEntry(entry, lottery, stickyPlay.name, `胆${digit}`, stake, stickyPlay.prize / stickyBase, winIndex++));
      });
    }
  }
  return wins;
}

async function rebuildWinningEntriesResponsive(draws, onProgress = () => {}) {
  const batchId = selectedWinningBatchId();
  const snapshot = entriesForBetBatch(batchId);
  const revision = betEntriesRevision;
  const source = betEntries;
  const unchanged = () => betEntries === source && betEntriesRevision === revision
    && selectedWinningBatchId() === batchId
    && $('welfareDraw').value.replace(/\D/g, '').slice(0, 3) === draws.福彩
    && $('sportsDraw').value.replace(/\D/g, '').slice(0, 3) === draws.体彩;
  const automaticEntries = [];
  const yieldPage = () => new Promise(resolve => setTimeout(resolve, 0));
  onProgress(0, snapshot.length);
  await yieldPage();
  let lastYield = Date.now();
  for (const [index, entry] of snapshot.entries()) {
    if (!unchanged()) return null;
    if (draws.福彩) automaticEntries.push(...scanEntryForDraw(entry, '福彩', draws.福彩));
    if (draws.体彩) automaticEntries.push(...scanEntryForDraw(entry, '体彩', draws.体彩));
    if (Date.now() - lastYield >= 16 || (index + 1) % 50 === 0) {
      onProgress(index + 1, snapshot.length);
      await yieldPage();
      lastYield = Date.now();
    }
  }
  if (!unchanged()) return null;
  const retainedEntries = entries.filter(entry => winningEntryBatchId(entry) !== batchId
    || !String(entry.id || '').startsWith('auto-win-') || !draws[entry.lottery]);
  saveWinningState([...retainedEntries, ...automaticEntries], {
    ...batchDraws, [batchId]: { ...batchDraws[batchId], ...Object.fromEntries(Object.entries(draws).filter(([, draw]) => draw)) }
  }, draws);
  return automaticEntries.length;
}

function calculateActualNoteCount(text) {
  const directFormula = parseListedDirectPriceFormula(text);
  if (directFormula) return directFormula.numbers.length;
  const normalized = normalizeStatedArithmeticTotals(String(text || ''));
  const source = normalizedSingleBetNumberSource(normalized);
  const unsupported = /复式|复试|转圈|转子|胆拖|拖|定位|(?:百|十|个)\s*[:：]?\s*\d|独胆|胆|双飞|对子|跨度|粘边|全包|和值|[Xx]/.test(normalized)
    || /(?<!\d)\d{4,}(?!\d)/.test(source);
  if (unsupported) return null;
  const count = extractThreeDigitNumbers(String(text || '')).length;
  return count ? count : null;
}

function betNoteCount(entry) {
  if (Number.isFinite(Number(entry.noteCount)) && Number(entry.noteCount) > 0) return Number(entry.noteCount);
  return calculateActualNoteCount(entry.original || '');
}

function updateRawNumberHighlights() {
  const input = $('rawBetText'), overlay = $('rawBetHighlights'), warning = $('rawBetNumberWarning'), wrapper = $('singleRawTextWrapper');
  if (!input || !overlay || !warning || !wrapper) return;
  const text = input.value, matches = findConcatenatedSingleNumbers(text);
  let html = '', cursor = 0;
  for (const item of matches) {
    html += escapeHtml(text.slice(cursor, item.start)) + `<mark>${escapeHtml(item.value)}</mark>`;
    cursor = item.end;
  }
  overlay.innerHTML = matches.length ? html + escapeHtml(text.slice(cursor)) + (text.endsWith('\n') ? '\n' : '') : '';
  overlay.style.width = `${input.clientWidth || 0}px`;
  overlay.scrollTop = input.scrollTop; overlay.scrollLeft = input.scrollLeft;
  wrapper.classList.toggle('has-highlights', matches.length > 0);
  warning.hidden = matches.length === 0;
  warning.textContent = matches.length ? `疑似连写：${matches.map(item => item.suggestion ? `${item.value}（建议核对是否为 ${item.suggestion}）` : item.value).join('；')}。请核对并用空格分开后计算。` : '';
}

function updateActualInputNoteCount() {
  updateRawNumberHighlights();
  const text = $('rawBetText').value.trim();
  const source = normalizedSingleBetNumberSource(text);
  const unsupported = /复式|复试|转圈|转子|胆拖|拖|定位|(?:百|十|个)位?\s*[:：]?\s*\d|独胆|胆|双?飞|对子|跨度|粘边|全包|和值|组三|组六|[Xx]/.test(text)
    || /(?<!\d)\d{4,}(?!\d)/.test(source);
  const count = calculateActualNoteCount(text);
  $('actualNoteCountDisplay').textContent = count == null ? '--' : String(count);
}

function updateBetCheck() {
  updateActualInputNoteCount();
  const amountRaw = $('calculatedBetAmount').value;
  const claimedRaw = $('claimedBetAmount').value;
  const status = $('betCheckStatus');
  $('calculatedAmountDisplay').textContent = amountRaw === '' ? '--' : money(Number(amountRaw));
  $('claimedAmountDisplay').textContent = claimedRaw === '' ? '--' : money(Number(claimedRaw));
  status.className = 'check-status hidden';
  status.textContent = '';
  if (amountRaw === '' || claimedRaw === '') return;
  const diff = Number((Number(claimedRaw) - Number(amountRaw)).toFixed(2));
  if (!diff) return;
  status.className = 'check-status warn';
  status.textContent = `金额不一致：以计算金额${money(Number(amountRaw))}为准，原文${money(Number(claimedRaw))}（原文${diff > 0 ? '多' : '少'}${money(Math.abs(diff))}）`;
}

let lastAutoRecordedText = '';
let rawInputVersion = 0;
let lastAutoRecordedVersion = -1;
let autoClearInputTimer;

function appendCurrentBetRecord({ clearAfter = false, automatic = false } = {}) {
  const original = $('rawBetText').value.trim();
  const amount = $('calculatedBetAmount').value;
  if (!original || amount === '') return false;
  if (automatic && lastAutoRecordedText === original) return false;
  betEntries.push({ id: `bet-custom-${Date.now()}-${betEntries.length}`, record: betEntries.length + 1, original,
    amount: Number(amount), noteCount: calculateActualNoteCount(original), claimed: $('claimedBetAmount').value === '' ? '' : Number($('claimedBetAmount').value),
    lotteries: lotteryTargets(original), batchId: activeBetBatchId, createdAt: new Date().toISOString() });
  if (automatic) {
    lastAutoRecordedText = original;
    lastAutoRecordedVersion = rawInputVersion;
  }
  saveBetEntries(); render();
  const savedRecord = betEntries.length;
  if (clearAfter) {
    $('rawBetText').value = ''; $('calculatedBetAmount').value = ''; $('claimedBetAmount').value = '';
    setPlainParseDetails('尚未试算'); updateBetCheck();
  }
  toast(`已自动记录第${savedRecord}条`);
  return true;
}

function setPlainParseDetails(text) {
  const details = $('parseDetails');
  details.closest('.parse-box')?.classList.remove('needs-attention');
  details.textContent = text;
}

function renderBetParseDetails(result, detectedLotteries, recordMessage = '') {
  const details = $('parseDetails');
  const box = details.closest('.parse-box');
  box?.classList.toggle('needs-attention', !result.confident);
  details.replaceChildren();
  const add = (text, className = '') => {
    const row = document.createElement('div');
    row.textContent = text;
    if (className) row.className = className;
    details.append(row);
  };
  add(result.confident ? '已完成试算' : '无法自动计算，见下方具体原因', result.confident ? 'parse-state-success' : 'parse-state-warning');
  add(`识别彩票：${detectedLotteries.length > 1 ? '福彩 + 体彩' : detectedLotteries[0]}`);
  const amounts = result.calculationAmounts || (result.confident && result.amount !== '' && result.reasons.length === 1
    ? [result.amount] : []);
  if (result.confident && result.amount !== '') {
    const hasClaim = result.claimed !== '' && result.claimed != null;
    const difference = hasClaim ? Number((result.claimed - result.amount).toFixed(2)) : 0;
    add(`计算合计 ${money(result.amount)} 元${hasClaim ? `，原报 ${money(result.claimed)} 元` : ''}`);
    if (amounts.length > 1) {
      add(`${amounts.map(money).join(' + ')} = ${money(result.amount)} 元`, 'parse-calculation-total');
    }
    if (difference) {
      add(`金额不一致，原报${difference > 0 ? '多' : '少'} ${money(Math.abs(difference))} 元`, 'parse-need');
    }
  }
  (result.notices || []).forEach(notice => add(notice));
  result.reasons.forEach((reason, index) => {
    const warning = /不符|不一致/.test(reason);
    if (amounts[index] === undefined) {
      add(reason, warning ? 'parse-need' : '');
      return;
    }
    const row = document.createElement('div');
    row.className = warning ? 'parse-calculation-row parse-calculation-mismatch' : 'parse-calculation-row';
    const explanation = document.createElement('span');
    explanation.textContent = reason;
    if (warning) explanation.className = 'parse-state-warning';
    const subtotal = document.createElement('strong');
    subtotal.className = 'parse-calculation-amount';
    subtotal.textContent = `${money(amounts[index])} 元`;
    row.append(explanation, subtotal);
    details.append(row);
  });
  if (!result.confident) {
    add('需要核对', 'parse-needs-heading');
    const preciseIssues = requiredBetDetails($('rawBetText').value, { includeFallback: false });
    const messages = preciseIssues.length
      ? preciseIssues
      : result.needs || requiredBetDetails($('rawBetText').value);
    messages.forEach(message => add(message, 'parse-need'));
  }
  if (recordMessage) add(recordMessage, 'parse-record-note');
}

function runAutoBetCalculation({ record = false, allowMismatch = false } = {}) {
  const text = $('rawBetText').value.trim();
  if (!text) {
    lastAutoRecordedText = '';
    $('calculatedBetAmount').value = '';
    $('claimedBetAmount').value = '';
    setPlainParseDetails('尚未试算');
    updateBetCheck();
    return;
  }
  const result = autoCalculateBet(text);
  $('calculatedBetAmount').value = result.amount;
  $('claimedBetAmount').value = result.claimed;
  const detectedLotteries = lotteryTargets(text);
  renderBetParseDetails(result, detectedLotteries);
  updateBetCheck();
  const amountMismatch = result.confident && result.amount !== '' && result.claimed !== ''
    && result.claimed != null && Math.round(Number(result.amount) * 100) !== Math.round(Number(result.claimed) * 100);
  if (amountMismatch && !(record && allowMismatch)) {
    renderBetParseDetails(result, detectedLotteries, '金额不一致，未自动记录。核对后可点击“计算并记录”，按计算金额录入并保留原文多/少差额。');
    return;
  }
  if (record && result.confident && result.amount !== '') {
    const recorded = appendCurrentBetRecord({ automatic: true });
    renderBetParseDetails(result, detectedLotteries, recorded
      ? `已记录为第${betEntries.length}条。${amountMismatch ? `按计算金额${money(Number(result.amount))}录入，原金额${money(Number(result.claimed))}，原文${anomalyFor({ amount: result.amount, claimed: result.claimed })}已保留。` : ''}`
      : '本条已在金额总表中。');
    if (recorded) {
      const recordedText = text;
      const recordedVersion = rawInputVersion;
      clearTimeout(autoClearInputTimer);
      autoClearInputTimer = setTimeout(() => {
        if (rawInputVersion !== recordedVersion || $('rawBetText').value.trim() !== recordedText) return;
        $('rawBetText').value = '';
        updateRawNumberHighlights();
        $('actualNoteCountDisplay').textContent = calculateActualNoteCount(recordedText) ?? '--';
        lastAutoRecordedText = '';
      }, ENTRY_CLEAR_DELAY_MS);
    }
  }
}

function renderOdds() {
  const basePrize = key => `${plays[key].base} / ${plays[key].prize}`;
  const cards = [
    ['福彩3D · 基础', [['直选',basePrize('direct')],['组六',basePrize('group6')],['组三',basePrize('group3')],['豹子全包',basePrize('leopardPack')]]],
    ['福彩3D · 特殊玩法', [['独胆','10 / 35'],['双飞','10 / 170'],['对子','10 / 320'],['一码定位','10 / 95'],['二码定位','10 / 950']]],
    ['福彩3D · 组六复式', Object.entries(plays.group6Multi.prizeBySize).map(([n,p]) => [`${n === '10' ? '全包' : `${n}码`}`,`10 / ${p}`])],
    ['福彩3D · 组三复式', Object.entries(plays.group3Multi.prizeBySize).map(([n,p]) => [`${n === '10' ? '全包' : `${n}码`}`,`10 / ${p}`])],
    ['福彩3D · 直选复式', Object.entries(plays.directMulti.prizeBySize).map(([n,p]) => [`${n}码`,`10 / ${p}`])],
    ['福彩3D · 和值', [...Object.entries(plays.sum.prizes).slice(0, 14).map(([n,p]) => [`${n} / ${27 - Number(n)}`,`${plays.sum.base} / ${p}`]), ['大小（0–13 小，14–27 大）',basePrize('sumCategory')], ['单双',basePrize('sumCategory')]]],
    ['体彩排列三 · 跨度', Object.entries(plays.span.prizes).map(([n,p]) => [`跨度${n}`,`10 / ${p}`])],
    ['体彩排列三 · 转圈组六', Object.entries(plays.circle6.baseBySize).map(([n,base]) => [`${n === '10' ? '全包' : `${n}码`}`,`${base} / 1900`])],
    ['体彩排列三 · 转圈组三', Object.entries(plays.circle3.baseBySize).map(([n,base]) => [`${n === '10' ? '全包' : `${n}码`}`,`${base} / 1900`])],
    ['体彩排列三 · 组六胆拖', Object.entries(plays.group6Dan.prizeBySize).map(([n,p]) => [`1胆拖${n}码`,`10 / ${p}`])],
    ['体彩排列三 · 组三胆拖', Object.entries(plays.group3Dan.prizeBySize).map(([n,p]) => [`1胆拖${n}码`,`10 / ${p}`])],
    ['体彩排列三 · 粘边赖组六', Object.entries(plays.sticky6.baseByCount).map(([n,base]) => [`${n}胆组六`,`${base} / 300`])],
    ['体彩排列三 · 粘边赖组三', Object.entries(plays.sticky3.baseByCount).map(([n,base]) => [`${n}胆组三`,`${base} / 600`])],
    ['基础玩法', [['直选','2 → 1900'],['组六','2 → 310'],['组三','2 → 620']]],
    ['特殊玩法', [['独胆','10 → 35'],['双飞','10 → 170'],['对子','10 → 320'],['一码定位','10 → 95'],['二码定位','10 → 950']]],
    ['组六复式', Object.entries(plays.group6Multi.prizeBySize).map(([n,p]) => [`${n}码`,`10 → ${p}`])],
    ['组三复式', Object.entries(plays.group3Multi.prizeBySize).map(([n,p]) => [`${n}码`,`10 → ${p}`])],
    ['跨度', Object.entries(plays.span.prizes).map(([n,p]) => [`跨度${n}`,`10 → ${p}`])],
    ['粘边赖 / 全包', [['粘边赖组六1胆','72 → 300'],['粘边赖组六2胆','128 → 300/每个命中胆'],['组三全包','180 → 600']]]
  ];
  $('oddsGrid').innerHTML = cards.slice(0, 13).map(([title, rows]) => `<article class="odds-card"><h3>${title}</h3><dl>${rows.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></article>`).join('');
}

function toast(text) {
  const el = $('toast'); el.textContent = text; el.classList.add('show');
  clearTimeout(el.timer); el.timer = setTimeout(() => el.classList.remove('show'), 1800);
}

document.querySelectorAll('.tab').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
document.querySelectorAll('.filter').forEach(b => b.onclick = () => {
  currentFilter = b.dataset.filter;
  document.querySelectorAll('.filter').forEach(x => x.classList.toggle('active', x === b));
  render();
});
$('searchInput').oninput = render;
$('betPreviewSearchInput').oninput = renderBetPreview;
$('clearBetPreviewSearch').onclick = () => {
  const search = $('betPreviewSearchInput');
  search.value = '';
  renderBetPreview();
  search.focus();
};
$('betSearchInput').oninput = render;
$('onlyAnomalies').onchange = render;
const winBatchFilter = $('winBatchFilter');
if (winBatchFilter) winBatchFilter.onchange = event => {
  winningBatchFilter = event.target.value;
  render();
};
const batchFilter = $('batchFilter');
if (batchFilter) batchFilter.onchange = event => {
  currentBetBatchFilter = event.target.value;
  render();
};
const entryBatchFilter = $('entryBatchFilter');
if (entryBatchFilter) entryBatchFilter.onchange = event => {
  assignLegacyWinsToBatches();
  if (assignLegacyEntriesToActiveBatch()) saveBetEntries();
  activeBetBatchId = event.target.value;
  localStorage.setItem(ACTIVE_BET_BATCH_KEY, activeBetBatchId);
  currentBetBatchFilter = 'active';
  render();
  toast(`已切换至${batchLabel(activeBetBatchId)}`);
};
$('betPreviewList').onclick = event => {
  const detailButton = event.target.closest('.preview-detail');
  if (detailButton) {
    $('betSearchInput').value = detailButton.dataset.record;
    render();
    switchTab('betLedger');
    return;
  }
  const refundButton = event.target.closest('.preview-refund');
  if (!refundButton) return;
  const refunded = betEntries.find(entry => entry.id === refundButton.dataset.id);
  if (!refunded || refunded.refunded) return;
  if (!confirm(`确定退掉第${refundButton.dataset.record}条投注？\n金额：${money(Number(refunded.amount) || 0)}元\n退单后该记录将删除，无法恢复。`)) return;
  saveWinningState(entries.filter(entry => sourceBetForWinningEntry(entry)?.id !== refunded.id));
  betEntries = betEntries.filter(entry => entry.id !== refunded.id).map((entry, index) => ({ ...entry, record: index + 1 }));
  saveBetEntries();
  render();
  toast('已退单，该记录已删除');
};
$('calculatedBetAmount').oninput = updateBetCheck;
$('claimedBetAmount').oninput = updateBetCheck;
let currentEntryMode = 'auto';
let multiPreview = [];
let multiPreviewBatchId;
let multiCalcTimer;
let multiClearTimer;
let multiPreviewSource = '';
let multiRetryItems = [];
let multiPastePending = false;
const multiRecordedKeys = new Map();

function isChatTimeLine(line) {
  return /^(?:(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2}|今天|昨天)\s+)?(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(line.trim());
}

function isChatSenderLine(line) {
  const value = line.trim();
  return value.length > 0 && value.length <= 40 && !/\d{3}|直选|组选|组六|组三|独胆|双飞|\d+\s*(?:米|元|倍|块|毛|角)/i.test(value);
}

function splitMultiBetMessages(source, lineMode = false) {
  const input = source.replace(/\r\n?/g, '\n').replace(/&#x20;|&nbsp;/gi, ' ').trim();
  if (!input) return [];
  if (lineMode) {
    // A standalone lottery header and shared play enclose one multiline entry.
    const entries = input.match(/^[^\S\n]*(?:福彩体彩|福体|福彩|体彩|排列三|排三|3\s*D|三[地弟D]|[福褔体體])[ \t]*[:：]?[ \t]*\n(?:[ \t]*\d{3}(?:[ \t、，,.。/+＋\-]+\d{3})*[ \t、，,.。/+＋\-]*\n)+[ \t]*(?:各)?(?:一直一组|一单一组|一组一直|一组一单)(?:[ \t]*(?:福彩体彩|福体|福彩|体彩|排列三|排三|3[ \t]*D|[福褔体體排])[ \t]*\d+(?:\.\d+)?[ \t]*(?:元|米|块)?)?[ \t，,。.;；]*$|^[^\n]+/gim) || [];
    return entries.map(body => body.trim()).filter(Boolean).map(body => ({sender: '', time: '', body}));
  }
  const lines = input.split('\n');
  const timed = lines.some(isChatTimeLine);
  let chunks = [];
  if (timed) {
    let current = {sender: '', time: '', body: []};
    const push = () => {
      const body = current.body.join('\n').trim();
      if (body) chunks.push({sender: current.sender, time: current.time, body});
    };
    for (const line of lines) {
      if (isChatTimeLine(line)) {
        let sender = '';
        while (current.body.length && !current.body[current.body.length - 1].trim()) current.body.pop();
        const candidate = current.body[current.body.length - 1] || '';
        if (isChatSenderLine(candidate)) sender = current.body.pop().trim();
        push();
        current = {sender, time: line.trim(), body: []};
      } else current.body.push(line);
    }
    push();
  } else {
    chunks = input.split(/\n[\t \u00a0\u3000]*\n+/).flatMap(block => {
      const rows = block.trim().split('\n').map(row => row.trim()).filter(Boolean);
      // Some mobile clipboards preserve line breaks but drop the blank lines.
      // Split only when every row explicitly starts with its own lottery and is calculable.
      const independent = rows.length > 1 && rows.every(row =>
        /^(?:福彩体彩|福体|福彩|体彩|排列三|排三|[福褔体體排])/.test(row)
        && /(?:元|米|块|毛|角|倍)/.test(row)
        && autoCalculateBet(row).confident);
      return (independent ? rows : [block.trim()]).map(body => ({sender: '', time: '', body}));
    });
  }
  const joined = [];
  for (const chunk of chunks) {
    if (/^(?:共计?|合计|总计|计)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:元|米|块)?\s*$/.test(chunk.body) && joined.length && (!chunk.sender || chunk.sender === joined[joined.length - 1].sender)) {
      joined[joined.length - 1].body += `\n${chunk.body}`;
    } else if (/^(?:福|福彩|体|体彩|排三|排列三|3D|三D)\s*$/i.test(chunk.body)) {
      joined.push({...chunk, prefixOnly: true});
    } else if (joined.length && joined[joined.length - 1].prefixOnly && (!chunk.sender || chunk.sender === joined[joined.length - 1].sender)) {
      const preceding = joined[joined.length - 1];
      preceding.body += `\n${chunk.body}`;
      preceding.prefixOnly = false;
      preceding.sender = chunk.sender || preceding.sender;
      preceding.time = chunk.time || preceding.time;
    } else joined.push(chunk);
  }
  return joined;
}

function multiSourceFingerprint(source) {
  let hash = 2166136261;
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${source.length}-${hash >>> 0}`;
}

function updateMultiBetCalculation(item, body) {
  const result = autoCalculateBet(body);
  const mismatch = result.confident && result.amount !== '' && result.claimed !== '' && result.claimed != null
    && Math.round(Number(result.amount) * 100) !== Math.round(Number(result.claimed) * 100);
  Object.assign(item, { body, result, mismatch, lotteries: lotteryTargets(body),
    selected: !item.recorded && result.confident && result.amount !== '' && !mismatch });
}

function renderMultiBetPreview() {
  const host = $('multiBetResults');
  host.replaceChildren();
  const pending = multiPreview.filter(item => !item.recorded);
  const ready = pending.filter(item => item.result.confident && item.result.amount !== '');
  const blocked = pending.length - ready.length;
  const selected = ready.filter(item => item.selected);
  const selectedTotal = selected.reduce((sum, item) => sum + Number(item.result.amount), 0);
  $('multiBetSummary').textContent = multiPreview.length
    ? `拆出${multiPreview.length}条；可计算${ready.length}条，待人工处理${blocked}条；当前选中${selected.length}条，计算金额合计${money(selectedTotal)}。`
    : '尚未拆分';
  $('recordMultiBets').disabled = selected.length === 0;
  multiPreview.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = `multi-result ${item.recorded ? 'recorded' : !item.result.confident ? 'blocked' : item.mismatch ? 'mismatch' : 'ready'}`;
    const top = document.createElement('div');
    top.className = 'multi-result-top';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = item.selected;
    checkbox.disabled = item.recorded || !item.result.confident || item.result.amount === '';
    checkbox.setAttribute('aria-label', `选择第${index + 1}条`);
    checkbox.onchange = () => { item.selected = checkbox.checked; renderMultiBetPreview(); };
    const heading = document.createElement('div');
    heading.className = 'multi-result-heading';
    const title = document.createElement('strong');
    title.textContent = `第${index + 1}条${item.sender ? ` · ${item.sender}` : ''}${item.time ? ` · ${item.time}` : ''}`;
    const state = document.createElement('span');
    state.textContent = item.recorded ? '已记录' : !item.result.confident ? '需人工处理' : item.mismatch ? '金额不一致' : '可记录';
    heading.append(title, state);
    const calculated = document.createElement('div');
    calculated.className = 'multi-result-calculated';
    const calculatedLabel = document.createElement('span');
    calculatedLabel.textContent = '计算金额';
    const calculatedValue = document.createElement('strong');
    calculatedValue.textContent = item.result.amount === '' ? '--' : money(Number(item.result.amount));
    calculated.append(calculatedLabel, calculatedValue);
    top.append(checkbox, heading, calculated);
    const body = document.createElement('pre');
    body.textContent = item.body;
    const amounts = document.createElement('div');
    amounts.className = 'multi-result-amounts';
    amounts.textContent = `彩票：${item.lotteries.join(' + ')}  ·  原金额：${item.result.claimed === '' || item.result.claimed == null ? '--' : money(Number(item.result.claimed))}${item.mismatch ? `  ·  ${anomalyFor({amount: item.result.amount, claimed: item.result.claimed})}` : ''}`;
    card.append(top, body, amounts);
    if (!item.result.confident) {
      const why = document.createElement('div');
      why.className = 'multi-result-reason';
      why.textContent = (item.result.needs || item.result.reasons || ['无法确认投注玩法或金额']).join('；');
      card.append(why);
    }
    host.append(card);
  });
  renderBetPreview();
}

function scheduleMultiBetCalculation(record) {
  clearTimeout(multiCalcTimer);
  const batchId = activeBetBatchId;
  multiCalcTimer = setTimeout(() => {
    multiPastePending = false;
    if (currentEntryMode === 'multi' && activeBetBatchId === batchId
      && $('multiAutoMode').checked && $('multiBetText').value.trim()) previewMultiBets(record);
  }, record ? 120 : 300);
}
$('multiBetText').oninput = event => {
  clearTimeout(multiClearTimer);
  if (multiRetryItems.length && $('multiBetText').value.trim()) return;
  multiRetryItems = [];
  multiPreview = [];
  renderMultiBetPreview();
  if (!multiPastePending && $('multiAutoMode').checked && $('multiBetText').value.trim()) {
    scheduleMultiBetCalculation(event?.inputType === 'insertFromPaste');
  }
};
$('multiBetText').onpaste = () => {
  if (multiRetryItems.length || !$('multiAutoMode').checked || currentEntryMode !== 'multi') return;
  multiPastePending = true;
  scheduleMultiBetCalculation(true);
};
function previewMultiBets(record = false) {
  clearTimeout(multiCalcTimer);
  multiPastePending = false;
  const source = $('multiBetText').value.trim();
  if (!source) { toast('请先粘贴聊天记录'); return; }
  if (multiRetryItems.length && multiPreviewBatchId === activeBetBatchId) {
    const corrections = multiRetryItems.length === 1 ? [source] : splitMultiBetMessages(source).map(chunk => chunk.body);
    if (corrections.length !== multiRetryItems.length) {
      toast('请按原顺序保留每条待修正内容，用空行分隔');
      return;
    }
    multiRetryItems.forEach((item, index) => updateMultiBetCalculation(item, corrections[index]));
    finishMultiBetPreview(source, record || $('multiAutoMode').checked);
    return;
  }
  const lineMode = $('multiLineMode').checked;
  const chunks = splitMultiBetMessages(source, lineMode);
  const fingerprint = multiSourceFingerprint(`${lineMode ? 'line' : 'chat'}|${source}`);
  multiPreview = chunks.map((chunk, index) => {
    const recordKey = `${activeBetBatchId}|${fingerprint}|${index}|${chunk.body}`;
    const recordId = multiRecordedKeys.get(recordKey);
    const item = { ...chunk, recordKey, recordId, recorded: Boolean(recordId) };
    updateMultiBetCalculation(item, chunk.body);
    return item;
  });
  multiPreviewBatchId = activeBetBatchId;
  finishMultiBetPreview(source, record);
}
function finishMultiBetPreview(source, record) {
  multiRetryItems = multiPreview.filter(item => !item.recorded && (!item.result.confident || item.result.amount === '' || item.mismatch));
  multiPreviewSource = multiRetryItems.length ? multiRetryItems.map(item => item.body).join('\n\n') : source;
  clearTimeout(multiClearTimer);
  if (multiRetryItems.length) $('multiBetText').value = multiPreviewSource;
  else multiClearTimer = setTimeout(() => {
    const input = $('multiBetText');
    if (input.value.trim() === source) input.value = '';
  }, ENTRY_CLEAR_DELAY_MS);
  if (!record || !recordSelectedMultiBets(true)) renderMultiBetPreview();
}
$('parseMultiBets').onclick = () => previewMultiBets();
$('multiAutoMode').checked = localStorage.getItem('lottery-multi-auto-mode') === '1';
$('multiAutoMode').onchange = () => {
  const enabled = $('multiAutoMode').checked;
  localStorage.setItem('lottery-multi-auto-mode', enabled ? '1' : '0');
  clearTimeout(multiCalcTimer);
  multiPastePending = false;
  toast(enabled ? '多条自动计算已开启' : '多条自动计算已关闭');
  if (enabled && $('multiBetText').value.trim()) previewMultiBets(true);
};
function recordSelectedMultiBets(automatic = false) {
  const draft = $('multiBetText').value.trim();
  if (!multiPreview.length || multiPreviewBatchId !== activeBetBatchId || (draft && draft !== multiPreviewSource)) { toast('内容或批次已变化，请重新拆分试算'); return; }
  const chosen = multiPreview.filter(item => item.selected && !item.recorded && item.result.confident && item.result.amount !== '');
  if (!chosen.length) {
    if (!automatic) toast('请先选择可记录的条目');
    return false;
  }
  const nextEntries = betEntries.slice();
  const sourceOrder = new Map(multiPreview.flatMap((item, index) => item.recordId ? [[item.recordId, index]] : []));
  const priorGroup = nextEntries.find(entry => sourceOrder.has(entry.id));
  const multiGroupId = priorGroup?.multiGroupId || priorGroup?.id || `bet-multi-${Date.now()}-${nextEntries.length}`;
  for (const item of chosen) {
    const id = `bet-multi-${Date.now()}-${nextEntries.length}`;
    const entry = {
      id,
      original: item.body,
      amount: Number(item.result.amount),
      noteCount: calculateActualNoteCount(item.body),
      claimed: item.result.claimed === '' || item.result.claimed == null ? '' : Number(item.result.claimed),
      lotteries: item.lotteries,
      batchId: activeBetBatchId,
      createdAt: new Date().toISOString(),
      multiGroupId,
      sender: item.sender,
      messageTime: item.time
    };
    const position = multiPreview.indexOf(item);
    const nextIndex = nextEntries.findIndex(saved => sourceOrder.get(saved.id) > position);
    const previousIndex = nextEntries.findLastIndex(saved => sourceOrder.get(saved.id) < position);
    const insertAt = nextIndex >= 0 ? nextIndex : previousIndex >= 0 ? previousIndex + 1 : nextEntries.length;
    nextEntries.splice(insertAt, 0, entry);
    sourceOrder.set(id, position);
    item.recorded = true;
    item.selected = false;
    item.recordId = id;
    multiRecordedKeys.set(item.recordKey, id);
  }
  betEntries = nextEntries.map((entry, index) => ({ ...entry, record: index + 1 }));
  saveBetEntries();
  if (multiRetryItems.some(item => item.recorded)) {
    multiRetryItems = multiRetryItems.filter(item => !item.recorded);
    multiPreviewSource = multiRetryItems.map(item => item.body).join('\n\n');
    $('multiBetText').value = multiPreviewSource;
  }
  render();
  renderMultiBetPreview();
  toast(`${automatic ? '已自动记录' : '已记录'}${chosen.length}条，未选中及待处理条目仍保留`);
  return true;
}
$('recordMultiBets').onclick = () => recordSelectedMultiBets();
$('clearMultiBets').onclick = () => {
  clearTimeout(multiCalcTimer);
  clearTimeout(multiClearTimer);
  multiPastePending = false;
  $('multiBetText').value = '';
  multiRetryItems = [];
  multiPreview = [];
  multiRecordedKeys.clear();
  renderMultiBetPreview();
};
function setEntryMode(mode) {
  currentEntryMode = mode;
  const automatic = mode === 'auto';
  const manual = mode === 'manual';
  const multiple = mode === 'multi';
  $('autoEntryTab').classList.toggle('active', automatic);
  $('manualEntryTab').classList.toggle('active', manual);
  $('multiEntryTab').classList.toggle('active', multiple);
  $('autoEntryTab').setAttribute('aria-selected', String(automatic));
  $('manualEntryTab').setAttribute('aria-selected', String(manual));
  $('multiEntryTab').setAttribute('aria-selected', String(multiple));
  $('singleRawTextWrapper').classList.toggle('hidden', multiple);
  $('autoEntryPanel').classList.toggle('hidden', !automatic);
  $('entryAutoControl').classList.toggle('hidden', !automatic);
  $('multiAutoControl').classList.toggle('hidden', !multiple);
  $('manualEntryPanel').classList.toggle('hidden', !manual);
  $('multiEntryPanel').classList.toggle('hidden', !multiple);
  $('betCheckStatus').classList.toggle('hidden', multiple);
  $('singleParseBox').classList.toggle('hidden', multiple);
  $('rawBetText').placeholder = automatic ? '把一整条投注原文粘贴到这里' : '填写需要手动记录的投注原文';
  clearTimeout(autoCalcTimer);
  clearTimeout(pasteCalcTimer);
  pastePending = false;
  if (manual) {
    $('calculatedBetAmount').value = '';
    $('claimedBetAmount').value = '';
    setPlainParseDetails('请填写人工计算金额');
    updateBetCheck();
  }
  clearTimeout(multiCalcTimer);
  multiPastePending = false;
  renderBetPreview();
  if (multiple && $('multiAutoMode').checked && $('multiBetText').value.trim() && !multiPreview.length) previewMultiBets();
  if (automatic && $('autoMode').checked && $('rawBetText').value.trim()) runAutoBetCalculation({ record: false });
}
$('autoEntryTab').onclick = () => setEntryMode('auto');
$('manualEntryTab').onclick = () => setEntryMode('manual');
$('multiEntryTab').onclick = () => setEntryMode('multi');
$('autoMode').checked = localStorage.getItem('lottery-auto-mode') === '1';
$('autoMode').onchange = () => {
  localStorage.setItem('lottery-auto-mode', $('autoMode').checked ? '1' : '0');
  toast($('autoMode').checked ? '自动计算已开启' : '自动计算已关闭');
  if ($('autoMode').checked && currentEntryMode === 'auto') runAutoBetCalculation({ record: true });
};
let autoCalcTimer;
let pasteCalcTimer;
let pastePending = false;
$('rawBetText').oninput = event => {
  rawInputVersion += 1;
  $('autoManualBetAmount').value = '';
  updateActualInputNoteCount();
  if (currentEntryMode !== 'auto') return;
  clearTimeout(autoCalcTimer);
  if (pastePending || event.inputType === 'insertFromPaste') return;
  autoCalcTimer = setTimeout(() => runAutoBetCalculation({ record: false }), 300);
};
$('rawBetText').onscroll = () => { const overlay = $('rawBetHighlights'); overlay.scrollTop = $('rawBetText').scrollTop; overlay.scrollLeft = $('rawBetText').scrollLeft; };
$('rawBetText').onpaste = () => {
  if (currentEntryMode !== 'auto') return;
  const input = $('rawBetText');
  if (lastAutoRecordedText && rawInputVersion === lastAutoRecordedVersion
    && input.value.trim() === lastAutoRecordedText) {
    // The browser inserts the next paste after this handler returns.
    clearTimeout(autoClearInputTimer);
    rawInputVersion += 1;
    input.value = '';
    lastAutoRecordedText = '';
  }
  pastePending = true;
  clearTimeout(autoCalcTimer);
  clearTimeout(pasteCalcTimer);
  pasteCalcTimer = setTimeout(() => {
    pastePending = false;
    clearTimeout(autoCalcTimer);
    runAutoBetCalculation({ record: $('autoMode').checked });
  }, 120);
};
$('autoCalculate').onclick = () => {
  const text = $('rawBetText').value.trim();
  if (!text) { toast('请先粘贴投注原文'); return; }
  runAutoBetCalculation({ record: true, allowMismatch: true });
};
let lastCtrlPressAt = 0;
let ctrlPressTimer;
function submitCurrentBetFromCtrl() {
  if (currentEntryMode === 'manual') {
    $('manualRecordBet').click();
    return;
  }
  if (currentEntryMode !== 'auto') return;
  if ($('autoManualBetAmount').value.trim()) {
    recordManualBet({ fromAuto: true });
    return;
  }
  const text = $('rawBetText').value.trim();
  if (!text) { toast('请先填写投注原文'); return; }
  runAutoBetCalculation({ record: true, allowMismatch: true });
}
if (document.addEventListener) {
  document.addEventListener('keydown', event => {
    if (event.key !== 'Control' || event.repeat) return;
    const now = Date.now();
    if (now - lastCtrlPressAt <= 450) {
      clearTimeout(ctrlPressTimer);
      lastCtrlPressAt = 0;
      submitCurrentBetFromCtrl();
    } else {
      lastCtrlPressAt = now;
      clearTimeout(ctrlPressTimer);
      ctrlPressTimer = setTimeout(() => { lastCtrlPressAt = 0; }, 450);
    }
  });
}
let batchDialogMode = 'new';
function openBatchDialog(mode) {
  batchDialogMode = mode;
  const renaming = mode === 'rename';
  $('batchDialogTitle').textContent = renaming ? '重命名当前批次' : '新建批次';
  $('batchDialogSubtitle').textContent = renaming
    ? '名称变更不会影响本批投注记录和金额。'
    : '新投注会录入这个批次，已有批次仍可随时切换继续录入。';
  $('batchDialogConfirm').textContent = renaming ? '确认重命名' : '确认新建';
  $('newBatchName').value = renaming ? (activeBetBatch()?.label || '') : '';
  $('newBatchDialog').showModal();
  setTimeout(() => $('newBatchName').focus(), 0);
}
const newBetBatchButton = $('newBetBatch');
const newBetBatchFromLedgerButton = $('newBetBatchFromLedger');
const renameBetBatchButton = $('renameBetBatch');
const renameBetBatchFromLedgerButton = $('renameBetBatchFromLedger');
const deleteBetBatchButton = $('deleteBetBatch');
if (newBetBatchButton) newBetBatchButton.onclick = () => openBatchDialog('new');
if (newBetBatchFromLedgerButton) newBetBatchFromLedgerButton.onclick = () => openBatchDialog('new');
if (renameBetBatchButton) renameBetBatchButton.onclick = () => openBatchDialog('rename');
if (renameBetBatchFromLedgerButton) renameBetBatchFromLedgerButton.onclick = () => openBatchDialog('rename');
if (deleteBetBatchButton) deleteBetBatchButton.onclick = () => {
  const batch = activeBetBatch();
  if (!batch) { toast('当前批次不存在，请刷新后重试'); return; }
  const summary = batchSummary(batch.id);
  if (!confirm(`确定删除批次“${batch.label}”？\n该批次的${summary.count}条投注记录（合计${money(summary.total)}元）将一并删除，且无法恢复。`)) return;
  const deletedIndex = betBatches.findIndex(item => item.id === batch.id);
  betEntries = betEntries
    .filter(entry => entryBatchId(entry) !== batch.id)
    .map((entry, index) => ({...entry, record: index + 1}));
  betBatches = betBatches.filter(item => item.id !== batch.id);
  const nextBatch = betBatches[deletedIndex] || betBatches[deletedIndex - 1] || createBetBatch();
  activeBetBatchId = nextBatch.id;
  currentBetBatchFilter = 'active';
  localStorage.setItem(ACTIVE_BET_BATCH_KEY, activeBetBatchId);
  saveBetBatches();
  saveBetEntries();
  render();
  toast(`已删除批次“${batch.label}”，并切换至${nextBatch.label}`);
};
if ($('newBatchCancel')) $('newBatchCancel').onclick = () => $('newBatchDialog').close();
if ($('cancelNewBatch')) $('cancelNewBatch').onclick = () => $('newBatchDialog').close();
if ($('newBatchForm')) $('newBatchForm').onsubmit = event => {
  event.preventDefault();
  const name = $('newBatchName').value.trim();
  if (!name) { toast('请填写批次名称'); $('newBatchName').focus(); return; }
  if (batchDialogMode === 'rename') {
    const batch = activeBetBatch();
    if (!batch) { $('newBatchDialog').close(); toast('当前批次不存在，请刷新后重试'); return; }
    batch.label = name;
    saveBetBatches();
    $('newBatchDialog').close();
    render();
    toast(`已将当前批次重命名为${name}`);
    return;
  }
  assignLegacyWinsToBatches();
  const legacyChanged = assignLegacyEntriesToActiveBatch();
  if (legacyChanged) saveBetEntries();
  const nextBatch = createBetBatch(name);
  activeBetBatchId = nextBatch.id;
  localStorage.setItem(ACTIVE_BET_BATCH_KEY, activeBetBatchId);
  currentBetBatchFilter = 'active';
  $('newBatchDialog').close();
  $('clearBetInput').onclick();
  render();
  toast(`已新建并切换到${name}`);
};
function cleanManualBetAmount(value) {
  const text = value.normalize('NFKC').trim();
  if (!text) return '';
  const amounts = text.match(/[-−]?[ \t]*(?:\d{1,3}(?:,\d{3})+(?:\.\d*)?|\d+(?:\.\d*)?|\.\d+)/g);
  if (amounts?.length !== 1) return null;
  return amounts[0].replace(/[,\s]/g, '').replace('−', '-');
}

for (const id of ['autoManualBetAmount', 'manualBetAmount']) {
  const input = $(id);
  input.oninput = event => {
    if (event?.isComposing) return;
    const amount = cleanManualBetAmount(input.value);
    if (amount !== null && amount !== input.value) input.value = amount;
  };
}

function recordManualBet({ fromAuto = false } = {}) {
  const amountInput = $(fromAuto ? 'autoManualBetAmount' : 'manualBetAmount');
  const original = $('rawBetText').value.trim();
  const amountRaw = cleanManualBetAmount(amountInput.value);
  const amount = Number(amountRaw);
  if (!original) { toast('请先填写投注原文'); return; }
  if (amountRaw === null || amountRaw === '' || !Number.isFinite(amount) || amount < 0) { toast('请填写一个有效的人工金额'); return; }

  if (fromAuto && lastAutoRecordedText === original && lastAutoRecordedVersion === rawInputVersion) {
    toast('本条已记录');
    return;
  }
  if (fromAuto) {
    clearTimeout(autoCalcTimer);
    clearTimeout(pasteCalcTimer);
    pastePending = false;
  }
  const claimed = fromAuto ? autoCalculateBet(original).claimed : '';

  betEntries.push({
    id: `bet-manual-${Date.now()}-${betEntries.length}`,
    record: betEntries.length + 1,
    original,
    amount,
    noteCount: calculateActualNoteCount(original),
    claimed,
    lotteries: lotteryTargets(original),
    batchId: activeBetBatchId,
    createdAt: new Date().toISOString(),
    manual: true
  });
  lastAutoRecordedText = original;
  lastAutoRecordedVersion = fromAuto ? rawInputVersion : -1;
  saveBetEntries();
  $('calculatedBetAmount').value = amount;
  $('claimedBetAmount').value = claimed;
  setPlainParseDetails(`已人工录入\n识别彩票：${lotteryTargets(original).join(' + ')}\n人工计算金额：${money(amount)}元`);
  updateBetCheck();
  render();
  toast(`已手动记录第${betEntries.length}条`);

  const recordedText = original;
  const recordedVersion = rawInputVersion;
  clearTimeout(autoClearInputTimer);
  autoClearInputTimer = setTimeout(() => {
    if (rawInputVersion !== recordedVersion || $('rawBetText').value.trim() !== recordedText) return;
    $('rawBetText').value = '';
    amountInput.value = '';
    $('calculatedBetAmount').value = '';
    $('claimedBetAmount').value = '';
    setPlainParseDetails('尚未试算');
    lastAutoRecordedText = '';
    updateBetCheck();
    $('actualNoteCountDisplay').textContent = calculateActualNoteCount(recordedText) ?? '--';
  }, fromAuto ? ENTRY_CLEAR_DELAY_MS : 1000);
}
$('manualRecordBet').onclick = () => recordManualBet();
$('autoManualRecordBet').onclick = () => recordManualBet({ fromAuto: true });
$('clearBetInput').onclick = () => {
  rawInputVersion += 1;
  clearTimeout(autoClearInputTimer);
  clearTimeout(pasteCalcTimer);
  pastePending = false;
  $('rawBetText').value = ''; $('calculatedBetAmount').value = ''; $('claimedBetAmount').value = '';
  $('autoManualBetAmount').value = '';
  $('manualBetAmount').value = '';
  setPlainParseDetails('尚未试算'); updateBetCheck();
};
$('betLedgerBody').onclick = e => {
  const btn = e.target.closest('.delete-bet');
  if (!btn) return;
  const entry = betEntries.find(item => item.id === btn.dataset.id);
  if (!entry || !confirm(`确定删除第${entry.record}条金额记录？\n金额：${money(Number(entry.amount) || 0)}\n删除后无法恢复。`)) return;
  saveWinningState(entries.filter(win => sourceBetForWinningEntry(win)?.id !== entry.id));
  betEntries = betEntries.filter(x => x.id !== btn.dataset.id).map((x, i) => ({...x, record: i + 1}));
  saveBetEntries(); render();
};
$('copyBetFormula').onclick = () => {
  const selectedEntries = entriesForBetBatch();
  const terms = betFormulaTerms(selectedEntries);
  const total = sumMoney(terms);
  renderComparedFormula($('dialogBetFormula'), terms, total, new Set(), false, betFormulaRefundStarts(selectedEntries));
  $('dialogBetTotal').textContent = money(total);
  $('externalBetFormula').value = '';
  resetFormulaComparison();
  $('betCompareResult').className = 'compare-result neutral';
  $('betCompareResult').textContent = '等待输入其他金额合计';
  $('betFormulaDialog').showModal();
};
$('compareBetFormula').onclick = formulaComparison;
$('externalBetFormula').oninput = formulaComparison;
$('copyBetFormulaConfirm').onclick = async () => {
  try {
    await navigator.clipboard.writeText(betFormulaWithRefundLabels(entriesForBetBatch()));
    toast('投注加法合计已复制');
  } catch { toast('浏览器未允许复制'); }
};
$('exportBetData').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(betEntries, null, 2)], {type:'application/json'}));
  a.download = `投注金额记录-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(a.href);
};
$('resetBetData').onclick = () => {
  if (currentBetBatchFilter === 'all') { toast('请先选择要清空的具体批次'); return; }
  const batchId = currentBetBatchFilter === 'active' ? activeBetBatchId : currentBetBatchFilter;
  const batch = betBatches.find(item => item.id === batchId);
  if (!batch) { toast('当前批次不存在，请重新选择'); return; }
  const summary = batchSummary(batchId);
  if (!summary.count) { toast('当前批次没有投注记录'); return; }
  if (!confirm(`确定清空批次“${batch.label}”的${summary.count}条投注记录（合计${money(summary.total)}元）？\n只清空此批次，保留批次名称及其他批次。此操作不能撤销。`)) return;
  removeBatchWins(batchId, { automaticOnly: true });
  betEntries = betEntries.filter(entry => entryBatchId(entry) !== batchId)
    .map((entry, index) => ({ ...entry, record: index + 1 }));
  saveBetEntries();
  render();
  toast(`已清空批次“${batch.label}”，其他批次已保留`);
};
$('ledgerBody').onclick = e => {
  const btn = e.target.closest('.delete');
  if (!btn) return;
  entries = entries.filter(x => x.id !== btn.dataset.id); saveEntries(); render();
};
$('copyFormula').onclick = async () => {
  try { await navigator.clipboard.writeText($('formulaText').textContent); toast('加法合计已复制'); }
  catch { toast('浏览器未允许复制'); }
};
$('exportData').onclick = () => {
  const batchId = selectedWinningBatchId();
  const payload = JSON.stringify({ batchId, batch: batchLabel(batchId), draws: batchDraws[batchId] || {},
    entries: entries.filter(entry => winningEntryBatchId(entry) === batchId) }, null, 2);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([payload], {type:'application/json'}));
  a.download = `核奖记录-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(a.href);
};
$('resetData').onclick = () => {
  const batchId = selectedWinningBatchId();
  if (!confirm(`确定清空批次“${batchLabel(batchId)}”的中奖记录？此操作不能撤销。`)) return;
  removeBatchWins(batchId); render(); toast('该批次中奖记录已清空');
};
for (const [lottery, inputId] of [['福彩', 'welfareDraw'], ['体彩', 'sportsDraw']]) {
  $(inputId).oninput = () => {
    if ($(inputId).value.trim()) return;
    if ($('lottery').value === lottery) $('drawNumber').value = '';
    if (!sharedDraws[lottery]) return;
    try {
      saveWinningState(entries, batchDraws, { ...sharedDraws, [lottery]: '' });
    } catch (error) {
      console.error('保存开奖号失败', error);
      toast('清空开奖号未保存，请重试');
    }
  };
}
$('applyDraws').onclick = async () => {
  const welfareDigits = $('welfareDraw').value.replace(/\D/g, '').slice(0, 3);
  const sportsDigits = $('sportsDraw').value.replace(/\D/g, '').slice(0, 3);
  if (welfareDigits.length !== 3 && sportsDigits.length !== 3) {
    toast('请至少填写一个完整的三位开奖号');
    return;
  }
  $('welfareDraw').value = welfareDigits.length === 3 ? welfareDigits : '';
  $('sportsDraw').value = sportsDigits.length === 3 ? sportsDigits : '';
  $('drawNumber').value = $('lottery').value === '福彩' ? $('welfareDraw').value : $('sportsDraw').value;
  const button=$('applyDraws'),oldLabel=button.textContent;
  if(button.disabled)return;
  button.disabled=true;
  const batchId = selectedWinningBatchId();
  let winningCount;
  try {
    winningCount=await rebuildWinningEntriesResponsive({福彩:$('welfareDraw').value,体彩:$('sportsDraw').value},(done,total)=>{button.textContent=`核奖中 ${done}/${total}`;});
  } catch(error) { console.error('核奖失败',error);toast('核奖未完成，原中奖记录已保留');return; }
  finally {button.disabled=false;button.textContent=oldLabel;}
  if(winningCount==null){toast('批次、投注记录或开奖号码已变化，请重新应用开奖');return;}
  try {render(); switchTab('ledger'); toast(`${batchLabel(batchId)}核奖完成，命中${winningCount}项`);}
  catch(error){console.error('核奖结果显示失败',error);toast('核奖已完成，显示失败，请刷新页面');}
};
$('lottery').onchange = () => $('drawNumber').value = $('lottery').value === '福彩' ? $('welfareDraw').value : $('sportsDraw').value;
$('playType').onchange = () => {
  const play = $('playType').value;
  $('customOdds').classList.toggle('hidden', play !== 'custom');
  $('picks').required = !['leopardPack', 'group3Pack', 'custom'].includes(play);
};
$('calcForm').onsubmit = e => {
  e.preventDefault();
  const values = { lottery: $('lottery').value, playKey: $('playType').value, draw: normalize3($('drawNumber').value),
    pickText: $('picks').value, stake: Number($('stake').value), note: $('note').value.trim(),
    customBase: $('customBase').value, customPrize: $('customPrize').value, customHits: $('customHits').value };
  $('drawNumber').value = values.draw;
  showResult(calculate(values), values);
};
$('clearCalc').onclick = () => { $('picks').value = ''; $('note').value = ''; $('calcResult').className = 'result-box empty'; $('calcResult').textContent = '等待计算'; };

populatePlays(); loadSharedDrawInputs(); renderOdds(); render();
