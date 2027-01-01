const fs = require('fs');
const element = () => ({ value: '', checked: false, options: [], style: {}, className: '', textContent: '',
  classList: { toggle() {}, add() {}, remove() {} }, closest() { return null; }, replaceChildren() {}, append() {},
  setAttribute() {}, showModal() {}, close() {} });
const calculate = Function('localStorage', 'document', 'confirm', 'navigator',
  fs.readFileSync('app.js', 'utf8') + '; return autoCalculateBet;')(
    { getItem() { return null; }, setItem() {} },
    { getElementById: element, querySelectorAll() { return []; }, createElement: element },
    () => false, { clipboard: { writeText() {} } });

const cases = [
  ['福体分别声明直选和转子单价，保留空行', '&#x20;\n\n福   直6元转子6倍\n\n&#x20; 258  235  238  358\n\n\n\n\n体   直6元转子6倍\n\n\n\n235  238  258  358', 624],
  ['两码组三组六直按转圈查表', '12组三组六直一倍', 12],
  ['三码组三组六直按两项转圈查表', '体123组三组六直一倍', 48],
  ['福体反序转圈两倍', '福体123组六组三直各2倍合计192', 192, 192],
  ...['组六245890 1100', '组六245890 100', '组六\n245890\n1100', '组六1100\n245890',
    '245890组六：1100', '245890组六1100。', '245890组六1100.', '245890组六1,100元',
    '245890组六１１００', '245890组六一千一百'].map(input => [
    `组六原文版式 ${input}`, input, input.endsWith(' 100') ? 100 : 1100
  ]),
  ['多组共用无单位金额', '福245890 135679组六1100', 2200],
  ['六码组六四位金额省略单位', '245890组六1100', 1100],
  ['体彩六码组六四位金额换行', '体：245890\n组六1100', 1100],
  ['六码组六四位倍数显式标注', '245890组六1100倍', 11000],
  ['分行各写一个位置数字默认一码定位', '十位1\n十位3\n各5米', 10],
  ['不同位置各写一个数字默认一码定位', '百位1\n十位3\n个位7各5米', 15],
  ['单个位置数字默认一码定位', '十位1 5米', 5],
  ['星号混合定位省略玩法', '12* 23* **7各10米', 30],
  ['保留转义星号的默认定位', '12\\* 23\\* \\*\\*7各10米', 30],
  ['体彩默认定位，小数金额省略单位', '体：*12 2*3 7**各0.5', 1.5],
  ['福体默认定位', '福体12* 23* **7各10米。', 60],
  ['两位号码列表默认双飞', '12 34 56', 30],
  ['体彩两位号码列表默认双飞', '体12、34、56', 30],
  ['两位号码列表默认双飞并指定各项金额', '12 34 56各2米', 6],
  ...[['直四十五', 90], ['直十三', 26], ['直四十五倍', 90], ['直13', 26], ['直45', 90], ['直125', 250], ['组125', 250], ['直125元', 125]].map(([rate, amount]) =>
    [`直组倍数写法 ${rate}`, `福123${rate}`, amount]),
  ['福体分段直组带单飞双飞及简称总额', '福：123\n各一直一组\n飞39 49各10\n体：456\n各一直一组\n飞7 29各10\n总44', 48, 44],
  ['重复福彩直组和末尾加法总计', '福\n123 456\n直1米组2米合计2*3=6\n福\n789\n直组5毛合计1\n合计6+1+2=9', 7, 9],
  ...['和值三倍\n1\n23\n21', '和值三倍 1 23 21', '1 23 21\n和值三倍', '和值 1 23 21 三倍'].map(input => [
    `和值和倍数的位置 ${input}`, input, 90
  ]),
  ['和值小数省略单位', '福和值9 0.3', 0.3],
  ['跨度小数省略单位', '福跨度3 0.2', 0.2],
  ['两码组合小数省略单位', '福12组三组六0.3', 0.6],
  ['号码列表加各后小数省略单位', '福123 456各0.2', 0.4],
  ['号码列表后小数省略单位', '福123 456 0.2', 0.4],
  ['直选小数省略单位', '福123直0.5', 0.5],
  ['直选小数省略前导零', '福123直.5', 0.5],
  ['直选中文小数省略单位', '福123直零点五', 0.5],
  ['直组各用小数金额', '福123直0.5组0.3', 0.8],
  ['直选倍数和组选小数金额混写', '福123直2组0.5', 4.5],
  ['直选小数金额和组选倍数混写', '福123直0.5组2', 4.5],
  ['明确小数倍数', '福123直0.5倍', 1],
  ['直选裸写直2按两倍', '福123 456直2', 8],
  ['直选裸写直2分行', '福\n123 456\n直2', 8],
  ['直选裸写直2带合计', '福123直2合计4', 4, 4],
  ['直选明写2米按金额', '福123直2米', 2],
  ['两码组三组六省略各', '12组三组六10米', 20],
  ['体彩两码组六组三省略各', '体12组六组三10米', 20],
  ...['32米.', '\n32米', '\n32', '32.5元.'].map(total => [
    `1直1组换行或带英文句点的原报金额${total}`,
    `777 778 787 788 877 878 887 888\n1直1组${total}`,
    32, total.includes('32.5') ? 32.5 : 32
  ]),
  ...['16米', '16'].map(total => [
    `1直1组尾随原报金额${total}`,
    `777 778 787 788 877 878 887 888\n1直1组${total}`,
    32, 16
  ]),
  ...['3D', '3d', '福彩3D', '３Ｄ', '三D'].map(marker => [
    `彩种标记 ${marker} 紧跟号码`,
    `801 810 720 702 612 621 531 513 225 522${marker}直3\n044 422 008 440 611 125 215 129 912 127 712 812 128 221${marker}直2\n019 016 013 103体直2\n共132`,
    132
  ]),
  ['福彩各打2单1徂', '532\n924\n福彩各打2单1徂', 12],
  ['两位号码共用组六和组三倍数', '12 34 56 组六组三各一倍', 60],
  ['两位号码共用组三和组六倍数', '体12、34、56 组三组六各2倍', 120],
  ['逗号分隔的多个独胆金额与末尾彩种', '独胆4、100，独胆5，50福', 150],
  ['两码定位逐行使用不同金额和通配符位置', '福彩两码定位：\n*36 - 5角\n4×3－2.5元\n49X—3米\n合计6元', 6],
  ['二码定位单行标价', '体彩二码定位\n5x8-1.5元', 1.5],
  ['福体数字玩法标题逐行标价', '福体2码定位\nX38-1元\n83*-2米', 6],
  ['排三大定位逐行标价', '排三大定位\n43*-20米\n4*3-20米\n49*-20米\n4*9-20米', 80],
  ['同一选号用于百十个位并共用单价', '福02469百十个各0.5米合计62.5', 62.5],
  ['玩法标题下的点分号码列表以点号结束再写单价', '福，\n组选\n339.399.569.389    \n639.629.                      1元\n直选\n339.939.659.839    \n639.629.                      1元', 12],
  ['号码前置且每条玩法重复标注彩种', '650\n614\n体直三米\n体组一米\n\n564\n福组一米\n福直三米\n合计12米', 12],
  ['跨行直组倍数加末尾固定金额组六复式', '体\n689/3直2组\n069\n762\n278\n796\n106\n523\n701\n703\n\n01367/50元\n共140', 140],
  ['直加双飞', '福123 456直各1元\n双飞12 34各10元', 22],
  ['双飞加直', '福双飞12 34各10元\n123 456直各1元', 22],
  ['不同号码直选组选', '排列三直选123 456各一倍\n组选789 987各一倍', 8],
  ['组选先于直选', '排三组选789 987各一倍\n直选123 456各一倍', 8],
  ['胆码加双飞', '体独胆2 4各10元\n双飞24 26各10元', 40],
  ['双飞加胆码', '体双飞24 26各10元\n独胆2 4各10元', 40],
  ['和值加双飞', '福和值13 17各10元\n飞29各10元', 30],
  ['组六复式加双飞', '福01234组六20元\n飞29各10元', 30],
  ['双飞加组六复式', '福飞29各10元\n01234组六20元', 30],
  ['直选组选再飞', '福123 456直组各1元\n飞12各10元', 14],
  ['飞再直选组选', '福飞12各10元\n123 456直组各1元', 14],
  ['跨彩票各行独立', '福123 456直各1元\n体789 987组各2元', 6],
  ['盘别单独成行', '福\n123 456直各1元\n飞12各10元', 12],
  ['号码单独成行', '福\n123 456\n直各1元\n飞12各10元', 12],
  ['金额单独成行', '福\n123 456直\n各1元\n飞12各10元', 12],
  ['行尾小计和末尾总计', '福\n123 456直各1元 合计2元\n飞12各10元 合计10元\n共12元', 12]
];

