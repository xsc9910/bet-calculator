const fs=require('fs');
const el=()=>({value:'',checked:false,options:[],style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},append(){},replaceChildren(){},querySelectorAll(){return []}});
const assert=require('assert/strict');
const api=Function('localStorage','document','confirm','navigator',fs.readFileSync('app.js','utf8')+';return {autoCalculateBet,scanEntryForDraw,calculateActualNoteCount};')({getItem(){return null},setItem(){}},{getElementById:el,querySelectorAll(){return []},createElement:el},()=>false,{});
const numbers=`066 068 069 086 088 089 096 098 099 166 168 169 186 188 189 196 198 199 266 268 269 286 288 289 296 298 299 366 368 369 386 388 389 396 398 399 466 468 469 486 488 489 496 498 499 566 568 569 586 588 589 596 598 599 606 608 609 616 618 619 626 628 629 636 638 639 646 648 649 656 658 659 660 661 662 663 664 665 666 667 668 669 676 678 679 680 681 682 683 684 685 686 687 688 689 690 691 692 693 694 695 696 697 698 699 766 768 769 786 788 789 796 798 799 806 808 809 816 818 819 826 828 829 836 838 839 846 848 849 856 858 859 860 861 862 863 864 865 866 867 868 869 876 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 906 908 909 916 918 919 926 928 929 936 938 939 946 948 949 956 958 959 960 961 962 963 964 965 966 967 968 969 976 978 979 980 981 982 983 984 985 986 987 988 989 990 991 992 993 994 995 996 997 998 999`;
const text=numbers+'\n福-直216*0.4=86.4';
assert.equal(numbers.split(/\s+/).length,216);
assert.equal(new Set(numbers.split(/\s+/)).size,216);
const result=api.autoCalculateBet(text);
assert.deepEqual([result.amount,result.claimed,result.confident],[86.4,86.4,true]);
assert.equal(api.calculateActualNoteCount(text),216);
const scan=draw=>api.scanEntryForDraw({id:'t',original:text,amount:86.4},'福彩',draw);
assert.deepEqual(scan('066').map(x=>x.stake),[0.4]);
assert.equal(scan('216').length,0);
assert.equal(api.autoCalculateBet(text.replace('直216*','直215*')).confident,false);
const variant='123 456 123 福彩直选3×1.5＝4.5元';
assert.equal(api.autoCalculateBet(variant).amount,4.5);
assert.equal(api.scanEntryForDraw({id:'t',original:variant,amount:4.5},'福彩','123').length,2);
assert.equal(api.autoCalculateBet(variant.replace('＝4.5','＝9')).claimed,9);
console.log('PASS formula count, price, mismatch and winnings');
for (const [text,expected,claimed] of [['老板福三组六\n035689组六10\n0369组六10',20,''],['体 910+978+911 直一倍 6\n19 组三直一倍 12',18,''],['801 810 720 702 612 621 531 513 225 522福直3\n044 422 008 440  611 125 215 129 912 127 712 812 128 221福直2\n019 016 013 103体直2\n共132',132,132]]) {
 const r=api.autoCalculateBet(text); assert.deepEqual([r.amount,r.claimed,r.confident],[expected,claimed,true]);
}
const third='123 福直3\n123 456 体直2\n共14';
assert.deepEqual(api.scanEntryForDraw({id:'t',original:third,amount:14},'福彩','123').map(x=>x.stake),[6]);
assert.deepEqual(api.scanEntryForDraw({id:'t',original:third,amount:14},'体彩','123').map(x=>x.stake),[4]);
const rotor='体 910+978+911 直一倍 6\n19 组三直一倍 12';
assert.deepEqual(api.scanEntryForDraw({id:'t',original:rotor,amount:18},'体彩','119').map(x=>x.stake),[2]);
assert.equal(api.autoCalculateBet(rotor.replace('一倍 12','一倍 13')).confident,false);
console.log('PASS priced group, rotor and scoped direct lists');
const colloquial='280*807*三值俩组福\n0278组六20福';
assert.equal(api.autoCalculateBet(colloquial).amount,40);
assert.equal(api.autoCalculateBet('123*456*二值俩组体\n0123组六10体').amount,26);
const wins=api.scanEntryForDraw({id:'t',original:colloquial,amount:40},'福彩','280');
assert.ok(wins.some(x=>x.playName==='直选' && x.stake===6));
assert.ok(wins.some(x=>x.playName==='组六单式' && x.stake===4));
assert.equal(api.scanEntryForDraw({id:'t',original:colloquial,amount:40},'体彩','280').length,0);
console.log('PASS colloquial direct group and winning scope');
for (const [text,amount,stake] of [['福47组六10',10,10],['福47组六一倍',10,10],['福彩47组六10元',10,10],['福47-07-49组六各5米',15,5],['福47-07-49组六组三各5米共30',30,5],['体18组六20',20,20],['福组六47 07各10元',20,10],['福组六47一倍',10,10],['福彩组六47各10元',10,10],['福47、07、49组六各一倍',30,10],['福47组六10 07组六20',30,10],['福47组六10\n体18组六20',30,10],['福47组六10 123直选一倍',12,10]]) {
 const r=api.autoCalculateBet(text);assert.equal(r.amount,amount,text);assert.equal(r.confident,true,text);
 const lottery=text.startsWith('体')?'体彩':'福彩', draw=lottery==='体彩'?'318':'147';
 const w=api.scanEntryForDraw({id:'t',original:text,amount:r.amount},lottery,draw);
 assert.ok(w.some(x=>x.playName==='双飞'&&x.stake===stake),text);
 assert.equal(api.scanEntryForDraw({id:'t',original:text,amount:r.amount},lottery,'555').length,0,text);
}
assert.equal(api.scanEntryForDraw({id:'t',original:'福47组六10 123直选一倍',amount:12},'福彩','123')[0].stake,2);
console.log('PASS two-code group six amounts and double-fly winning');
process.exit(0);
