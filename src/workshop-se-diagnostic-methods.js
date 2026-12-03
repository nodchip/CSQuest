import { changingConditions, measurement } from './workshop-measurements.js';
import { seatOutcome } from './workshop-se-validation-models.js';

const methods={
 before:['札を渡す前に、書いてある場所と名前を読み直す','道具が受け取るはずの数を置く欄があるか確かめた'],
 trail:['三枚の札が通った道筋を数える','受付、満員、人数の誤りがそれぞれ別の道を通った'],
 runtime:['係が用意した試しの控えで、途中で止まる場所を記す','受付途中で控えが読めなくなった場所と、残った札の数が分かった'],
};
const techniques=measurement('札が届かなかった窓口の道具を、三つのやり方で調べます。渡す前に読めることと、動かして分かることを、それぞれ確かめよう。',
 [['method','係が手に取る控え',Object.fromEntries(Object.entries(methods).map(([id,[label]])=>[id,label]))]],
 ({method})=>[['この試しで分かったこと',methods[method][1]]],Object.keys(methods).map(method=>({method})));
const isolation=measurement('次の係は、旅人の本物の札を使わず、違う机で止まった時の控えを調べます。何を試したかと、止まらずに使える帳面がどこに残るか確認しよう。',
 [['scope','試す机',{isolated:'試しの札を置いた別の机',ordinary:'窓口が今使う机'}],
  ['result','試した結果',{same:'空席分の受付ができた',stop:'札を読みかけて止まった'}]],
 ({scope,result})=>[
  ['係が見る控え',result==='stop'?'札を開いた場所、止まった時刻、置きっぱなしの札':'受け付けた印と残席'],
  ['ほかの帳面への影響',scope==='isolated'?'試しの札だけで、旅人の実際の控えを変えない':'旅人の控えに触れない別の場所で試し直す'],
 ],[{scope:'isolated',result:'same'},{scope:'isolated',result:'stop'},{scope:'ordinary',result:'stop'}]);

function amounts(start,count=24) {
 let state=start;
 return Array.from({length:count},()=>{
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return (state>>>16)%9;
 });
}
function evaluateTrials(seed,flaw=false) {
 return amounts(seed).map(count=>{
  const actual=flaw&&count===4?{path:'残席の検査',free:4}:seatOutcome(4,count);
  const wanted=count>=1&&count<=4;
  return {count,actual:actual.path,wanted,pass:wanted===(actual.path==='申込の確定')&&
    actual.free===(wanted?4-count:4)};
 });
}
const generated = measurement('空きが4席の舟に、0から8までの数を使った札を二十四枚、同じ作り方で渡します。初めの印を替えると数の並びが変わるので、どの札を渡したかを残そう。',
 [['seed','札を作り始める印',{blue:'札の控え113から作る',red:'札の控え114から作る'}]],
 ({seed})=>{
  const rows=evaluateTrials(seed==='blue'?113:114);
  return [['渡した二十四枚',rows.map(row=>row.count).join('、')],
   ['受け付けた数',rows.filter(row=>row.actual==='申込の確定').length+'件'],
   ['約束どおりの返事',rows.filter(row=>row.pass).length+'件 / '+rows.length+'件']];
 },[{seed:'blue'},{seed:'red'}]);
const replay = measurement('同じ印から作った二十四枚で、誤って四席の札を断る窓口と、直した窓口を試します。合わなかった札の数と、どの机を使ったかを控えよう。',
 [['version','試す窓口の机',{old:'四席の札を断ると聞いた机',fixed:'四席の札も受け付ける机'}]],
 ({version})=>{
  const rows=evaluateTrials(113,version==='old');
  const failed=rows.filter(row=>!row.pass);
  return [['もう一度確認する札',[...new Set(failed.map(row=>row.count))].join('、')||'ない'],
   ['実行した条件','初めの印113。残席4。24枚'],
   ['約束どおりの返事',rows.length-failed.length+'件 / '+rows.length+'件']];
 },[{version:'old'},{version:'fixed'}]);

const estimates=measurement('工房の手順書は四千行あります。似た仕事では千行に五つの誤りがありました。別の試しでは、自分で混ぜた十の誤りを四つ見つけ、本から元々あった誤りも八つ見つけました。数字を開いて比べよう。',
 [['method','読んだ試しの根拠',{density:'似た四千行の誤りの割合',seeded:'混ぜた十の誤りと、見つけた四つ',none:'混ぜた十の誤りを一つも見つけなかった別の試し'}]],
 ({method})=>{
  const observed=8;
  if(method==='none')return [['元の誤りの数の見積り','発見した割合が0なので計算できない']];
  const total=method==='density'?5*4:observed/(4/10);
  return [['元からあった誤りの見積り',total+'件'],['まだ見つけていない分',total-observed+'件'],
   ['見積りに使った前提',method==='density'?'前の手順書と同じ割合と考えた':'混ぜた誤りと元の誤りは同じくらい見つかると考えた']];
 },[{method:'density'},{method:'seeded'},{method:'none'}]);

const inspect=measurement('同じ試しで誤りを見つけても、旅人の用件に重要な仕事が残っていないか気になります。帳面の控えを替え、次に確かめることを調べよう。',
 [['report','受け取った控え',{similar:'混ぜた誤りは元々の誤りと似た場所にあった',easy:'混ぜた誤りは目立つ場所にばかりあった',untested:'旅人の用件に大切な返事をまだ試していない'}]],
 ({report})=>[['次に確かめること',{similar:'見積りに使った条件を残し、別の種類の誤りも点検する',
  easy:'元からある誤りが同じ割合で見つかるかは分からない',
  untested:'重要な返事を試し、誤りの大きさと残った条件を見る'}[report]]],
 [{report:'similar'},{report:'easy'},{report:'untested'}]);

export const seDiagnosticMethods={
 'workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools':changingConditions([techniques,isolation]),
 'workshop-automate-bounded-input-tests-and-log-failures-for-replay':changingConditions([generated,replay]),
 'workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors':changingConditions([estimates,inspect]),
};