cases.push(['slash-delimited multi group lines', '\u798f01469/\u7ec4\u4e09\u7ec4\u516d\u540410\u5143\n1469/\u7ec4\u516d\u7ec4\u4e0910\u5143\n\u517140', 40]);
cases.push(['fullwidth slash multi group lines', '\u4f5312345\uff0f\u7ec4\u516d\u7ec4\u4e09\u54045\u7c73\n6789/\u7ec4\u4e09\u7ec4\u516d5\n\u517120', 20]);
cases.push(['slash multi group multipliers', '\u798f1234/\u7ec4\u4e09\u7ec4\u516d\u54042\u500d\n5678/\u7ec4\u516d\u7ec4\u4e09\u4e00\u500d\n\u517160', 60]);
cases.push(['leading multipliers with trailing number', '\u798f\u4e24\u76f4\u4e00\u7ec4386', 6]);
cases.push(['reversed leading plays with trailing number', '\u4f53\u4e09\u7ec4\u4e24\u76f4579', 10]);
cases.push(['leading plays and multipliers with trailing number', '\u798f\u76f4\u4e24\u7ec4\u4e00386', 6]);
cases.push(['priced group block with fly and two-code group', '3D\u7ec4\u9009\n677+667\n\u540410\u5143\u540820\u5143\u3002\n\u7ec4\u516d\u53cc\u98de67\uff0c\n\u540810\u5143\u3002\n\u7ec4\u4e09\u4e24\u780167\uff0c\n\u540810\u5143\u3002\n\u603b\u8ba1\u6b3e40\u5143\u3002', 40]);
cases.push(['play then number list then multiplier', '\u798f\u76f4\n421 152 254 815 420 462 604 342 583 341\u4e00\u500d\n\u517120', 20]);
cases.push(['number list then note count lottery and group rate', '309 304 048 704 705 741 745 748 743 439 419 416 415 485 459 195 951 956 958 986 168 158 156 867 865 850 809 860 619 609\n\u6ce830\uff0c\u798f\uff0c\u7ec40.5\uff0c\u4e00\u517115', 15]);
cases.push(['multiple fixed-money group-three lines', '\u798f189\u7ec4\u4e0950\n\u798f2489\u7ec4\u4e0950', 100]);
cases.push(['repeated numbers with each before direct and group rates', '548 548\u4f53\u76f4\u54042\u7c73\u7ec4\u54041\u7c73 2\u6ce8 \u51716\u7c73', 6]);
cases.push(['plus separated spans with shared stake', '\u8de81+\u8de88\u540410\u5143\n\u540820\u5143', 20]);
cases.push(['shared direct list with one specified group pick', '\u798f440\uff0c044\uff0c404\u4e00\u76f4044\u4e00\u7ec4\u5408\u8ba18', 8]);
cases.push(['multiple wildcard positions with shared money', '\u798fx09\uff0c90x\u540410\u5143\u5408\u8ba120', 20]);
cases.push(['leading unit price before direct with subtotal', '\u4f53623.621.614.613\u4e00\u5143\u76f44\u5143', 4]);
cases.push(['itemized digit dan fixed amounts', '\u798f\uff0c2\u7684\u80c6\uff0c200\n\u798f\uff0c3\u7684\u80c6\uff0c50\n\u798f\uff0c1\u7684\u80c6\uff0c50\n\u798f\uff0c0\u7684\u80c6\uff0c50\n\u5408\u8ba1350', 350]);
cases.push(['sports shared direct list with distinct group pick', '\u4f53\uff0c324\uff0c432\u4e00\u76f4234\u4e00\u7ec4\u5408\u8ba16', 6]);
cases.push(['dan before dual lottery shared fixed amount', '\u80c69\uff0c\u798f\u4f53\u5404100\uff0c\u5408\u8ba1200', 200]);
cases.push(['leading digit set for all three positions', '\u798f0124579\u767e\u5341\u4e2a\u5b9a\u4f4d2\u6bdb\u5408\u8ba168.6', 68.6]);
cases.push(['rotor play and money before number', '\u798f\u8f6c\u5708\u76f41\u7c73572\u5408\u8ba16', 6]);
cases.push(['poison-dan alias with punctuation and money', '\u798f\uff1a\u6bd2\u80c64\u300120\u5143', 20]);
cases.push(['all-drag group-three with mixed listed plays', '\u80c66\u5168\u6258\u7ec4\u4e09\u4e00\u500d\n336\uff0c688\u7ec4\u4e09\u4e00\u500d\n369\uff0c690\uff0c697\u7ec4\u516d\u4e00\u500d\n26\uff0c86\uff0c96\u98de\u4e00\u500d\n\u798f\u5408\u8ba150', 50]);
cases.push(['multi-lottery number lines with shared direct-group rates', '\u798f423\u3002425\u3002428\u3002426\u3002427\n\u798f517.616.805.418.\n\n\u4f53338.388.668.688\n\u76f40.2\u7ec40.5\u54089.1', 9.1]);
cases.push(['compound group-six multiplier and fixed group-three amount', '\u798f\n\u4e94\u7801 61943\u7ec4\u516d1\u500d\u7ec4\u4e095\u7c73\n413\t317\t916\u76f4\u7ec41\u7c73\n\u5408\u8ba121', 21]);
cases.push(['labeled multi-pick mixed multiplier and fixed money', '\u798f \u4e94\u7801 61943\u7ec4\u516d1\u500d\u7ec4\u4e095\u7c73', 15]);
cases.push(['rotor money before number without direct label', '\u798f\u8f6c\u57081\u7c73109\u5408\u8ba16', 6]);
cases.push(['duplicate welfare aliases are one lottery', '\u798f\u5f693D\uff0c\u4e09\u5730\uff0c123\u76f41\u500d\u5408\u8ba12', 2]);
cases.push(['sum span and leopard blocks', '\u798f\u548c\u503c0-1-2-24-25-26-27\u5404\u4e00\u500d\n\u8de8\u5ea61-2-9\u5404\u4e00\u500d\n\n\u4f5301234\u4e94\u500d\n\u8c79\u5b5020\n\u5171170', 170]);
cases.push(['multi-lottery group-six sets with shared trailing multiplier', '\u798f124679\uff0c124589\n\n\u4f53134679\uff0c134568\n\u7ec4\u516d\u5404\u4e00\u500d\u300240\u7c73', 40]);
cases.push(['direct-group money plus group-six dantuo fixed amount', '\u798f734\u53556\u5143\u7ec44\u5143\n\u7ec4\u516d\u80c6\u62d6\n3\u62d64796\u300210\u5143', 20]);
cases.push(['multiline number grid with postfixed lottery and direct-group multipliers', '014.024.034.045\n046.047.048+049\n124.134.145.146\n147.148.149.234\n245.246.247.248\n249.345.346.347\n348.349.564.458\n457.459.467.468\n469.478.479.489\u798f\u5f691\u76f41\u7ec4\n\u5171144', 144]);
cases.push(['multiline welfare number list with trailing each direct multiplier', '\u798f\n103 189 198 236 256 263 265 268 286 301 326 356 362 365 368 369 386 396 506 526 536 586 596 605 623 625 628 632 635 638 639 652 653 658 659 678 682 683 685 687 689 693 695 698 768 786 826 836 856 862 863 865 867 869 876 891 896 936 956 963 965 968 981 986\u5404\u4e00\u5355128\u7c73', 128]);
cases.push(['group-six header with itemized dash money lines', '\u6392\u7ec4\u516d\n123457\u4e0030\u7c73\n023569\u4e0030\u7c73\n013479\u4e0010\u7c73', 70]);
cases.push(['sports itemized positions with slash fixed money', '\u6392\u5217\u5341\u4f4d7/700\uff0c\u6392\u5217\u4e2a\u4f4d1/300', 1000]);
cases.push(['multiline sports number list with trailing each direct multiplier', '\u4f53\n189 198 236 263 268 286 326 362 365 368 369 386 396 623 628 632 635 653 682 683 685 687 689 693 695 698 768 786 826 836 862 863 865 867 869 876 891 896 963 965\u5404\u4e00\u535580\u7c73', 80]);
cases.push(['multiline numbers then shared direct-group multiplier and trailing lottery total', '570\n327\n\u76f4\u9009\u7ec4\u9009\u54041\u500d\n\u798f\u5408\u8ba18', 8]);
cases.push(['large multiline mixed direct-group span leopard and group list', '\u798f775.776.792.794.849.228.227.820.406.262\u4e00\u5355\u4e00\u7ec4\n226.227.225.\u4e00\u5355\u4e00\u7ec4\n726.752.762.276.275.562\u4e00\u5355\u4e00\u7ec4\n377.733.445.229.929\u7ec4\u9009\u4e00\u500d\n292.929.\u4e24\u5355\u4e00\u7ec4\n229..922.929.992.299\u4e00\u5355\u4e00\u7ec4\n293.284.275.266.296.593.395\u4e00\u5355\u4e00\u7ec4\n539.509.209.903\u4e00\u5355\u4e00\u7ec4\n962.692.672\u4e00\u5355\u4e00\u7ec4\n656.676.227.470.704\u76f4\u7ec4\u4e00\u7c73\n209.092.290\u4e00\u5355\u4e00\u7ec4\n761.716.725.673.754.637.673\u4e00\u5355\u4e00\u7ec4\n286.324.667.775.577\u4e00\u5355\u4e00\u7ec4\n487.847\u4e00\u5355\u4e00\u7ec4\n937.397\u4e24\u5355\u4e00\u7ec4\n205.\u4e24\u5355\u4e00\u7ec4\n620.260.206.332.323.242.224.\u76f4\u7ec4\u4e00\u7c73\n523.423.432.324.522.504.577\u4e00\u5355\u4e00\u7ec4\n0\u8de8\u4e00\u500d\n222.555.666.777.888\u4e00\u500d\n831.822.804.814.867.866.329.328.517.493.\u7ec4\u9009\u4e00\u500d\n\u5408\u8ba1352', 352]);
cases.push(['welfare rotor direct multiplier with trailing subtotal', '\u798f234\u8f6c\u5708\u76f4\u4e00\u500d\uff0c12', 12]);
cases.push(['welfare direct-group line plus group-six and group-three dantuo money', '\u798f713.913.743.943.673.693.793.\u4e00\u7ec4\u4e00\u535528\u7c73\n\u7ec4\u516d3\u62d64679..20\u7c73\n\u7ec4\u4e093\u62d64679..20', 68]);
cases.push(['sports bare single fixed amount', '\u6392\u4e09\u5355800', 800]);
cases.push(['welfare bare double fixed amount', '\u798f\u5f69\u53cc700', 700]);
cases.push(['separate lines with different direct-group counts and shared total', '\u798f928\u4e09\u5355\u4e00\u7ec4\n542\u4e24\u5355\u4e00\u7ec4  \u517114\u7c73', 14]);
cases.push(['counted direct-group lines separated by newline without lottery prefix', '928\u4e09\u5355\u4e00\u7ec4\n542\u4e24\u5355\u4e00\u7ec4  \u517114\u7c73', 14]);
cases.push(['counted direct-group lines with distinct lottery prefixes', '\u798f928\u4e09\u5355\u4e00\u7ec4\n\u4f53542\u4e24\u5355\u4e00\u7ec4  \u517114\u7c73', 14]);

