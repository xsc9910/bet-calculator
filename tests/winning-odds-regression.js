const fs = require('node:fs');
const assert = require('node:assert/strict');

const element = () => ({ value: '', checked: false, options: [], style: {}, classList: { toggle() {}, add() {}, remove() {} }, replaceChildren() {}, append() {}, setAttribute() {} });
const app = Function('localStorage', 'document', 'confirm', 'navigator', `${fs.readFileSync('app.js', 'utf8')}; return { autoCalculateBet, scanEntryForDraw, calculate, playStake, plays };`)(
  { getItem() { return null; }, setItem() {} },
  { getElementById: element, querySelectorAll() { return []; }, createElement: element },
  () => false,
  {}
);

const entry = (original, amount = 10) => ({ id: original, record: 1, original, amount });
const only = (original, lottery, draw, amount) => {
  const wins = app.scanEntryForDraw(entry(original, amount), lottery, draw);
  assert.equal(wins.length, 1, `${original}: ${JSON.stringify(wins)}`);
  return wins[0];
};

const cases = [
  ['直选', only('福123直选一倍', '福彩', '123'), app.plays.direct.prize],
  ['组六', only('福123组选一倍', '福彩', '123'), app.plays.group6.prize],
  ['组三', only('福122组选一倍', '福彩', '122'), app.plays.group3.prize],
  ['4码组六', only('福1234组六一倍', '福彩', '123'), app.plays.group6Multi.prizeBySize[4]],
  ['豹子全包', only('福豹子全包一倍', '福彩', '111'), app.plays.leopardPack.prize * 2],
  ['转圈组六', only('体123转圈一倍', '体彩', '123'), app.plays.circle6.prize],
  ['和值', only('福和值6一倍', '福彩', '123'), app.plays.sum.prizes[6]],
  ['跨度', only('体跨度4一倍', '体彩', '024'), app.plays.span.prizes[4]],
  ['一码定位', only('福百位1一倍', '福彩', '123'), app.plays.pos1.prize],
  ['二码定位', only('体两码定位百位1十位2一倍', '体彩', '123'), app.plays.pos2.prize],
  ['直选半元', only('福123直0.5元', '福彩', '123', 0.5), app.plays.direct.prize / 4],
  ['双飞', only('福12双飞一倍', '福彩', '123'), app.plays.doubleFly.prize],
  ['对子', only('体2对子一倍', '体彩', '122'), app.plays.pair.prize],
  ['组六胆拖', only('体胆1拖234组六一倍', '体彩', '123'), app.plays.group6Dan.prizeBySize[4]],
  ['组三胆拖', only('体胆1拖234组三一倍', '体彩', '122'), app.plays.group3Dan.prizeBySize[4]],
  ['粘边赖组六两倍', only('体胆1粘边赖组六两倍', '体彩', '123'), app.plays.sticky6.prize * 2],
];

for (const [name, win, prize] of cases) {
  assert.equal(win.prize, prize, `${name}: ${JSON.stringify(win)}`);
  assert.equal(Number((win.stake * win.odds).toFixed(2)), prize, `${name} odds mismatch`);
}

for (const [original, lottery, draw, stake, prize] of [
  ['福123组六1', '福彩', '321', 1, 155],
  ['123组六各1体', '体彩', '321', 1, 155],
  ['福\n123\n组六1', '福彩', '321', 1, 155],
  ['福123.456.组六各1', '福彩', '321', 1, 155],
  ['福122组三1', '福彩', '212', 1, 310],
  ['福123组六2', '福彩', '321', 2, 310],
  ['福123组六0.5元', '福彩', '321', 0.5, 77.5],
  ['福123组六1倍', '福彩', '321', 2, 310],
  ['福1234组六1', '福彩', '321', 1, 38],
  ['福123直选1元', '福彩', '123', 1, 950],
  ['福12双飞1元', '福彩', '123', 1, 17]
]) {
  const wins = app.scanEntryForDraw(entry(original, stake), lottery, draw);
  assert.deepEqual(wins.map(win => [win.stake, win.prize]), [[stake, prize]], original);
}
for (const [playKey, draw, expected] of [
  ['direct', '123', 950], ['group6', '123', 155], ['group3', '122', 310]
]) {
  assert.equal(app.calculate({lottery:'福彩',playKey,draw,pickText:draw,stake:1}).prize, expected);
}

for (const [original, draw, stake, expected] of [
  ['福和值小100元', '049', 100, 190],
  ['福和值大50元', '059', 50, 95],
  ['福和值双1元', '059', 1, 1.9],
  ['福和值单10元', '049', 10, 19],
  ['福和值小100元', '059', 100, 0],
  ['福和值单10元', '059', 10, 0]
]) {
  assert.equal(app.autoCalculateBet(original).amount, stake, original);
  const wins = app.scanEntryForDraw(entry(original, stake), '福彩', draw);
  assert.deepEqual(wins.map(win => [win.stake, win.prize]), expected ? [[stake, expected]] : [], original);
}

