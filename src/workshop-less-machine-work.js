import {scheduleOps,scheduleReplay,tileAffine,tileInputs,tileRun} from './instruction-tiles-workshop.js';
import {allocationCheck,allocationPlaces} from './register-allocation.js';
const control=['double','add'];
const fused=['fused'];
const choosing={
 caption:'2倍して1を足す式に合う命令を、機械ごとに選ぶ',
 columns:['機械','命令の組','例 −2・0・3 の出力','係数と増分'],
 rows:[['basic',control],['fused',fused]].map(([machine,sequence])=>{
  const {a,b}=tileAffine(machine,sequence);
  return [machine==='basic'?'基本の機関':'組合せ札の機関',sequence.length===1?'組合せ札1枚':'2倍、次に1を足す',
   tileInputs.map(i=>tileRun(machine,sequence,i).at(-1)).join('、'),`係数${a}、増分${b}`];
 }),
};
const scheduleOptions=[
 ['loadA','loadB','add','other'],
 ['loadA','loadB','wait','add','other'],
 ['loadA','loadB','other','add'],
];
function assess(order){
 try{
  const run=scheduleReplay(order);
  return {count:run.trace.length,ok:run.complete};
 }catch{
  return {count:order.length,ok:false};
 }
}
const scheduling={
 caption:'読取りの結果が使えるのは、読取りを始めて2刻後',
 columns:['順番','札を発行する刻数','全部を実行できるか'],
 rows:scheduleOptions.map(order=>{
  const {count,ok}=assess(order);
  return [order.map(key=>scheduleOps[key]).join(' → '),String(count),ok?'可能':'足す時点で値が届かない'];
 }),
};
const placements=[
 ['r1','r1','r2','r2'],
 ['r1','r2','spill','r1'],
 ['spill','r2','spill','r1'],
];
const assignment={
 caption:'同時に必要な組は AとB、AとC、BとC、CとD',
 columns:['A・B・C・D の配置','判定'],
 rows:placements.map(placement=>{
  const result=allocationCheck('triangle',placement);
  return [placement.map(p=>allocationPlaces[p]).join('・'),result.ok?'退避1個で衝突なし':result.reason==='conflict'?'重なる値が同じ小箱':'退避が余分'];
 }),
};
const optimization={
 caption:'単純に作った機械向けの表現を、意味を保って変える',
 columns:['見つけた機会','手法','実物の照合'],
 rows:[
  ['同じ値の一時的な写し','不要なメモリーの読み書きを省く','LLVM IRで例の alloca が3から0に'],
  ['2倍して1を足す式','対象機械に合わせた命令を選択','x86-64の leal、RISC-Vの slli と addiw'],
  ['読取りを待つ空き','別の値を使う命令を先に発行','固定の発行模型で5刻から4刻に'],
  ['続けて下位4ビット、下位2ビットを残す','隣り合う二つのマスクを一つにする','LLVM instcombineで、下位2ビットを残す1命令に'],
  ['使えるレジスターが不足','同時に必要な値を分け、一部をスタックへ退避','Clangの x86-64 命令で Spill と Reload'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const scheduleAnswer=scheduleOptions.findIndex(order=>{const {count,ok}=assess(order);return ok&&count===4;});
const assignmentAnswer=placements.findIndex(assignment=>allocationCheck('triangle',assignment).ok);
export const workshopLessMachineWorkTrials={
 choosing:step([
  '基本の機関でも組合せ札1枚だけを使う。',
  '基本は2倍してから1を足す。組合せ札がある機関は、その1枚を使う。',
  'どちらの機関でも、1を足してから2倍する。',
 ],1,[
  '基本の機関は、二つの処理を行う組合せ札を使えません。',
  '対象の機械が使える命令で、同じ計算ができる組を選べました。',
  '先に1を足すと、もとの値に足す量も2倍になります。',
 ],choosing),
 scheduling:step(
  scheduleOptions.map(order=>order.map(key=>scheduleOps[key]).join(' → ')),scheduleAnswer,
  ['二つ目の読取りの結果がまだ届かず、足す札を使えません。','全部行えますが、空けた刻に置ける札があります。','両方を読めるまでに、独立した札を発行できました。'],
  scheduling,
 ),
 assignment:step(placements.map(p=>p.map(key=>allocationPlaces[key]).join('・')),assignmentAnswer,[
  '同じ時に必要な値を、同じ小箱に置くことはできません。',
  '同時に必要な値を分け、退避を1個に抑えられました。',
  'どこが衝突するかを調べ、棚に置く値を一つ減らせないか確認しましょう。',
 ],assignment),
 optimization:step([
  '写しと隣り合う余分な命令を減らし、機械に合う札と順番、値の置き場所を選びます。',
  '未使用に見える書込みを全て捨て、読み取りと計算を好きな順に入れ替えます。',
  'レジスターが不足しても、同時に使う値を同じ場所で上書きして解決します。',
 ],0,[
  '変換の前後を比べ、意味を保つ手法をそれぞれの場面で選べました。',
  '他の処理がその値を読むか、入れ替えた先で必要になるかを調べます。',
  '同時に使う値には、それぞれ受渡しできる場所が必要です。',
 ],optimization),
};