const independentSegments = [
  ['直选', '福123 456直各1元', 2],
  ['组选', '福789 987组各1元', 2],
  ['双飞', '福飞12 34各10元', 20],
  ['独胆', '福独胆2 4各10元', 20],
  ['和值', '福和值13 17各10元', 20],
  ['组六复式', '福01234组六20元', 20],
  ['一码定位', '福百位1十位2个位345直各1元', 3],
  ['两码定位', '福X37两码定位10元', 10]
];
for (const [name, input, amount] of independentSegments) cases.push([`独立段${name}`, input, amount]);
for (let first = 0; first < independentSegments.length; first += 1) {
  for (let second = 0; second < independentSegments.length; second += 1) {
    if (first === second) continue;
    const a = independentSegments[first];
    const b = independentSegments[second];
    cases.push([`${a[0]}→${b[0]}`, `${a[1]}\n${b[1]}`, a[2] + b[2]]);
    cases.push([`${a[0]}→${b[0]}首行标盘`, `${a[1]}\n${b[1].replace(/^福/, '')}`, a[2] + b[2]]);
    for (let third = 0; third < independentSegments.length; third += 1) {
      if (third === first || third === second) continue;
      const c = independentSegments[third];
      cases.push([`${a[0]}→${b[0]}→${c[0]}首行标盘`,
        `${a[1]}\n${b[1].replace(/^福/, '')}\n${c[1].replace(/^福/, '')}`, a[2] + b[2] + c[2]]);
    }
  }
}

