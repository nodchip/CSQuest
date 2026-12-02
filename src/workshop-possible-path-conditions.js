export const inputs=[0,1,2,3,4,5,6,7,8];
export const rules={
 raised:{label:'3以上',guard:n=>n>=3,formula:'n − 3',run:n=>n-3},
 low:{label:'3未満',guard:n=>n<3,formula:'n + 2',run:n=>n+2},
};
const symbolic={
 caption:'同じ入力について、条件と結果の式を分けてたどる',
 columns:['通る条件','経路に沿った式','使える入力'],
 rows:Object.values(rules).map(rule=>[rule.label,rule.formula,inputs.filter(rule.guard).join('、')]),
};
export function witnesses(rule,problem){
 return inputs.filter(n=>rule.guard(n)&&problem(rule.run(n)));
}
const questions=[
 {rule:rules.raised,condition:'結果が0未満',problem:result=>result<0},
 {rule:rules.low,condition:'結果が4',problem:result=>result===4},
 {rule:rules.low,condition:'結果が6より大きい',problem:result=>result>6},
];
const solve={
 caption:'入力の範囲、経路の条件、探す結果を同時に満たすか',
 columns:['経路','探す結果','制約を満たすか','成り立つ入力'],
 rows:questions.map(({rule,condition,problem})=>{
  const possible=witnesses(rule,problem);
  return [rule.label,condition,possible.length?'SAT（成立）':'UNSAT（不成立）',possible.join('、')||'なし'];
 }),
};
const replay={
 caption:'見つけた入力が、実際にその経路を通るか試す',
 columns:['入力','通った条件','結果'],
 rows:[2,3,8].map(n=>{
  const rule=rules.raised.guard(n)?rules.raised:rules.low;
  return [String(n),rule.label,String(rule.run(n))];
 }),
};
const review={
 caption:'解の有無を何に使えるかを決める',
 columns:['結果','わかること','次に行うこと'],
 rows:[
  ['SAT','指定した制約を満たす入力がある','入力を使って実行し、想定の経路と結果を照合'],
  ['UNSAT','指定した制約を満たす入力はない','経路の条件、入力の範囲、結果の式が仕様に合うか照合'],
  ['結果なし','時間制限などで判定できない場合がある','制約や手法を見直す。成立しないとみなさない'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPossiblePathConditionsTrials={
 symbolic:step([
  '3以上の経路でも、3未満の経路でも、同じ計算を行います。',
  '3以上ならn − 3、3未満ならn + 2と、経路ごとに条件と結果を残します。',
  'nを3に決めてから、二つの経路の両方を通ったとみなします。',
 ],1,[
  '通る条件に応じて、計算に使う式が変わります。',
  '入力を一つに決めず、経路の条件と結果を残せました。',
  '入力が3の場合は、3以上の経路だけを通ります。',
 ],symbolic),
 solve:step([
  '3以上で負の結果はなく、3未満で結果4の入力は2、3未満で結果6より大きい入力はありません。',
  '3以上の経路で負になる入力が必ず一つあります。',
  '結果4を出すので、3未満の経路には入力4を選びます。',
 ],0,[
  '経路と結果を同時に満たす条件を調べ、一つの入力2を見つけました。',
  'nが3以上なら、3を引いても負にはなりません。',
  '入力と結果は別です。nが3未満でn + 2が4になる値を探します。',
 ],solve),
 replay:step([
  '入力2で3以上の経路に入り、結果は−1です。',
  '入力2だけを使えば、すべての経路を通ったと記録できます。',
  '入力2は3未満を通って結果4、境目の3は3以上を通って結果0です。',
 ],2,[
  '境目の3より小さい値は、足す方の経路へ進みます。',
  '一つの実行が通るのは、この例では二つの経路の片方です。',
  '見つけた入力と境目の入力を実行し、予想と同じか確かめられました。',
 ],replay),
 review:step([
  '成立する入力がないと出れば、範囲を変えても絶対に入力はありません。',
  '成立なら例を実行し、不成立なら使った条件と範囲を確認します。判定できなかった場合は区別します。',
  '判定できない場合は、成立しないと考えて先へ進みます。',
 ],1,[
  '入力の範囲や経路を変えると、別の制約になるため結果は変わることがあります。',
  '解が見つかった意味と、条件の下で解がない意味を使い分けられました。',
  '判定できないことは、制約が成立しないという結果と異なります。',
 ],review),
};
