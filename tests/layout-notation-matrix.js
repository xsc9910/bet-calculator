const fs = require('node:fs');
const assert = require('node:assert/strict');

const element = () => ({
  value: '', options: [], style: {},
  classList: { toggle() {} },
  replaceChildren() {}
});
const app = Function('localStorage', 'document', 'confirm', 'navigator',
  fs.readFileSync('app.js', 'utf8') + ';return {autoCalculateBet,scanEntryForDraw}')(
  { getItem() { return null; }, setItem() {} },
  { getElementById: element, querySelectorAll() { return []; } },
  () => false, {}
);

let checks = 0;
const failures = [];

function check(text, amount, draw, stakes, lottery = '福彩') {
  const result = app.autoCalculateBet(text);
  const hits = app.scanEntryForDraw({ id: 'layout-audit', original: text, amount }, lottery, draw);
  const actual = [result.confident, result.amount, hits.map(hit => hit.stake).sort((a, b) => a - b)];
  const expected = [true, amount, stakes];
  checks++;
  try {
    assert.deepEqual(actual, expected);
  } catch {
    failures.push({ text, expected, actual });
  }
}

const separators = [' ', '  ', '\t', '\u3000', '\u00a0', '\n', '\r\n', '、', '，', ',', '.', '。', '/', '-', '+', '＋', '；'];
const groupPlays = [['组六', '245'], ['组三', '224']];

for (const separator of separators) {
  for (const [marker, lottery] of [['福', '福彩'], ['体彩', '体彩']]) {
    check(marker + ['123', '456'].join(separator) + '直各2元', 4, '123', [2], lottery);
    check(marker + ['12', '34', '56'].join(separator) + '各2米', 6, '123', [2], lottery);
    check(marker + ['12*', '23*', '**7'].join(separator) + '各10米', 30, '127', [10, 10], lottery);
    for (const [play, draw] of groupPlays) {
      check(marker + ['245890', '135679'].join(separator) + play + '各100米', 200, draw, [100], lottery);
    }
  }
}

for (const gap of ['', ' ', '\t', '\u3000', '\u00a0', '\n', '\r\n']) {
  for (const punctuation of ['', '。', '.', '，', '；']) {
    for (const [play, draw] of groupPlays) {
      check('福' + ['245890', play, '1100'].join(gap) + punctuation, 1100, draw, [1100]);
      check('福' + play + gap + '245890' + (gap || ' ') + '1100' + punctuation, 1100, draw, [1100]);
    }
  }
}

for (const [prefix, suffix] of [['和值三倍', ''], ['', '和值三倍'], ['和值', '三倍']]) {
  for (const separator of [' ', '\t', '\u3000', '\n', '\r\n', '、', '，', ',', '+', '；']) {
    check([prefix, ['1', '23', '21'].join(separator), suffix].filter(Boolean).join('\n'), 90, '995', [30]);
  }
}

console.log(JSON.stringify({ checks, passed: checks - failures.length, failed: failures.length }));
for (const failure of failures) console.log(JSON.stringify(failure));
if (failures.length) process.exitCode = 1;
