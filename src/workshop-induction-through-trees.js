export function value(expr){
 return typeof expr==='number'?expr:value(expr[0])+value(expr[1]);
}
export function leaves(expr){
 return typeof expr==='number'?1:leaves(expr[0])+leaves(expr[1]);
}
export function boost(expr){
 return typeof expr==='number'?expr+1:expr.map(boost);
}
const examples={
 caption:'式に書いたすべての数を1増やしたとき、全体がいくつ増えるか',
 columns:['例','もとの値','数が書かれた葉の数','増やした後の値'],
 rows:[['数字1つ',0],['葉が2つ',[1,4]],['葉が3つ',[1,[2,3]]]].map(([label,expr])=>[
  label,String(value(expr)),String(leaves(expr)),String(value(boost(expr))),
 ]),
};
const base={
 caption:'式が数字一つだけのときに、約束が成り立つ理由',
 columns:['項目','結果'],
 rows:[['もとの値','葉の数に書いた値そのもの'],['葉の数','一つ'],['増やした後','もとの値に1を足す']],
};
const combine={
 caption:'大きい式の値と葉の数は、それぞれ子の結果を足す',
 columns:['段階','確かめる内容'],
 rows:[
  ['帰納法の仮定','左の部分式と右の部分式で、それぞれ増える数は葉の数'],
  ['値を求める規則','左右で増やした値を足す'],
  ['式全体','もとの左右の値の和に、左右の葉の数の和を足した結果と同じ'],
 ],
};
const scope={
 caption:'小さな試しと、式の作り方全体を対象にした証明を分ける',
 columns:['方法','確かめる範囲'],
 rows:[
  ['決めた木で実行','選んだ大きさや形で値を比較'],
  ['葉の規則と結合の規則を証明','この定義で作る任意の有限の式'],
  ['別の演算を加える','その演算の規則は別に証明する'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopInductionThroughTreesTrials={
 base:step([
  '葉一つならもとの値はその数字で、値を1増やすと葉の数だけ増えます。',
  '葉だけの式には、二つの部分式の性質を仮定します。',
  '葉の数字が0なら、値を増やしても結果は0のままです。',
 ],0,[
  '一つの葉では、書いた数字が何であっても同じ理由を使えます。',
  '式が葉だけのとき、左右の部分式はありません。',
  '葉が0なら、1増やした後は1になります。',
 ],base),
 combine:step([
  '大きい式の性質そのものを、始めから仮定します。',
  '左右それぞれの小さい式の性質を使い、値と葉の数を足して式全体を示します。',
  '左の部分式の性質だけ使い、右の部分式の葉は数えません。',
 ],1,[
  '使える仮定は、直接の小さい部分式についてのものです。',
  '両方の部分式の性質を使って、式全体の性質を調べられました。',
  '式全体には右側の値も葉も含まれます。',
 ],combine),
 examples:step([
  '三つの葉があるので、もとの値6は一つだけ増えて7になります。',
  '葉ごとに値を増やすと、葉の数は6に倍増します。',
  'もとの値6に葉の数3を足した9になります。葉の数は変わりません。',
 ],2,[
  '数字が書かれた各葉で1ずつ増えます。',
  '葉の形は変えず、書かれた値だけを変更します。',
  '証明の計算を、三つの葉を持つ例でも確かめられました。',
 ],examples),
 scope:step([
  '葉と結合の両方の規則を証明すれば、この作り方の有限の式に適用できます。',
  '大きな例を一つ試せば、任意の式の規則を証明したことになります。',
  '足し算の結合を証明すれば、次にどんな演算を加えても同じ証明が使えます。',
 ],0,[
  '式の足場となる場合と、組合せで広がる場合を使って証明できました。',
  '大きさを変えた実行例は、規則のすべての場合の証明とは区別します。',
  '別の演算では、値を求める規則が変わるため場合を追加します。',
 ],scope),
};
