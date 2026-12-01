import {polyViewsItems,polyViewsModes,polyViewsRun} from './polymorphism-views.js';
import {loweringAccept,loweringCases} from './generic-lowering.js';

const views={
 caption:'許す型の約束と、もとの動作',
 columns:['入口の見方','数の石','言葉の札','灯りの珠'],
 rows:Object.entries(polyViewsModes).map(([mode,name])=>[
  name,...Object.entries(polyViewsItems).map(([item,kind])=>polyViewsRun(mode,item).accepted?kind+'を同じ種類で返す':'この規則では使えない'),
 ]),
};
const lowering={
 caption:'型の確認と実行用の手順を分ける',
 columns:['試した組合せ','型消去を使う場合の型確認','型ごとに作る場合の型確認'],
 rows:Object.entries(loweringCases).map(([id,{name}])=>[
  name,...['erase','specialize'].map(mode=>loweringAccept(mode,id)?'通る':'拒む'),
 ]),
};
const compiled={
 caption:'ジェネリックな定義を実行に近づける例',
 columns:['言語の例','道具を組み上げる前の種類の印','実行用の違い'],
 rows:[
  ['Java','Bag<Rune> と Bag<Bottle>','種類を示す印を作業前の確認に使い、印を省いた後も必要な場所には値の種類を確かめる手順を残す'],
  ['Rust','Tをu8またはu64にしたcopy_value','型ごとに特化したu8用・u64用の二つの手順を観察'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTypesInUseTrials={
 permit:single([
  '数の石と言葉を許す規則を付ければ、道具そのものは灯りを返せなくなったことを意味します',
  '道具を使うときに型の規則を課す門では、数や言葉だけを受け付け、灯りの品は入口で拒みます',
  '型の規則を課す門を作っても、どの型の値を許すかは考えません',
 ],1,[
  'ここでは、もとの道具がどう働くかと、型の規則が何を許すかを分けます。',
  '規範的な見方の例です。型は、使ってよい値の種類と、返る値に対する約束を表せます。',
  'この門は受け取る品の種類を絞り、約束した範囲で使わせます。',
 ],views),
 describe:single([
  'もとの道具は受け取った品を同じ種類で返します。数・言葉・灯りの三例から、その関係を型で説明する見方があります',
  '元の振る舞いを説明するには、使える品を数だけに狭める必要があります',
  '三例で同じ種類を返せば、どんな種類でも必ず同じ結果と証明できます',
 ],0,[
  '記述的な見方の例です。型が既存の動作を表す場合、この門を追加してももとの動作を変えません。',
  '観察された振る舞いを、別の制限を設けずに記述できます。',
  '固定した三種類の観察です。すべての入力で成り立つには、定義や分析から根拠を示す必要があります。',
 ],views),
 lower:single([
  '単相化では、どの型にも必ず同じ実行用コードを使います',
  '型消去を使うと、ソースに指定した数用の袋にもどんな型が入るようになります',
  '型を検査した後、Javaの型消去と、Rustで具体的な型ごとに特化する方法を区別します',
 ],2,[
  '単相化では実際に使われる具体的な型に置き換えて、型に合わせた手順を用意します。',
  'コンパイル時に調べる型の約束と、実行用コードに型の情報をどう残すかを分けます。',
  '種類の印の残し方が違っても、この見本では道具を組む前に種類が合うか確かめます。',
 ],compiled),
 trade:single([
  'どちらの模型も、印用の袋への薬瓶はコンパイル時に拒みます。実行用コードを共有するか、型別にするかで生成物は変わります',
  'どちらの方式でも、型の違いは実行するまで分かりません',
  '型を分けて作る方が、どのプログラムでも生成物が小さくなります',
 ],0,[
  '値の種類を示す印をどこまで残すかと、書いた手順が種類の決まりに合うかを確かめます。',
  'この例は値を実行用に変える前に、ソースで型が合うか確認します。',
  '特化した手順が増えることがあります。実際の容量や速度は、最適化や使う型にも左右されます。',
 ],lowering),
};
