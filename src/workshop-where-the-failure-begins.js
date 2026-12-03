import {faultResult} from './fault-lab.js';

const concepts={
 caption:'原因、内部の状態、利用する人が受け取る結果',
 columns:['場所','何が起きたか','この依頼の例'],
 rows:[
  ['原因（fault）','誤った状態を引き起こし得る欠陥や問題','門を開ける条件の書き間違い'],
  ['内部の誤り（error）','処理が意図しない状態になった','許可する1を許可しないと判断'],
  ['サービスの障害（failure）','外から見える動作が約束と違った','正しい札を持つ人が通れない'],
  ['例外','通常の処理の流れを変えて扱う出来事','整数を0で割ろうとする'],
 ],
};
function words(value){
 if(value===null)return '返事なし';
 if(typeof value==='boolean')return value?'許可':'拒否';
 return String(value);
}
const conditions=[
 ['software',2,'raw','条件の欠陥が結果に出ない入力2'],
 ['software',1,'raw','条件の欠陥が起きる入力1'],
 ['software',1,'guard','検出して代わりの判断をする'],
 ['hardware',3,'raw','記憶の値の破損が出る入力3'],
 ['hardware',3,'guard','破損を検出し、控えを使う'],
];
const chain={
 caption:'同じ原因があっても、入力と対処で結果が変わる',
 columns:['例','内部の判断','約束した結果','外から見える結果','障害'],
 rows:conditions.map(([kind,input,mode,label])=>{
  const result=faultResult(kind,input,mode);
  return [label,words(result.internal),words(result.expected),words(result.actual),result.failure?'あり':'なし'];
 }),
};
export function divide(divisor,handle){
 try{return ['例外なし',String(10n/divisor)];}
 catch(error){
  if(!(error instanceof RangeError))throw error;
  return ['RangeError',handle?'分けられないと知らせる':'処理が途中で止まる'];
 }
}
const cases={
 caption:'整数の割り算を実行し、例外を受けた後を比べる',
 columns:['入力と扱い','発生したもの','利用する人が受け取るもの'],
 rows:[
  ['2で割る',...divide(2n,false)],
  ['0で割り、処理を止める',...divide(0n,false)],
  ['0で割り、案内を出す',...divide(0n,true)],
 ],
};
const kinds={
 caption:'作業台の失敗を、どこで調べるとよいか',
 columns:['見つけたこと','調べる場所'],
 rows:[
  ['書いた条件が約束と違う','プログラムの実装と仕様'],
  ['作業中の記憶の値が物理的な問題で変わる','ハードウェアと誤りを検出する記憶'],
  ['読むファイルがなく、OSからENOENTが届く','システムのサービスと、処理に必要な前提'],
  ['整数を0で割るため例外が出る','計算の前提と、例外時に出す結果'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWhereTheFailureBeginsTrials={
 concepts:step([
  '利用する人が気づいていなければ、プログラムにも欠陥はありません。',
  '原因、内部の誤り、外から見た約束違反を分けて調べます。',
  'プログラムの書き間違い、内部の値、外から見た結果はすべて同じことです。',
 ],1,[
  '問題が起きる入力を受け取っていない場合、欠陥があっても正しく見えることがあります。',
  '原因と、処理の中で変わった値と、最後の約束違反を分けられました。',
  '原因があっても、内部で直した場合は外へ障害が伝わらないことがあります。',
 ],concepts),
 chain:step([
  '間違った条件があると、入力2でも1でも、常に同じ障害になります。',
  '記憶の値が壊れたら、控えを使っても正しい結果は絶対に出せません。',
  '入力によって誤りが現れ、検出して代わりに判断すると外から見た約束を保てる場合があります。',
 ],2,[
  '入力2ではその書き間違いの影響が、結果の違いとしては表れません。',
  '破損を見つけた場合に正しい控えへ切り替える例を見ます。',
  '原因があることと、サービスに実際に障害が出る条件を分けました。',
 ],chain),
 cases:step([
  '0で割ると例外が出ますが、案内を出す約束なら利用する人へ必要な情報を返せます。',
  '0で割ると、何も説明しなくても必ず計算の正しい答えが返ります。',
  '例外が起きた時点で、どう扱っても同じサービスの障害です。',
 ],0,[
  '通常の流れから外れたことと、最後に正しい案内を出せるかを区別できました。',
  '0で割る入力は普通の整数値を返す処理に進めません。',
  '例外を受けた後で、約束に沿った案内を出せる場合があります。',
 ],cases),
 kinds:step([
  'まず全部を記憶装置の故障として扱い、同じ部品を交換します。',
  '実装の間違い、記憶の問題、OSの前提、例外が出る条件を分けて調べます。',
  '途中の値やOSの返事を無視し、すべて利用する人が操作を間違えたことにします。',
 ],1,[
  '門を開ける条件の書き間違いは、部品の交換だけでは直りません。',
  '現れ方から調べる場所を絞り、戻す手がかりを選べました。',
  'どの層で何が変わったかを記録すると、調べるべき場所が分かります。',
 ],kinds),
};
