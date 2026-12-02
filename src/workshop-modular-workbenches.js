const designs={
 caption:'仕事の境界を分け、必要なものだけ共有する',
 columns:['担当','自分で持つもの','呼ぶ先'],
 rows:[
  ['配達','受取りと各荷物の料金の記録','共通料金'],
  ['台帳','各荷物の集計と合計の記録','共通料金'],
  ['共通料金','重さから料金を返す規則','配達や台帳の内部には依存しない'],
 ],
};
export const feePolicies=[
 {name:'元の規則',fee:weight=>weight*2+1},
 {name:'内部だけ変更',fee:weight=>weight+weight+1},
 {name:'基本料金を落とした版',fee:weight=>weight*2},
];
export const samples=[0,2,4];
const examples={
 caption:'同じ使い方のまま、内部の料金の計算を入れ替える',
 columns:['共通料金の版','配達の各料金','台帳の合計'],
 rows:feePolicies.map(({name,fee})=>{
  const fees=samples.map(fee);
  return [name,fees.join('、'),String(fees.reduce((total,value)=>total+value,0))];
 }),
};
const boundary={
 caption:'共通の部品は、利用する側の細かい作業から離す',
 columns:['設計','依存の向き','確認すること'],
 rows:[
  ['共通の料金を利用','配達 → 共通料金、台帳 → 共通料金','利用側は公開の料金の操作だけを使う'],
  ['料金で台帳の内部を参照','台帳 → 共通料金 → 台帳','依存が一周する。台帳を用意しないと単独で試しにくい'],
  ['料金に必要な値を渡す','利用側から公開の操作に値を渡す','内部の記録や表示は持ち込まない'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopModularWorkbenchesTrials={
 designs:step([
  '配達と台帳が互いに内部を書き換え、料金の計算を二つに分けます。',
  '配達と台帳は別の担当にし、料金だけを共通の公開操作として呼びます。',
  '共通料金から、配達と台帳のすべての操作を直接実行します。',
 ],1,[
  '料金が二箇所に分かれると、片方だけ変更したときに答えがずれます。',
  '担当の境界を決め、必要な操作を一つ共用できました。',
  '共用する部分の担当は、重さから料金を返すことに絞ります。',
 ],designs),
 examples:step([
  '使い方と結果が同じ版に置き換え、配達の各料金と台帳の合計を確認します。',
  '同じ名前の操作なら、料金を変えても両方の結果は変わりません。',
  '共通料金の内部を書き換えるたび、呼ぶ側も必ず書き直します。',
 ],0,[
  '入れ替えても約束を保つ版と、料金が変わる版を区別できました。',
  '操作の名前が同じでも、料金を計算する規則が変われば結果も変わります。',
  '公開の使い方と約束を保つなら、呼ぶ側の変更を抑えられます。',
 ],examples),
 boundary:step([
  '料金を計算するたびに台帳の内部を読めば、依存は減ります。',
  '料金の規則を全ての部品へ書き写し、どの部品も試しません。',
  '料金に必要な値を公開の操作へ渡し、共通料金から台帳の内部へ戻る依存を除きます。',
 ],2,[
  '共通の部品が利用側を呼ぶと、その利用側も用意しないと試しにくくなります。',
  '規則を共用し、利用側の結果も合わせて試せます。',
  '共用する部品の使い方と依存の向きをそろえられました。',
 ],boundary),
};
