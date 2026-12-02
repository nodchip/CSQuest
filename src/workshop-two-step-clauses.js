import {hmTruth} from './horn-meaning.js';

export const facts=[['mill','bridge'],['bridge','gate'],['mill','forest'],['forest','market'],['tower','gate']];
export const shortcuts=[['tower','gate']];
export const places={mill:'水車',bridge:'橋',gate:'門',forest:'森',market:'広場',tower:'塔'};
export function paths(from){
 return facts.flatMap(([a,b])=>a===from
  ?facts.filter(([next])=>next===b).map(([,to])=>[b,to]):[]);
}
const proof={
 caption:'二つの事実に同じ中継点があるか',
 columns:['出発','第1の副目標','第2の副目標','到着'],
 rows:paths('mill').map(([middle,to])=>[
  places.mill,'edge(mill, '+middle+')','edge('+middle+', '+to+')',places[to],
 ]),
};
const routes={
 caption:'二歩の道と、別の規則で通れる道',
 columns:['出発','二歩の道で到着','近道で到着','open で到着'],
 rows:['mill','tower'].map(from=>{
  const two=paths(from).map(([,to])=>places[to]);
  const direct=shortcuts.filter(([a])=>from===a).map(([,to])=>places[to]);
  return [places[from],two.join('、')||'なし',direct.join('、')||'なし',[...new Set([...two,...direct])].join('、')];
 }),
};
const yes=value=>value?'真':'偽';
const truth={
 caption:'含意と確定 Horn 節を同じ条件で評価する',
 columns:['前提A','前提B','結論C','(A ∧ B) → C','¬A ∨ ¬B ∨ C'],
 rows:[false,true].flatMap(a=>[false,true].flatMap(b=>[false,true].map(c=>{
  const {rule,clause}=hmTruth(a,b,c);
  return [a,b,c,rule,clause].map(yes);
 }))),
};
const head={
 caption:'二つの小さな問いで同じ目印を使う',
 columns:['置く場所','確かめる内容'],
 rows:[
  ['事実','edge(mill, bridge) と edge(bridge, gate)'],
  ['節の頭部','two(X, Z)'],
  ['節の本体','edge(X, Y), edge(Y, Z)'],
  ['目標','two(mill, gate)'],
  ['副目標','edge(mill, Y) と edge(Y, gate)'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTwoStepClausesTrials={
 rule:step([
  'two(X, Z) が事実で、中継点の Y は二つの副目標に別々に入れます。',
  '辺を事実として記録し、two(X, Z) を頭部、edge(X, Y) と edge(Y, Z) の両方を本体に置く規則を使います。',
  '規則に書かれた二つの edge のうち一つが見つかれば、two(X, Z) が成り立ちます。',
 ],1,[
  'two を求める規則には、両方と共通する中継点が必要です。',
  '事実、規則の頭部と本体、目標と副目標を区別しました。',
  '二歩がつながるには、同じ中継点で二つとも確認します。',
 ],head),
 proof:step([
  '水車から橋を経て門へ、森を経て広場へ行けます。それぞれ同じ中継点で前後の事実を確かめます。',
  '一歩目が橋でも、二歩目が森から出る事実と組み合わせてよいです。',
  '水車から門と広場に直接つながる事実がなければ、二歩の目標は失敗します。',
 ],0,[
  '変数 Y が同じ値にそろった二組の事実があります。',
  '橋と森を別々の値にすると、同じ Y を満たせません。',
  '二歩の目標は、間にある Y を使う二つの副目標で確認します。',
 ],proof),
 alternative:step([
  '塔からは二歩の事実がないので、別の規則を使っても門へは行けません。',
  '二歩と近道の両方があるときだけ、open を真にします。',
  'open の規則を二つ置き、二歩か近道のいずれかで確かめます。塔からは近道で門に行けます。',
 ],2,[
  '近道だけで open を成立させる規則があります。',
  '二つの本体を一つに束ねると、両方の条件が必要になってしまいます。',
  '両方必要な副目標と、どちらかの規則で証明できる目標を区別できました。',
 ],routes),
 truth:step([
  'A と B が真で C が偽でも、含意も節も真です。',
  'A と B が真なら C が必要です。両式が偽なのは A と B が真で C が偽の場合だけです。',
  '含意は真でも、同じ規則を Horn 節にすると常に反対の真偽になります。',
 ],1,[
  '前提をすべて満たし、結論だけが偽の場合に反例になります。',
  '八通りとも含意と節の真偽が一致し、反例は一通りです。',
  '否定した前提か、肯定の結論かを満たす節として書き換えられます。',
 ],truth),
};
