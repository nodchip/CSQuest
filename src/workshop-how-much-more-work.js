import {worstComparisons,searchTrace} from './search-growth.js';

const sizes=[8,16,32,64];
const growth={
 caption:'本が増えたとき、最も多く比較した回数',
 columns:['本の数','順番に調べる','半分ずつ絞る','別の本の組をすべて調べる'],
 rows:sizes.map(size=>[
  String(size),String(worstComparisons(size,'linear')),String(worstComparisons(size,'binary')),String(size*(size-1)/2),
 ]),
};
const inputs=[
 ['一番目の本',2],
 ['真ん中付近の本',64],
 ['見つからない本',129],
];
const extremes={
 caption:'同じ64冊でも、どの本を探すかで比較回数は変わる',
 columns:['探す本','順番に調べる','半分ずつ絞る'],
 rows:inputs.map(([label,target])=>[
  label,...['linear','binary'].map(method=>String(searchTrace(64,target,method).visited.length)),
 ]),
};
const doubling={
 caption:'同じ数え方で本が32から64へ倍になる場合',
 columns:['処理','32冊','64冊','入力を増やしたときの増え方'],
 rows:[
  ['一冊ずつ最悪まで',growth.rows[2][1],growth.rows[3][1],'入力の数に比例'],
  ['半分ずつ最悪まで',growth.rows[2][2],growth.rows[3][2],'倍になるごとに比較を一回追加'],
  ['異なる本を二冊ずつ組にする',growth.rows[2][3],growth.rows[3][3],'入力の数の二乗の桁に増える'],
 ],
};
const assumptions={
 caption:'増え方と実際の時間を使い分ける',
 columns:['知りたいこと','何を調べるか'],
 rows:[
  ['入力を増やしたときの傾向','規模に対する回数と、その上限の増え方'],
  ['最初の本を探すとき','入力がどこかと、実際に比較する回数'],
  ['工房の装置で経過時間を知るとき','準備費や一回の操作の時間、記憶の使い方を含めて測る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopHowMuchMoreWorkTrials={
 growth:step([
  '調べる本が64冊になると、順に調べるのも半分ずつ絞るのも64回が最悪です。',
  '並んだ64冊の最悪は、順に調べると64回、半分ずつ絞ると7回です。',
  'どんな数でも両方とも1回で答えが分かります。',
 ],1,[
  '半分ずつ候補を減らす方法では、一回で候補をまとめて除けます。',
  '探し方ごとの最も多い比較回数を、入力を増やして比べられました。',
  '最初に目的の本へ当たらない場合も見ると、回数の違いが分かります。',
 ],growth),
 doubling:step([
  '本を倍にすると順番の最悪回数は倍、半分ずつなら一回増え、すべての二冊組はおよそ四倍です。',
  '本を倍にすると、調べる回数はどの方法でも必ず倍です。',
  '本を倍にしても、二冊ずつの組の数はいつも同じです。',
 ],0,[
  '線形、対数、二乗の増え方を、入力が倍になった例から区別しました。',
  '半分ずつ絞ると候補が倍になっても、最初に半分にする比較が一つ増えるだけです。',
  '選ぶ本が二冊あるため、調べる組は入力数の二乗の桁で増えます。',
 ],doubling),
 extremes:step([
  '最悪で対数個の方法は、どの入力でも比較を一回で終えます。',
  '最悪回数に比例して、先頭の本を探す時間も必ず増えます。',
  '最悪では対数で増える方法でも、入力で実際の回数は変わります。先頭の本なら、順に探す方法は1回です。',
 ],2,[
  'どの本に当たるかにより、比較を途中で終えることがあります。',
  '順に探すとき、先頭で見つけたらそれより後は調べません。',
  'ある入力の回数と、すべての入力を見たときの上限を分けられました。',
 ],extremes),
 assumptions:step([
  '桁の記号を読めば、小さな入力の時間も秒単位で分かります。',
  '規模が大きくなるときの回数の傾向を比べ、小さい例や実時間は別に扱います。',
  'O(n) と書いてあれば、どの入力でも比較回数は厳密にnです。',
 ],1,[
  '実際の時間には、処理を始める時間や比較一回の費用も関わります。',
  '増え方の上限を表すことと、実測の役割を区別できました。',
  'Oは増え方の上限を示します。すべての入力に共通する正確な回数は示しません。',
 ],assumptions),
};
