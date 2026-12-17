const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');
const app = fs.readFileSync(path.join(process.argv[2] || '.', 'app.js'), 'utf8');
const code = app.slice(app.indexOf('function isChatTimeLine('), app.indexOf('function multiSourceFingerprint('));
const split = vm.runInNewContext(code + '\nsplitMultiBetMessages');
const cases = [
  ['空行分隔', '福123一直\n\n体456一组'],
  ['连续换行', '福123一直\n体456一组'],
  ['完整日期时间', '甲\n2026年12月17日 12:01\n福123一直\n乙\n2026年12月17日 12:02\n体456一组'],
  ['手机短时间', '甲\n12:01\n福123一直\n乙\n12:02\n体456一组'],
  ['单条多行', '福\n123 456\n一直一组\n合计8'],
];
const expected = [2, 1, 2, 2, 1];
for (const [index, [name, input]] of cases.entries()) {
  const chunks = split(input);
  assert.strictEqual(chunks.length, expected[index], name);
  console.log(name + ': ' + JSON.stringify(chunks));
}
assert.strictEqual(split(cases[3][1])[1].sender, '乙');
assert.strictEqual(split(cases[1][1], true).length, 2);
assert.strictEqual(split('福123一直\r\n\r\n体456一组', true).length, 2);
