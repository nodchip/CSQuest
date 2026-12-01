import {pouchCases,pouchReplay} from './generic-pouch.js';

const pouches={
 caption:'袋の設計と入れられる値',
 columns:['用意した袋','数を試す','灯りを試す','届いた品数'],
 rows:Object.values(pouchCases).map(({name,design,type})=>{
  const other=type==='number'?'light':'number';
  const setup=design==='generic'?[design,'type-'+type]:[design];
  const trace=pouchReplay([...setup,'put-'+other,'put-'+type,'put-'+type,'deliver']);
  return [name,...['number','light'].map(test=>test===trace.type?'入る':'型が合わない'),trace.count];
 }),
};
const reading={
 caption:'型Tを決めると結果の型も決まる',
 columns:['渡した列','Tの型','返る型','値'],
 rows:[
  ['数2と3','u8','Option<&u8>','Some(&2)'],
  ['点灯と消灯','bool','Option<&bool>','Some(&true)'],
  ['空の数の列','u8','Option<&u8>','None'],
 ],
};
const constraints={
 caption:'型Tに約束を付ける場合',
 columns:['先頭や大小を扱う道具','型の条件','使える操作'],
 rows:[
  ['preview<T>','要素が同じT','先頭があれば参照を返す'],
  ['before<T>','要素が同じT','任意のTの値に小なり比較は使えない'],
  ['before<T: PartialOrd>','TがPartialOrdを実装','同じ型の二つの値に小なり比較を使う'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedPouchTrials={
 design:single([
  'どちらの中身にも対応する袋を一つ作り、袋を使うごとに数用か灯り用かを型Tで決めます',
  '数専用の袋を灯りに使っても、いつも自動で数に変わります',
  '型Tなら同じ袋にどんな値を混ぜても、取り出すと全て元と同じ種類で扱えます',
 ],0,[
  '一つのジェネリックな設計を、数の型にも灯りの型にも使えます。',
  '数専用の設計は、灯りを入れられる型まで自動で広がりません。',
  'この袋を作るときに要素の型が決まります。別の型の品を入れるには別の設計が必要です。',
 ],pouches),
 contract:single([
  '数の列しか受け取らない関数と、灯りの列しか受け取らない関数を常に別に用意します',
  '渡すものと返す答えで同じ T を使う preview<T>(values: &[T]) -> Option<&T> を選ぶ',
  '渡す列の T と関係のない種類を答えに決め、どんな列でもその値を返す',
 ],1,[
  '列の先頭を得るだけなら、二種類で共通の操作として定義できます。',
  'Tが数なら数への参照、Tが真偽なら真偽への参照を返せます。空ならNoneです。',
  '別の型に変える操作を指定していません。先頭の参照には要素と同じ型Tを使います。',
 ],reading),
 collection:single([
  'Vec<u8>に点灯のtrueを入れた後でも、途中の要素をすべてu8として扱えます',
  'Vecの型を最初に一つ決めると、他の型を選んだVecを別に作れません',
  'Vec<u8>とVec<bool>を別々に作れます。型をそろえて追加し、先頭を得る共通の関数に渡せます',
 ],2,[
  'Vec<u8>の要素はu8です。真偽を入れようとすると型が合いません。',
  '設計は一つです。数のときと灯りのときで、違う型を使えます。',
  '型を守って使えば、同じライブラリと関数を選びながら、異種の値を混ぜる誤りを防げます。',
 ],pouches),
 bound:single([
  '先頭を取るだけならTに大小の条件は不要です。二つの値を小なりで比較する関数には、例えばTにPartialOrdの条件を付けます',
  '型Tが何か分かっていなくても、どんな二つの値でも小なりで比べられます',
  '大きさを比較できる型に絞ると、もはや複数の型では使えません',
 ],0,[
  'ジェネリックな処理で必要な操作に合わせて、型に条件を付けられます。',
  '任意の型に小なり比較が定義されているわけではありません。',
  '同じ条件を満たす複数の型で、条件を付けた関数を利用できます。',
 ],constraints),
};