let failed = 0;
for (const [name, input, expected, expectedClaimed] of cases) {
  const result = calculate(input);
  if (!result.confident || result.amount !== expected || (expectedClaimed !== undefined && result.claimed !== expectedClaimed)) {
    failed += 1;
    console.log(`FAIL ${name}: expected ${expected}, got ${result.amount}; ${JSON.stringify(result)}`);
  } else console.log(`PASS ${name}: ${result.amount}`);
}
const mustClarify = [
  ['后段飞号没有额度', '福123直各1元\n飞12'],
  ['后段存在未识别玩法', '福123直各1元\n未知456各5元'],
  ['末尾未识别号码段', '福123直各1元\n飞12各10元\n乱码789'],
  ['三位号码列表混入四位数字', '483 482 487 480 493 492 497 490 703 702 783 782 787 780 793 792 797 790 5507 583 582 580 593 592 597 590福直一组一\n共104']
];
for (const [name, input] of mustClarify) {
  const result = calculate(input);
  if (result.confident || result.amount !== '' || !result.needs?.length) {
    failed += 1;
    console.log(`FAIL ${name}: should request clarification; ${JSON.stringify(result)}`);
  } else console.log(`PASS ${name}: blocked with reason`);
}
console.log(`MULTILINE_SUMMARY passed=${cases.length + mustClarify.length - failed} failed=${failed}`);
process.exitCode = failed ? 1 : 0;
