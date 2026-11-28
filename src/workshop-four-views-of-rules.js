import {compareApply,compareTrace,compareWeakest} from './semantics-comparison.js';
const operations=['inc','double'];
const starts=[0,1,2,3];
const operational={
 caption:'0〜3を巡る印に「1つ進める」「2倍にする」を順に行う',
 columns:['初め','1つ進めた後','2倍にした後'],
 rows:starts.map(start=>compareTrace(operations,start).map(String)),
};
function denotation(start){
 return compareApply('double',compareApply('inc',start));
}
const denotational={
 caption:'二つの関数を組み合わせ、入力と最後の値の対応を得る',
 columns:['入力','合成した関数の結果','途中の値を含むか'],
 rows:starts.map(start=>[String(start),String(denotation(start)),'含まない']),
};
const safe=compareWeakest(operations,'zero');
const axiomatic={
 caption:'最後の値が0になる初めの値を求める',
 columns:['初めの値','最後の値','最後が0になる初めの値か'],
 rows:starts.map(start=>[String(start),String(denotation(start)),safe&(1<<start)?'はい':'いいえ']),
};
const typing={
 caption:'印の値を2倍する操作と、知らせの値を区別する',
 columns:['書き方','調べる型','判定'],
 rows:[
  ['数字の印を2倍する','印 → 印','受け入れる'],
  ['知らせを2倍する','知らせを印の位置に使う','この型では受け入れない'],
  ['先に動きを確かめる','印の値そのもの','型を調べるだけでは結果を特定しない'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFourViewsOfRulesTrials={
 operational:step([
  '初めが1ならすぐに0とみなし、最初の処理は調べません。',
  '1から始めると、1つ進めた後は2、2倍した後は0です。',
  '2倍したいので、前の処理に関係なく初めの1を使います。',
 ],1,[
  '操作的な規則では、途中で何が起きるかを一段ずつ追います。',
  '各段階の入力と次の状態を追い、最後まで進められました。',
  '二つ目の処理には、一つ目を終えた後の値を渡します。',
 ],operational),
 denotational:step([
  '1つ進める関数の結果を2倍する関数へ渡し、初めの値から最後の値への対応を得ます。',
  '合成すると、どの入力からも同じ値になります。',
  '二つの関数を組み合わせると、途中で行ったすべての処理が結果に現れます。',
 ],0,[
  '処理を関数としてまとめ、同じ初めの値から最後の値を得られました。',
  '初めの値が違うと、合成した関数の結果も変わることがあります。',
  'ここでは途中の値を返さず、初めと最後の対応に絞ります。',
 ],denotational),
 axiomatic:step([
  '最後を0にするために、初めも必ず0を選びます。',
  '最後の値を調べても、使ってよい初めの値は分かりません。',
  '初めを1か3にすれば、どちらも最後の値は0になります。',
 ],2,[
  '初めが0のときも、二つの処理を進めた結果を見ます。',
  '期待する最後の条件から逆にたどり、どの初めの値なら成り立つかを調べられます。',
  '最後の約束を満たす初めの値を、全て見つけました。',
 ],axiomatic),
 typing:step([
  '型を調べれば、具体的な最終の値がいつも分かります。',
  '数字の印に対して2倍する操作を認め、知らせにはこの使い方を認めません。',
  '操作を実行して初めて、印と知らせの型を区別できます。',
 ],1,[
  'この型は許される操作の形を決めます。入力の数や演算の値までは表しません。',
  '実行する前にも、値に対して許される操作を区別できました。',
  'この例では、操作の入力型が合うか実行前に調べられます。',
 ],typing),
};
