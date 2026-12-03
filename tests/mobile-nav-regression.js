const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
function fixture(ready,diagnostic){
 const active=(yes)=>({value:yes,add(){this.value=true;},remove(){this.value=false;}});
 const panels=['intake','ledger'].map((id,i)=>({id,classList:active(!i),getBoundingClientRect(){return {top:180};}}));
 const tabs=panels.map((p,i)=>({classList:active(!i),onclick:ready?()=>{}:null,getAttribute(name){return name==='data-tab'?p.id:null;}}));
 let onClick,warning,scroll;
 const nav={querySelectorAll(){return tabs;},offsetHeight:90,addEventListener(name,fn){onClick=fn;},parentNode:{insertBefore(el){warning=el;}}};
 const document={documentElement:{scrollTop:0},querySelector(){return nav;},querySelectorAll(){return panels;},getElementById(id){return panels.find(p=>p.id===id);},createElement(){return {setAttribute(){}};}};
 const window={switchTab:ready?()=>{}:undefined,lotteryStartupDiagnostics:diagnostic,pageYOffset:200,matchMedia(){return {matches:true};},scrollTo(x,y){scroll=[x,y];}};
 vm.runInNewContext(fs.readFileSync('mobile-nav.js','utf8'),{window,document,Math});
 assert.equal(Boolean(warning),!ready);
 if(diagnostic&&diagnostic.issues.length)assert.ok(warning.textContent.includes(diagnostic.issues[0]));
 if(diagnostic&&diagnostic.error&&!diagnostic.issues.length)assert.ok(warning.textContent.includes(diagnostic.error));
 onClick({target:tabs[1]});assert.equal(panels[1].classList.value,true);assert.equal(panels[0].classList.value,false);assert.deepEqual(scroll,[0,282]);
}
fixture(true);fixture(false);fixture(false,{issues:['正则表达式向后断言'],error:''});fixture(false,{issues:[],error:'计算脚本下载失败'});console.log('MOBILE_NAV passed');
