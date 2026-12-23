const fs = require('node:fs');
const assert = require('node:assert/strict');

const element = () => ({
  value: '', options: [], style: {},
  classList: { toggle() {} },
  replaceChildren() {}
});
const app = Function('localStorage', 'document', 'confirm', 'navigator',
  fs.readFileSync('app.js', 'utf8') + ';return {autoCalculateBet,splitMultiBetMessages,scanEntryForDraw}')(
  { getItem() { return null; }, setItem() {} },
  { getElementById: element, querySelectorAll() { return []; } },
  () => false, {}
);

const samples = [
'体彩排三   \n1拖357       3倍\n共   30',
'福沾边赖组六\n069/248各1倍合计340',
'476福一直一组\n24679褔组六一倍',
'三弟定位\n百位47\n十位36\n个位05一直16元',
'7拖024，7拖035，7拖149，7拖156，7拖259，7拖346，7拖458\n都是打组六的',
'排列三\n一码沾边赖1/3组六三倍\n组三一倍',
'福组六沾边赖四倍\n胆7\n胆8\n288*2=576元',
'福\n039\n346\n每组单选单复式3倍'];
const times = ['20:56','21:33','21:50','21:53','21:54','22:02','22:04','22:50'];
const chunks = app.splitMultiBetMessages(samples.map((s,i)=>'C.💫\n2026年12月22日 '+times[i]+'\n'+s).join('\n\n'));
assert.deepEqual(chunks.map(chunk => chunk.body), samples);
const results = chunks.map(chunk => app.autoCalculateBet(chunk.body));
assert.deepEqual(results.map(result => [result.amount, result.claimed, result.confident]), [
  [30, 30, true], [340, 340, true], [14, '', true], [16, 16, true],
  ['', '', false], [504, '', true], [576, 576, true], [72, '', true]
]);
assert.match(results[4].needs[0], /缺少每组的金额或倍数/);

assert.equal(app.autoCalculateBet(samples[4] + '各10米').amount, 70);

for (const [index, lottery, draw, expectedStakes] of [
  [0, '体彩', '135', [30]], [0, '福彩', '135', []],
  [1, '福彩', '069', [170, 170, 170]], [2, '福彩', '246', [10]],
  [3, '福彩', '430', [2]], [4, '福彩', '702', []],
  [5, '体彩', '123', [216, 216]], [5, '体彩', '113', [36, 36]],
  [6, '福彩', '789', [288, 288]], [7, '福彩', '039', [6]], [7, '福彩', '930', [6]],
  [7, '福彩', '643', [6]], [7, '福彩', '123', []], [7, '体彩', '930', []]
]) {
  const entry = { id: 'chat-notes', original: chunks[index].body, amount: results[index].amount };
  assert.deepEqual(app.scanEntryForDraw(entry, lottery, draw).map(win => win.stake), expectedStakes);
}
console.log('Eight original messages verified through multi-entry splitting, calculation and settlement');
