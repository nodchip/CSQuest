const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const orders=[['アオ','東'],['ビオ','東'],['ビオ','西']];
const storehouses=[['東','青'],['西','赤']];
function combine(left,right){
 return left.flatMap(([person,village])=>right.filter(([location])=>location===village)
  .map(([,color])=>[person,village,color]));
}
function projection(rows,first,second){
 return [...new Set(rows.map(row=>JSON.stringify([row[first],row[second]])))].map(pair=>JSON.parse(pair));
}
const assembled=combine(orders,storehouses);
const joined=table('人・倉庫・判の記録を復元する',['人','倉庫','判の色'],assembled);
const orphan=[...storehouses,['北','黄']];
const conflict=[...storehouses,['東','緑']];
const roundTripCases=[['両表の倉庫が対応する',storehouses],['注文にない倉庫の情報も入れた',orphan],['同じ倉庫に二種類の判を置いた',conflict]];
const constraints=table('復元した表をもう一度分ける',['分けた表の条件','結び直した行','戻った倉庫と判','業務の条件'],
 roundTripCases.map(([label,right])=>{
  const rows=combine(orders,right);
  const back=projection(rows,1,2);
  return [label,rows.length,back.map(pair=>pair.join('・')).join('、'),
   right.length!==new Set(right.map(([location])=>location)).size?'一倉庫一色と合わない':back.length!==right.length?'倉庫の一部が戻らない':'両表が戻る'];
 }));
const cross=[['アオ','月草','東'],['アオ','月草','西'],['アオ','星草','東'],['アオ','星草','西']];
const paired=[cross[0],cross[3]];
const ambiguity=table('二つの元の記録から草と場所だけを取り出す',['元の関係','元の行数','人・草の表','人・場所の表'],
 [['すべての組を許す',cross],['二つの組だけ許す',paired]].map(([label,rows])=>[
  label,rows.length,...[[0,1],[0,2]].map(([a,b])=>projection(rows,a,b).map(pair=>pair.join('・')).join('、')),
 ]));
export const valleyEquivalentLedgersTrials={
 restore:single([
  '人と倉庫、倉庫と判の色を倉庫で結び、アオ東青、ビオ東青、ビオ西赤の三行に戻す',
  '人と倉庫の表だけで判の色は分かるので、倉庫と判の表を使わない',
  '人と倉庫の関係は調べず、すべての人にすべての判を用意する',
 ],0,[
  '元の表で同じ倉庫の色を繰り返していても、同じ倉庫を条件に結び、記録を取り戻せます。',
  '判の色を残している表と結びます。人と倉庫だけからは色の値が分かりません。',
  '注文に関わる倉庫を元の組と照合します。',
 ],joined),
 collisions:single([
  '草と場所の二表が同じなら、二つの元の台帳には必ず同じ組が並んでいる',
  '「四組許す」と「二組だけ許す」は、分けた表に同じ値が出ます。二通りの決まりがあり得るなら、分けた表からどちらだったか分かりません',
  '結合の結果に四組が出ると、元の組が二つだった場合も、どれが元の組か分かります',
 ],1,[
  '異なる元の関係から同じ表を作ることがあります。',
  '同じ二表から元を一つに決められません。元を復元できる規則か、別の情報を残す必要があります。',
  '結合で得た四組のどれを元の関係から取ったかまでは、その二表に記録されていません。',
 ],ambiguity),
 valid:single([
  '注文と結び付かない倉庫の判も常に復元されます。倉庫ごとの色が一つかも関係ありません',
  '分けた台帳にどんな行を追加しても、元の台帳にない関係は結合の結果に出ません',
  '注文にない倉庫の色は結合で消えます。同じ倉庫に色を二つ入れると元の約束を破ります。行が対応し、一倉庫一色であることを試す',
 ],2,[
  '結合に相手がいない行は結果に現れません。倉庫だけで色が決まる条件も確認します。',
  '分けた表だからどんな組も保存できると考えると、復元できない値や元の約束を破る行ができます。',
  '分けた表を結んで元の規則を満たし、もう一度分けた時にも両表の情報を保てる条件を考えます。',
 ],constraints),
 meaning:single([
  '元の許された記録を別の形に写し、元へ戻せることと、許された別の形のすべてに元の記録があることを考える。一件の例だけに依存しない',
  '一回の結合で元の記録と同じ行数だったので、許されたすべての記録が同じ形で表せる',
  '同じ情報を表すには、すべての表が同じ列数と同じ並びでなくてはならない',
 ],0,[
  '表現の理論では、制約を満たす記録について、形を変えても意味と情報が保存される条件を考えます。',
  '行数だけで同じ組かは決まりません。許される種類の記録と、変わった形で生じる追加の条件を確かめます。',
  '表の列数や行数が異なっても、必要な規則と変換で同じ情報を表せる場合があります。',
 ],constraints),
};
