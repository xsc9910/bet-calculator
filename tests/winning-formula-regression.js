const fs = require('fs');
const elements = new Map();
const element = () => ({value:'',checked:false,options:[],style:{},classList:{toggle(){},add(){},remove(){}},replaceChildren(){},append(){},setAttribute(){}});
const get = id => { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); };
let copied = '';
const app = Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8') + ';return {content: renderWinningContent, set: (items,filter) => {entries=items;currentFilter=filter;render();}};')(
  {getItem(){return null;},setItem(){}}, {getElementById:get,querySelectorAll(){return [];},createElement:element},()=>false,{clipboard:{async writeText(value){copied=value;}}});
const items = [{record:1,lottery:'福彩',match:'850',prize:100.1},{record:2,lottery:'体彩',match:'069',prize:200},{record:3,lottery:'福彩',match:'850',prize:100.1}];
async function test() {
  for (const [filter, search, expected] of [['all','','100.1+200+100.1=400.2'],['福彩','','100.1+100.1=200.2'],['all','069','200=200'],['all','missing','0=0']]) {
    get('searchInput').value = search;
    app.set(items,filter);
    if (get('formulaText').textContent !== expected) throw new Error(`Wrong formula ${filter}/${search}: ${get('formulaText').textContent}`);
    await get('copyFormula').onclick();
    if (copied !== expected || /\s/.test(copied)) throw new Error('Copy must match visible list without spaces');
  }
  const html = app.content({ original: '福直选 012 345\n含<原文>，金额012元', match: '直选：012' });
  if (!html.includes('<mark class="win-hit">012</mark> 345\n含&lt;原文&gt;，金额012元')) throw new Error(html);
  if (html.includes('win-match') || (html.match(/<mark/g) || []).length !== 1) throw new Error(html);
  const wildcard = app.content({ original: '43*-20米\n4*9-20米', match: '二码定位：43X' });
  if (!wildcard.includes('<mark class="win-hit">43*</mark>-20米\n4*9-20米')) throw new Error(wildcard);
  const expanded = app.content({ original: '245 全倒直选', match: '全倒直选：542' });
  if (!expanded.includes('245 全倒直选</div>') || !expanded.includes('<mark class="win-hit">542</mark>')) throw new Error(expanded);
  console.log('WINNING_FORMULA passed=4 failed=0: filters, search, duplicates, decimals, empty, clipboard');
}
test().catch(error => {console.error(error);process.exitCode=1;});
