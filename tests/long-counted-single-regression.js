const fs = require('fs');
const assert = require('assert/strict');
const element = () => ({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const api = Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,extractThreeDigitNumbers,scanEntryForDraw};')({getItem(){return null},setItem(){}},{getElementById:element,querySelectorAll(){return []},createElement:element},()=>false,{});
const numbers = `012,016,021,023,024,025,026,027,028,029,032,036,042,046,052,056,061,062,063,064,065,067,068,069,072,076,082,086,092,096,102,106,120,123,124,125,126,127,128,129,132,136,142,146,152,156,160,162,163,164,165,167,168,169,172,176,182,186,192,196,201,203,204,205,206,207,208,209,210,213,214,215,216,217,218,219,230,231,234,235,236,237,238,239,240,241,243,245,246,247,248,249,250,251,253,254,256,257,258,259,260,261,263,264,265,267,268,269,270,271,273,274,275,276,278,279,280,281,283,284,285,286,287,289,290,291,293,294,295,296,297,298,302,306,312,316,320,321,324,325,326,327,328,329,342,346,352,356,360,361,362,364,365,367,368,369,372,376,382,386,392,396,402,406,412,416,420,421,423,425,426,427,428,429,432,436,452,456,460,461,462,463,465,467,468,469,472,476,482,486,492,496,502,506,512,516,520,521,523,524,526,527,528,529,532,536,542,546,560,561,562,563,564,567,568,569,572,576,582,586,592,596,601,602,603,604,605,607,608,609,610,612,613,614,615,617,618,619,620,621,623,624,625,627,628,629,630,631,632,634,635,637,638,639,640,641,642,643,645,647,648,649,650,651,652,653,654,657,658,659,670,671,672,673,674,675,678,679,680,681,682,683,684,685,687,689,690,691,692,693,694,695,697,698,702,706,712,716,720,721,723,724,725,726,728,729,732,736,742,746,752,756,760,761,762,763,764,765,768,769,782,786,792,796,802,806,812,816,820,821,823,824,825,826,827,829,832,836,842,846,852,856,860,861,862,863,864,865,867,869,872,876,892,896,902,906,912,916,920,921,923,924,925,926,927,928,932,936,942,946,952,956,960,961,962,963,964,965,967,968,972,976,982,986`;
const text = `${numbers}\n384注\n\n福单1元`;
const actual = numbers.split(',');
const result = api.autoCalculateBet(text);
assert.equal(api.extractThreeDigitNumbers(text).length,384);
assert.equal(actual.length,384);
assert.equal(result.confident,true);
assert.equal(result.amount,384);
for (const draw of ['012','986']) {
 const wins = api.scanEntryForDraw({id:'test',record:1,original:text,amount:384},'福彩',draw);
 assert.ok(wins.some(win=>win.match.includes('直选') && win.stake===1), JSON.stringify({draw,wins}));
}
for (const [sample, expected] of [
 ['123,456,789\n3注\n福单1元',3],
 ['123 456\n789\n注3\n体组选2元',6],
 ['123.123.789\n3注\n福单组0.5元',3],
 ['123 456\n2注\n福体直选2倍',16],
 ['123 456\n2注\n福单5毛\n合计1',1]
]) { const r=api.autoCalculateBet(sample); assert.equal(r.amount,expected,JSON.stringify({sample,r})); assert.equal(r.confident,true); }
const mismatch=api.autoCalculateBet('123 456\n3注\n福单1元');
assert.equal(mismatch.confident,false);
const both='123 123 122\n3注\n福单组0.5元';
const bothWins=api.scanEntryForDraw({id:'both',record:1,original:both,amount:3},'福彩','123');
assert.equal(bothWins.length,4,JSON.stringify(bothWins));
assert.ok(bothWins.every(win=>win.stake===0.5));
assert.equal(api.scanEntryForDraw({id:'both',record:1,original:both,amount:3},'体彩','123').length,0);
const groupWins=api.scanEntryForDraw({id:'group',record:1,original:both,amount:3},'福彩','212');
assert.equal(groupWins.length,1,JSON.stringify(groupWins));
assert.equal(groupWins[0].stake,0.5);
console.log('LONG_COUNTED_SINGLE passed');
