import {fibInitial,fibExpected,fibExecute} from './fib-tabling.js';

const copy={
 caption:'二つの札を繰り返し書き換え、同時に残る枚数を比べる',
 columns:['繰返し回数','各回に二つを写して全部残す','処理後に同じ二つの場所を使う'],
 rows:[1,2,4,8].map(iterations=>[String(iterations),String(2*iterations),'2']),
};
export function finish(mode, cache={}){
 const state=fibInitial(mode);
 state.cache={...cache};
 for(let next=fibExpected(state);next;next=fibExpected(state))fibExecute(state,next);
 return state;
}
const measures=[finish('plain'),finish('memo')];
const reuse={
 caption:'F(5) の値を求め、同じ問いをもう一度実行する',
 columns:['方法','結果','一回目に計算する回数','二回目までの合計','保持した答えの数'],
 rows:measures.map(({mode,computations,cache,result})=>{
  const retained=Object.keys(cache).length;
  return [mode==='plain'?'その都度計算':'答えを表に保存',String(result),String(computations),
   String(retained?computations:2*computations),String(retained)];
 }),
};
const options=[[4,1],[3,1],[2,1]];
export function budget(prune, limit=5){
 const solutions=[];
 let examined=0,rejected=0;
 function extend(picks,sum){
  if(picks.length===options.length){
   if(sum<=limit)solutions.push(picks);
   return;
  }
  for(const cost of options[picks.length]){
   examined++;
   const next=sum+cost;
   if(prune&&next>limit){rejected++;continue;}
   extend([...picks,cost],next);
  }
 }
 extend([],0);
 return {solutions,examined,rejected};
}
const pruned={
 caption:'負にならない費用で、合計5以内の計画を探す',
 columns:['方法','調べた枝','途中で止めた枝','残った計画'],
 rows:[false,true].map(prune=>{
  const {solutions,examined,rejected}=budget(prune);
  return [prune?'限度を超えた時点で止める':'最後まで全部たどる',String(examined),String(rejected),
   solutions.map(plan=>plan.join(' + ')).join('、')];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopReusedRecordsTrials={
 copy:step([
  '毎回二つあるので、四回分を全部残しても二つ分の場所だけ使います。',
  '四回分をそれぞれ独立に残すと八つ分です。過去を残さず一回分の場所を使い直すなら二つ分です。',
  '同じ二つの場所を使い直しても、前の組を全てそのまま取り出せます。',
 ],1,[
  '処理の中で二つ使うことと、各回のコピーを保存することを分けましょう。',
  'もう使わない変数の場所を使い直す場合と、違う時点を残す場合を比較しました。',
  '同じ場所を使い直すには、前の値を残すか、後から必要かを決めます。',
 ],copy),
 reuse:step([
  'どちらも F(5) は5です。記録ありは一回目に六つの値を作り、手元の記録が同じなら再度計算しません。',
  '記録を使うと同じ n の値が毎回変わるので、二回目には答えは5になりません。',
  '答えを表で持っても、F(5) は毎回すべての計算をやり直します。',
 ],0,[
  '再計算を抑える代わりに、n ごとの計算結果を保持します。',
  '記録した入力と結果が一致する間は、値が変わりません。',
  '同じ問い合わせの答えが表に残るため、結果を再利用できます。',
 ],reuse),
 pruned:step([
  '部分合計がちょうど5でも、残りの費用を見ずにいつも失敗にします。',
  '部分合計が5を超えても、どの枝でも後で合計が下がると見なして進みます。',
  '費用が負にならないので、部分合計が5を超えた枝だけ先に除きます。成立する三つの計画は同じです。',
 ],2,[
  '上限をちょうど満たす段階だけでは、残る条件を確かめます。',
  'この例ではどの費用も負にならないので、部分合計は途中から下がりません。',
  '答えを変えずに、成立しない枝の先を調べずに済みました。',
 ],pruned),
 compare:step([
  '答えを記録することも枝を除くことも、すべての記録を常に削除する操作です。',
  '部分計算の保存は同じ問いをやり直さない工夫です。枝刈りは条件を満たせない候補を伸ばさない工夫です。',
  '枝刈りを使うには毎回、すべての候補の答えを表に残しておく必要があります。',
 ],1,[
  '保存する工夫と、候補を打ち切る工夫には違う条件があります。',
  '記録に使う場所と、どこまで調べるかを別々に見直せました。',
  '部分合計から先に進めないことが分かれば、全候補の結果を記録せずに止められます。',
 ],pruned),
};