assert.equal(app.playStake('体136 246各一组120米', 'group'), 2);
const eachGroupWins = app.scanEntryForDraw(
  entry('体136 246各一组120米', 120),
  '体彩',
  '361'
);
assert.equal(eachGroupWins.length, 1, JSON.stringify(eachGroupWins));
assert.equal(eachGroupWins[0].stake, 2, JSON.stringify(eachGroupWins));
assert.equal(eachGroupWins[0].prize, app.plays.group6.prize, JSON.stringify(eachGroupWins));

const welfareDanTuoWin = app.scanEntryForDraw(entry('福胆1拖234组六一倍', 10), '福彩', '123');
assert.equal(welfareDanTuoWin.length, 1, JSON.stringify(welfareDanTuoWin));
assert.equal(welfareDanTuoWin[0].match, '组六胆拖：胆1拖234', JSON.stringify(welfareDanTuoWin));
const missingDragDanTuoWin = app.scanEntryForDraw(entry('福胆1拖456组六一倍', 10), '福彩', '123');
assert.equal(missingDragDanTuoWin.length, 0, JSON.stringify(missingDragDanTuoWin));
const omittedDanWin = app.scanEntryForDraw(entry('体5拖1436组六打100', 100), '体彩', '513');
assert.equal(omittedDanWin.length, 1, JSON.stringify(omittedDanWin));
assert.equal(omittedDanWin[0].match, '组六胆拖：胆5拖1436', JSON.stringify(omittedDanWin));

const duplicatePositionWins = app.scanEntryForDraw(entry(`福
百位定4
十位定3
个位0123456789打1倍
百位定3
十位定4
个位0123456789打1倍
3和4双飞1倍，全包组三打5倍`), '福彩', '823');
assert.equal(duplicatePositionWins.length, 0, JSON.stringify(duplicatePositionWins));

const eachUnitGroupWins = app.scanEntryForDraw(entry('通组选 个3元共192元', 192), '福彩', '823');
assert.equal(eachUnitGroupWins.length, 0, JSON.stringify(eachUnitGroupWins));

const compactDirectGroup = app.autoCalculateBet('964福3十2米合计5');
assert.equal(compactDirectGroup.amount, 5, JSON.stringify(compactDirectGroup));
const compactDirectWins = app.scanEntryForDraw(entry('964福3十2米合计5', 5), '福彩', '964');
assert.equal(compactDirectWins.find(win => win.match === '直选：964')?.stake, 3, JSON.stringify(compactDirectWins));
assert.equal(compactDirectWins.find(win => win.match === '组六单式：964')?.stake, 2, JSON.stringify(compactDirectWins));
const compactGroupWins = app.scanEntryForDraw(entry('964福3十2米合计5', 5), '福彩', '946');
assert.equal(compactGroupWins.length, 1, JSON.stringify(compactGroupWins));
assert.equal(compactGroupWins[0].stake, 2, JSON.stringify(compactGroupWins));

const scopedPositionWins = app.scanEntryForDraw(entry('胆3 3倍 十位2 2倍 3D合计50', 50), '福彩', '823');
const scopedPositionWin = scopedPositionWins.find(win => win.match.startsWith('一码定位：'));
assert.equal(scopedPositionWin?.stake, 20, JSON.stringify(scopedPositionWins));
const scopedSingleWin = scopedPositionWins.find(win => win.match.startsWith('独胆：'));
assert.equal(scopedSingleWin?.stake, 30, JSON.stringify(scopedPositionWins));

for (const [original, expected] of [
  ['福组三全包一倍', 10],
  ['福彩全包组三两倍', 20],
  ['3D组三 全包3倍', 30],
  ['福组三全包记50米', 50],
  ['福组三全包一倍合计180', 10],
  ['体打包组三一倍', 180],
  ['福打包组三一倍', 180]
]) {
  const result = app.autoCalculateBet(original);
  assert.equal(result.confident, true, JSON.stringify({ original, result }));
  assert.equal(result.amount, expected, JSON.stringify({ original, result }));
}
assert.equal(app.autoCalculateBet('福组三全包一倍合计180').claimed, 180);
for (const original of ['福组三全包一倍', '福彩全包组三一倍', '3D组三 全包一倍']) {
  const win = only(original, '福彩', '122', 10);
  assert.equal(win.stake, 10);
  assert.equal(win.prize, app.plays.group3Multi.prizeBySize[10]);
  for (const draw of ['123', '111']) {
    assert.equal(app.scanEntryForDraw(entry(original, 10), '福彩', draw).length, 0);
  }
}
assert.equal(only('福组三全包记50米', '福彩', '122', 50).prize, 175);
assert.equal(only('体打包组三一倍', '体彩', '122', 180).prize, 600);
console.log(`WINNING_ODDS_SUMMARY passed=${cases.length + 21} failed=0`);
