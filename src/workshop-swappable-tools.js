class Lantern {
 #oil=2;
 take(){
  if(this.#oil===0)return null;
  this.#oil--;
  return '灯火';
 }
}
class BlueLantern extends Lantern {
 take(){const light=super.take();return light===null?null:'青い'+light;}
}
class RecordedLantern extends Lantern {
 log=[];
 take(){const light=super.take();if(light!==null)this.log.push(light);return light;}
}
class RecordedBlueLantern extends BlueLantern {
 log=[];
 take(){const light=super.take();if(light!==null)this.log.push(light);return light;}
}
const tint=color=>next=>()=>{
 const light=next();
 return light===null?null:color+light;
};
const record=log=>next=>()=>{
 const light=next();
 if(light!==null)log.push(light);
 return light;
};
const identity=next=>next;

export function composed(color,recording){
 const lamp=new Lantern(),log=[];
 const shade=color?tint(color):identity;
 const receipt=recording?record(log):identity;
 let take=receipt(shade(()=>lamp.take()));
 return {
  log,
  take:()=>take(),
  changeShade(nextColor){take=receipt(tint(nextColor)(()=>lamp.take()));},
 };
}
export const attempts=lamp=>{
 const results=[lamp.take(),lamp.take(),lamp.take()];
 return [results.map(light=>light??'油切れ').join(' → '),(lamp.log??[]).join('、')||'記録なし'];
};
export const options=[
 ['なし','なし','Lantern',Lantern,undefined,false],
 ['青','なし','BlueLantern',BlueLantern,'青い',false],
 ['なし','あり','RecordedLantern',RecordedLantern,undefined,true],
 ['青','あり','RecordedBlueLantern',RecordedBlueLantern,'青い',true],
];
const pairs={
 caption:'同じ仕様を満たす二つの設計で、各道具を三回使う',
 columns:['色','記録','元の道具を受け継ぐ型紙','継承の結果','合成の結果','継承の記録','合成の記録'],
 rows:options.map(([shade,logging,name,Variant,color,recording])=>{
  const inherited=attempts(new Variant()),assembled=attempts(composed(color,recording));
  return [shade,logging,name,inherited[0],assembled[0],inherited[1],assembled[1]];
 }),
};
export function wireLantern(colorFirst){
  const lamp=new Lantern(), log=[], take=()=>lamp.take();
  const shade=tint('青い'), receipt=record(log);
  const run=colorFirst?receipt(shade(take)):shade(receipt(take));
  return [run(),log[0]];
}
const wiring={
 caption:'どの段階で灯りを記録するか',
 columns:['実行順','最後に受け取る灯り','記録に残る灯り'],
 rows:[['点灯 → 色 → 記録',true],['点灯 → 記録 → 色',false]].map(([label,colorFirst])=>[label,...wireLantern(colorFirst)]),
};
const changedShade=composed('青い',true);
const before=changedShade.take();
changedShade.changeShade('赤い');
const after=changedShade.take(),empty=changedShade.take();
const change={
 caption:'色を交換して同じ道具を使い続ける',
 columns:['操作','結果','記録'],
 rows:[
  ['交換前に使う',before,changedShade.log[0]],
  ['赤に交換して使う',after,changedShade.log[1]],
  ['もう一度使う',empty??'油切れ',String(changedShade.log.length)+'回'],
 ],
};
const costs={
 caption:'道具の型紙を替える場合と、手順をつなぎ直す場合',
 columns:['足す色','記録なしと記録ありの型紙','合成の部品案'],
 rows:[
  ['青（既存）','BlueLantern、RecordedBlueLantern','tint(青) と、必要に応じて record'],
  ['赤（追加）','RedLantern、RecordedRedLantern','tint(赤) と、同じ record'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSwappableToolsTrials={
 base:step([
  '継承では各クラスに油の残量や点検を全て複製する必要があります。',
  '継承では親の油の規則を再利用し、色や記録を追加できます。合成でも同じ灯りの処理に色と記録を重ねられます。',
  '合成にすると油切れでも色と記録の処理を実行した回数だけ灯りを出せます。',
 ],1,[
  '継承した take を呼ぶと、同じ油の規則を使えます。',
  '共通の油の規則を一か所に置いたまま、四つの組合せを二つの方式で作れました。',
  '油切れでは灯りも記録も増えない決まりを、両方式で守ります。',
 ],pairs),
 order:step([
  '内側から点灯、色、記録の順にします。記録には色を付けた灯りを渡します。',
  '記録してから色を付けます。記録はいつも最終色を自動で読みます。',
  '記録係は点灯を呼ばずに、色が付いたと判断します。',
 ],0,[
  '渡された点灯処理を呼ぶ関数を重ねて、色が付いた結果を記録できます。',
  '色を付ける前に記録すると、確定した色が記録に入りません。',
  '灯りの有無と色を得るには、内側の処理を呼ぶ必要があります。',
 ],wiring),
 swap:step([
  '色を替えたときに、新しい油と新しい記録を必ず作ります。',
  '色と記録は常に同じ部品です。色を替えると記録を付けられません。',
  '色の関数を交換して、同じ灯りの油と同じ記録を保ちます。',
 ],2,[
  '色を付ける処理と油を持つ灯りは別です。',
  '色の処理を入れ替えて、記録の処理は再利用できます。',
  '交換の前後で油を分けず、最後に油切れになることを確かめられました。',
 ],change),
 tradeoff:step([
  'どんな設計でも、継承を使うと必ず同じ数のクラスを増やす必要があります。',
  '元の型紙を受け継ぐ案では、赤の二通りの組み合わせに子の型紙を足します。部品を組む案では、渡す色の札を替えられますが、手順を重ねる順を決める必要があります。',
  '合成では部品をつなぐ規則が不要なので、色と記録の順番を決めても結果は常に同じです。',
 ],1,[
  '別の継承案なら組合せを固定せずに設計できます。ここでは示した二方式の変更を比べます。',
  '親で共通の処理を再利用する利点と、合成で変更を独立に扱う代わりの設計上の費用を比べました。',
  '関数を重ねる順で、記録に残る文字が変わります。',
 ],costs),
};
