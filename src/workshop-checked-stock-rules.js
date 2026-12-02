export function ship(before,requested,obtain){
 if(!Number.isInteger(requested)||requested<0||requested>before)return ['事前条件の違反','実行しない',String(before)];
 const after=obtain(before,requested);
 if(after<0)return ['不変条件の違反',String(after),String(before)];
 if(after!==before-requested)return ['事後条件の違反',String(after),String(before)];
 return ['全条件を確認',String(after),String(after)];
}
const rules={
 caption:'動かす前、動かした後、記録を保つ間に調べる性質',
 columns:['条件','調べる時点','この道具で調べること'],
 rows:[
  ['事前条件','処理に入る時','受け付ける個数は0以上で、在庫以下の整数'],
  ['事後条件','処理の結果を受け取る時','処理前の数から指定の個数だけ減っている'],
  ['不変条件','有効な在庫記録を保つ時','記録した在庫は常に0以上'],
 ],
};
const normal=(before,requested)=>before-requested;
const trialCases=[
 {title:'在庫4から1個使う',requested:1,obtain:normal},
 {title:'在庫4から5個使う',requested:5,obtain:normal},
 {title:'在庫4から1個使うが、誤って加える',requested:1,obtain:(before,requested)=>before+requested},
 {title:'在庫4から1個使うが、計算が負の値を返す',requested:1,obtain:()=>-1},
];
const results={
 caption:'確認に失敗した結果は、在庫の記録に移さない',
 columns:['場面','条件の確認','処理が返した数','記録に残す数'],
 rows:trialCases.map(({title,requested,obtain})=>[title,...ship(4,requested,obtain)]),
};
const checks={
 caption:'言語の機能で条件を指定し、失敗した場所を確かめる',
 columns:['指定する条件','Clojure の仕組み','この例で分かること'],
 rows:[
  ['入力の条件',':pre','処理を始める前、在庫4に対し5個の要求を検出'],
  ['入出力の関係と残す値の条件',':post','戻るとき、計算を間違えた値を検出'],
  ['在庫がある場所で共通の条件','assertで表明、または更新に使う契約へ組み込む','すべての変更経路で適切な位置に置く必要がある'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCheckedStockRulesTrials={
 rules:step([
  '事前条件は値の減り方、事後条件は処理に入る前の個数、不変条件は使った品の名前です。',
  '処理の入口で要求の範囲を調べ、処理の出口で指定の数だけ減ったかを調べ、どの記録でも負にならないようにします。',
  '条件はすべて同じなので、結果が出た後だけ調べます。',
 ],1,[
  '処理前に必要な条件、処理後の約束、記録で常に保つ条件を区別します。',
  '在庫を変える前、変えた後、記録を保つ範囲に対応する条件を選べました。',
  '結果が出るまで待つと、処理を始めてよいかを事前に判断できません。',
 ],rules),
 results:step([
  '5個を要求したら実行せず、計算が5や−1を返した場合も記録の4を保ちます。1個を正しく使った場合だけ3を記録します。',
  '5は0以上なので、誤って加えた計算が返しても記録してかまいません。',
  '使いたい数が多くても、処理の結果を記録してから確かめます。',
 ],0,[
  '入口での拒否と出口での拒否を区別し、正しい結果だけを記録できました。',
  '0以上でも、決めた個数だけ減る必要があります。',
  '先に要求の範囲を確かめ、違反した計算結果も記録へ移さないようにします。',
 ],results),
 checks:step([
  'どの条件も入力欄に一つだけ書けば、別の場所からの書換えも自動的に検査します。',
  '出口の条件を省き、表明だけを一度実行します。',
  '言語の事前・事後の検査を使い、記録が変わる箇所では共通の条件も確かめます。',
 ],2,[
  '一つの場所で検査しても、別の変更経路ではその検査を通らないときがあります。',
  '入口や途中の表明に加えて、処理後に入出力の関係を確認できます。',
  '実際にどの地点で検査が働くかを確認できました。',
 ],checks),
};
