export class Tool {
 static count=0;
 constructor(level){
  this.level=level;
  Tool.count++;
 }
 display(){return 'Tool';}
 stamp(){return 'Tool stamp';}
}
export class Lamp extends Tool {
 display(){return 'Lamp';}
 stamp(){return 'Lamp stamp';}
 adjust(){return 'Adjust';}
}
function inspect(){
 Tool.count=0;
 const a=new Lamp(2),b=new Lamp(4);
 a.level++;
 return {a,b,count:Tool.count};
}
const {a,b,count}=inspect();
const members={
 caption:'Tool と記した札 a から頼める仕事',
 columns:['C# の式','組み上げる前の点検','実行時の結果'],
 rows:[['a.Display()','成功',a.display()],['a.Adjust()','CS1061','—'],['((Lamp)a).Adjust()','成功',a.adjust()]],
};
const dispatch={
 caption:'受け継いだ仕事を置き換える場合と、同じ名の別の仕事を置く場合',
 columns:['C# の式','選ばれる定義','結果'],
 rows:[
  ['a.Display()','実際の型 Lamp の override',a.display()],
  ['a.Stamp()','式の型 Tool の Stamp',Tool.prototype.stamp.call(a)],
  ['((Lamp)a).Stamp()','式の型 Lamp の new Stamp',a.stamp()],
 ],
};
const fields={
 caption:'二つのインスタンスの値と、型で共有する値',
 columns:['C# の式','値を持つ場所','結果'],
 rows:[
  ['a.Level','最初のインスタンス',String(a.level)],
  ['b.Level','二番目のインスタンス',String(b.level)],
  ['Tool.Count','型が持つ一つの値',String(count)],
  ['a.Count','インスタンスから静的フィールドを参照','CS0176'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLabeledLampsTrials={
 access:step([
  '実際の型が Lamp なので、変数 a から a.Adjust() を直接呼べます。',
  'a は Tool として宣言しているので、Tool にない Adjust はそのまま呼べません。Lamp へキャストした後は呼べます。',
  'a を Tool として宣言すると、実際の道具も Lamp から Tool に変わり、キャストできません。',
 ],1,[
  '呼出しの可否を調べるときは、式のコンパイル時の型を使います。',
  'コンパイル時の型が Tool の式には Adjust がありません。ここでは実際に Lamp なので、キャストを通ります。',
  '式の型が Tool でも、中にあるインスタンスは Lamp のままです。',
 ],members),
 calls:step([
  '仮想の a.Display() も a.Stamp() も、常に実際の型 Lamp が決めます。',
  '仮想の a.Display() も a.Stamp() も、常に変数の宣言型 Tool が決めます。',
  'a.Display() は Lamp の上書きを使い、a.Stamp() は Tool を使います。Lamp へキャストして Stamp を呼ぶと Lamp の定義を使います。',
 ],2,[
  'Stamp は仮想メソッドの上書きでなく、同じ名前の別の定義を隠す例です。',
  'Display は仮想メソッドなので、実際の型の上書きを呼びます。',
  '宣言型から候補を決める段階と、実際の型から仮想メソッドの本体を選ぶ段階を区別しました。',
 ],dispatch),
 storage:step([
  'a.Level は3、b.Level は4、Tool.Count は2です。C# では静的な Count を Tool.Count として読みます。',
  'a.Level を増やすと b.Level も5になります。Count はインスタンスごとに1です。',
  '個別に値は変わりますが、Tool.Count は a.Count を使わないと読み出せません。',
 ],0,[
  '二つの Level は別々に持ち、静的な Count はこの型に一つあります。',
  '変更したのは a の Level です。Count は二つの生成を一か所で記録しています。',
  'この C# の例では、静的なメンバーをインスタンスから参照できません。',
 ],fields),
};
