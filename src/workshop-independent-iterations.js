const input=[2,5,1,3];
const bias=[0,2,5,1];
export const iterationOrder=[1,2,3];
const reverse=[3,2,1];
export function iterationRead(i,chained){
 return chained?i-1:null;
}
export function simulateIterations(order,chained){
 const values=[chained?1:input[0]*2,0,0,0];
 const completed=new Set([0]),premature=[];
 for(const i of order){
  const read=iterationRead(i,chained);
  if(read!==null&&!completed.has(read))premature.push(i);
  values[i]=read===null?input[i]*2:values[read]+bias[i];
  completed.add(i);
 }
 return {values,premature};
}
function independent(order){
 return simulateIterations(order,false).values.join('、');
}
function dependent(order){
 return simulateIterations(order,true).values.join('、');
}
const dependency={
 caption:'前の反復が書いた値を、次の反復が読むか',
 columns:['反復','独立した作業台の読取り → 書込み','順番のある作業台の読取り → 書込み'],
 rows:iterationOrder.map(i=>[
  String(i),`入力[${i}] → 出力[${i}]`,`作業[${i-1}] と加算表[${i}] → 作業[${i}]`,
 ]),
};
const orders={
 caption:'反復を順番通りに行った場合と、逆に行った場合',
 columns:['作業台','1 → 2 → 3','3 → 2 → 1'],
 rows:[
  ['独立した作業台',independent(iterationOrder),independent(reverse)],
  ['順番のある作業台',dependent(iterationOrder),dependent(reverse)],
 ],
};
const reports={
 caption:'同じ二つの形を Clang で最適化したときの記録',
 columns:['作業台','最適化の記録','確認したこと'],
 rows:[
  ['独立した作業台','繰り返す仕事を何回分かまとめて進める','入力と出力は別の配列。各反復が異なる位置に書く'],
  ['順番のある作業台','前の仕事の答えが次で必要なので、この形ではまとめて進めない','作業[i] を書く前に、前の反復が作業[i−1] を完成させる'],
 ],
};
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopIndependentIterationsTrials={
 dependencies:trial([
  '両方の作業台で、前の反復が書いた場所を次の反復が読みます。',
  '順番のある作業台でだけ、前の反復が書いた場所を次の反復が読みます。',
  '反復の番号が違うので、どちらも他の反復が書いた場所を読みません。',
 ],1,[
  '入力と出力が別で、他の反復が書いた出力を読まない作業台があります。',
  '前の書込みと次の読取りが同じ作業欄を指すことを確かめられました。',
  '反復の番号が違っても、書込みと読取りが同じ欄を指すことがあります。',
 ],dependency),
 reorder:trial([
  'どちらも、この反復を逆順にしてよい。',
  '順番のある作業台だけ逆順にしてよい。',
  '独立した作業台だけ、この反復を逆順にしてよい。',
 ],2,[
  '順番のある作業台では、逆順にすると未記入の0を読みます。',
  '独立した作業台の二つの結果を比べてみましょう。',
  'この並べ替えでは、独立した作業台だけが同じ結果を保ちました。',
 ],orders),
 compile:trial([
  '独立した反復はまとめて処理し、前の反復を読む作業は元の順序を保ちます。',
  '両方をまとめ、結果が違っても計算が速ければ採用します。',
  '両方を実行した結果が一度同じなら、反復の依存がなくなります。',
 ],0,[
  '反復をまたぐ依存の記録を読み、元と同じ結果を保てる変換を選べました。',
  '最適化では元のプログラムの意味を保つ必要があります。',
  '選んだ一つの入力で結果が同じでも、依存が消えるわけではありません。',
 ],reports),
};
