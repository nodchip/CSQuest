import {overloadResult} from './overload-dispatch.js';

const names={
 base:'Lamp',
 fire:'MoonLamp',
};
const visits={
 caption:'渡す札に書かれた種類と、実際の灯り',
 columns:['式','見える型','選ばれる手順','実行時の結果'],
 rows:[
  ...[['Inspect(moon)','fireFire'],['Inspect(lamp)','baseFire']].map(([call,visitor])=>{
   const selected=overloadResult('fire',visitor);
   const type=names[selected.parameter];
   return [call,type,'Inspect('+type+')',type==='Lamp'?'inspect:lamp':'inspect:moon'];
  }),
  ['lamp.Signal()','Lamp','Lamp.Signal() の仮想メソッド','moon'],
 ],
};
const numbers={
 caption:'渡されたものに合う手順を比べる',
 columns:['呼出し','候補の型','結果'],
 rows:[
  ['Quantity(2)','int、long','変換なしの int'],
  ['Quantity(2L)','int、long','long'],
  ['OnlyWide(2)','long','暗黙の int → long'],
  ['Pick(2, 2)','(long, int)、(int, long)','一方が全体で優れず曖昧'],
 ],
};
const ways={
 caption:'複数の型に対する四つの仕組み',
 columns:['仕組み','型から何を決めるか','工房での例'],
 rows:[
  ['パラメータ多相','値の型を埋めて共通の手順を使う','Echo<T> に数や文字を渡し同じ値を返す'],
  ['サブタイプ多相','上位型の約束で下位型を扱う','Lampとして受け取ったMoonLampがmoonを返す'],
  ['オーバーロード','受け取れる種類などから、使える手順を選ぶ','Quantity(int)とQuantity(long)'],
  ['型変換','値を別の型として扱えるようにする','OnlyWide(long)にintを渡す'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLampDispatchTrials={
 upcast:single([
  'MoonLampをLampに代入すると、実際の品も新しい普通のLampに置き換わります',
  'MoonLampをLampとして受け取るには、必ず値を変換する関数を手書きします',
  'Lamp型の約束で受け取れます。参照している実際の品は同じMoonLampです',
 ],2,[
  '札を親の種類として扱っても、指している実物は同じ MoonLamp です。',
  'C#の派生クラスから基底クラスへの参照変換は暗黙に行えます。',
  '上位型で使える操作を通して同じMoonLampを扱えます。逆向きに派生型として受け取る場合は別の検査が必要です。',
 ],visits),
 overload:single([
  '実際には同じMoonLampなので、Inspect(moon)もInspect(lamp)もMoonLamp版です',
  'Inspect(moon) は MoonLamp 版、Inspect(lamp) は Lamp 版。C# のこの見本では、渡す札に書かれた種類で手順を選ぶ',
  'Lamp版を定義しておけば、MoonLamp版はどちらの式からも呼べません',
 ],1,[
  '二つの変数が同じ品を指していても、宣言の型が異なります。',
  '同じ名の手順がいくつもあるときは、渡す札に書かれた種類を見て、使える中から一番よく合う手順を選びます。',
  'より具体的な候補に合う型の札を使えば、MoonLamp版が呼ばれます。',
 ],visits),
 virtual:single([
  'lamp.Signal()にはLampの仮想メソッドを選び、実行時にMoonLampで上書きした手順が選ばれてmoonになります',
  'Lampの札で扱うので、実行しても必ずlampになります',
  '実行時の値が変わると、静的なInspect(lamp)の候補も後から変わります',
 ],0,[
  '呼出せる手順は静的な型で調べ、仮想メソッドの実装は実際の品の型で選びます。',
  '仮想メソッドなら、派生型の上書きが使われます。',
  'このInspectの呼出しと、仮想メソッドの実装を選ぶ処理は別です。',
 ],visits),
 numbers:single([
  '2をlongに変換できるので、Quantity(2)は必ずlong版を選びます',
  'Pick(2, 2)の候補が二つあれば、先に書いた方が選ばれます',
  'Quantity(2)はint版、OnlyWide(2)はintをlongへ変換。Pick(2, 2)は優劣が一つに決まらず曖昧です',
 ],2,[
  '渡した種類が int なら、そのまま受け取る手順を、long に移し替える手順より先に選びます。',
  '一方は一つ目、もう一方は二つ目で変換なしです。最良の一つを決められません。',
  '変換できる候補を残し、変換の良さを比べます。曖昧なままならこの呼出しを実行できません。',
 ],numbers),
 compare:single([
  '共通の型変数、上位型としての利用、同名の候補選び、別の型に変換する処理を区別します',
  '型変数で共通化する場合も、いつでも同じ名前の別手順を手作業で用意する必要があります',
  '札を親の種類として扱うことと、渡す札の種類で手順を選ぶことはいつでも同じ',
 ],0,[
  '一つの名前で複数の型を扱う方法にも、使う型や処理を決める時点と意味に違いがあります。',
  '同じ手順を複数の型で使いたい場合に型変数を使えます。',
  '親の種類にそろえて仕事を頼む場合と、渡す札の種類を比べて手順を選ぶ場合を分けます。',
 ],ways),
};
