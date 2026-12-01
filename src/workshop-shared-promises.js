const status=light=>light()+1;
const light={Lamp:()=>3,Tower:()=>5};

const python={
 caption:'Python の見本で、残りを補う型紙と、仕事を足す型紙を組み合わせる',
 columns:['道具の型紙','インスタンス','status()','追加の操作'],
 rows:[
  ['Lamp','作成できる',String(status(light.Lamp)),'鈴を鳴らす'],
  ['Tower','作成できる',String(status(light.Tower)),'鈴なし'],
  ['Unfinished','TypeError','—','—'],
 ],
};
const rust={
 caption:'Rust の見本で、必ず用意する仕事と、もとからある手順を見分ける',
 columns:['型','必須の light','status の結果'],
 rows:[...Object.entries(light).map(([name,method])=>[name,String(method()),String(status(method))]),
  ['Missing','未実装','E0046']],
};
const names={
 caption:'同じ名前の操作を持つ二つのトレイト',
 columns:['呼び方','使う定義','結果'],
 rows:[
  ['Lamp.status()','Light と Record の status が候補','E0034'],
  ['Light::status(&Lamp)','Light の既定の status',String(status(light.Lamp))],
  ['Record::status(&Lamp)','Record の既定の status','9'],
  ['Tower.status()','Light の status のみ候補',String(status(light.Tower))],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedPromisesTrials={
 abstract:step([
  '未完成の Unfinished も作れます。鈴を持っていれば light() を実装したことになります。',
  'Lamp と Tower は light() を実装したので作れます。Unfinished は light() がなく、作れません。',
  '親に抽象操作があるので、子が light() を実装してもどれも作れません。',
 ],1,[
  '追加の鈴のメソッドは、必須の light() を提供しません。',
  '具体的な light() を備えた二つの子だけ、インスタンスを作れます。',
  '継承した抽象メソッドを具体化すると、子のインスタンスを作れます。',
 ],python),
 mixin:step([
  'Chime には鈴の操作だけを置きます。鈴が必要な Lamp に加え、Tower は加えずに照明として使えます。',
  'Chime を継ぐと、抽象基底の Light の点灯の約束を外せます。',
  'Chime は Lamp にしか使えません。別の種類で鈴を使うには同じ処理を書き直します。',
 ],0,[
  'Light が要求する点灯と、Chime が加える鈴を分けられました。',
  'Chime の操作を加えても、Light の抽象メソッドを実装する必要があります。',
  '鈴を鳴らす独立した処理を持ち、必要な種類に加える例です。',
 ],python),
 trait:step([
  'Light に status の処理があるので、各型は light の処理を書かずに使えます。',
  '各型は必ず status も書き直します。トレイトには共通の処理を置けません。',
  '各型が light を実装します。status はトレイトにある既定の処理を使えます。',
 ],2,[
  '既定の status は light の結果を使います。light は各型で実装します。',
  '処理が書いてあるメソッドは既定として使えます。',
  '必須のメソッドと、共通で使える既定のメソッドを分けられました。',
 ],rust),
 names:step([
  'Lamp.status() は最後に実装した Record を自動で使います。',
  'Light::status(&Lamp) と Record::status(&Lamp) を使い分けます。名前だけではどちらか決まりません。',
  'Tower も二つの候補を持つので status() を呼べません。',
 ],1,[
  '実装の記述順で同名のトレイトのメソッドは選ばれません。',
  '呼び出しで使うトレイトを指定すると、二つの定義を区別できます。',
  'Tower が実装しているトレイトは Light だけなので、ここでは候補を選べます。',
 ],names),
};
