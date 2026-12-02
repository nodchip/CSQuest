export const input=[1,2,3,4,5,6,7,8];
export const square=value=>value*value;
export const sum=values=>values.reduce((total,value)=>total+value,0);
const parts=[input.slice(0,4),input.slice(4)].map(group=>{
 const squares=group.map(square);
 return {group,squares,total:sum(squares)};
});
const total=sum(parts.map(part=>part.total));
const fork={
 caption:'二つの仕事を始め、両方の結果がそろってから合流する',
 columns:['段階','作業A','作業B','合計を確かめる'],
 rows:[
  ['cobegin','部分を計算','部分を計算','まだ'],
  ['Aだけ完了',String(parts[0].total),'計算中','まだ'],
  ['coend の合流',String(parts[0].total),String(parts[1].total),String(total)],
 ],
};
const parallel={
 caption:'入力を分けて、同じ操作を独立に実行する',
 columns:['部分','入力','各要素を二乗','部分の合計'],
 rows:parts.map(({group,squares,total},index)=>[String(index+1),group.join('、'),squares.join('、'),String(total)]),
};
export function doubled(values){
 let total=0,i=0;
 for(;i+1<values.length;i+=2)total+=square(values[i])+square(values[i+1]);
 if(i<values.length)total+=square(values[i]);
 return total;
}
const unroll={
 caption:'一回の繰返しで二要素を処理し、余りも扱う',
 columns:['要素数','一要素ずつの場合','二要素ずつの回数','残りの個数','結果'],
 rows:[input,input.slice(0,7),[]].map(values=>[
  String(values.length),String(sum(values.map(square))),String(Math.floor(values.length/2)),String(values.length%2),String(doubled(values)),
 ]),
};
const [a,b]=parts.map(r=>r.total);
const operator={
 caption:'部分結果を結ぶ操作の性質を確認する',
 columns:['処理','Aを先に使う','Bを先に使う','順を替える'],
 rows:[
  ['足し算',String(a+b),String(b+a),'同じ'],
  ['引き算',String(a-b),String(b-a),'違う'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopJoinedBatchesTrials={
 fork:step([
  '一人が部分の合計を出したら、もう一方が終わらなくても両方の結果があると扱います。',
  '二つの仕事を始め、両方が結果を返したことを待って合計します。',
  '一つの仕事だけを始め、それが終わったあとで、二つの仕事を始めたと記録します。',
 ],1,[
  'もう一方の部分を計算するまで全体の合計は決まりません。',
  '枝を始める段階と、両方を待って合流する段階を分けられました。',
  '同時に進められる二つの部分は、結果を待たずに始められます。',
 ],fork),
 parallel:step([
  '値ごとに二乗し、それぞれの範囲で足します。部分を組にするときも同じ平方の処理を使います。',
  '一つの要素を処理するたびに別の作業の共有の数を確認する必要があります。',
  '両方の作業で同じ範囲を処理し、その部分の合計を足します。',
 ],0,[
  '別々の部分の計算は独立で、全ての値を一度ずつ使います。',
  'この変換は各要素の入力だけで決まります。',
  '範囲が重なると、同じ要素の二乗を二重に足してしまいます。',
 ],parallel),
 unroll:step([
  'いつでも二つずつ処理し、要素数が奇数なら最後を無視します。',
  '要素が一つ余ったら、最後の前の値を二度足します。',
  '二つずつ進め、要素数が奇数なら最後の一つを処理します。空なら足す値はありません。',
 ],2,[
  '余った一要素も全体の結果に入れます。',
  '二回数える要素を作らず、残る一つだけ別に処理します。',
  '繰返しを展開しても、偶数・奇数・空で元の合計を保てました。',
 ],unroll),
 operator:step([
  '使う計算が足し算でも引き算でも、合流の順をいつでも入れ替えられます。',
  '整数の足し算なら順を替えても同じですが、部分を引く場合は結果が変わります。',
  '同時に計算した部分の順番は、どんな集約でも必ず元と同じ結果になります。',
 ],1,[
  '部分結果をどの順で使ってよいかは、演算の性質によります。',
  'この足し算では順を替えて同じ合計になり、引き算では違うことを確かめました。',
  '足し算と引き算の結果を比べて、変更してよい順を選びます。',
 ],operator),
};
