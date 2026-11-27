import {timedAggregate,timedLate,timedOrders} from './timed-ledger.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const orders=[...timedOrders,timedLate];
const exact=timedAggregate(orders,'exact');
const asOf=timedAggregate(orders,'asof');
const prices=table('売った時刻と単価の合わせ方',['注文','発生時刻','同時刻の単価','発生時刻以前の最新単価'],
 asOf.rows.map((row,i)=>[row.id,row.time,exact.rows[i].price??'なし',row.price]));
const bins=['0以上3未満','3以上6未満'];
const buckets=table('価格を結び付けてから二つの区間で合計',['発生時刻','合計の束数','合計の代金'],
 asOf.buckets.map(({qty,revenue},i)=>[bins[i],qty,revenue]));
let runningTotal=0;
const ordered=orders.toSorted((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
const windowValues=table('元の取引の行に累計を添える',['注文','発生時刻','束数','その行までの累計'],
 ordered.map(({id,time,qty})=>{
  runningTotal+=qty;
  return [id,time,qty,runningTotal];
 }));
const updates=[['A',12],['C',7]];
const stock=new Map([['A',10],['B',3]]);
const merged=table('一致した番号の更新と新しい番号の追加',['番号','当初の束数','届いた束数','操作','台帳の結果'],
 ['A','B','C'].map(id=>{
  const incoming=updates.find(([key])=>key===id)?.[1];
  const previous=stock.get(id);
  return [id,previous??'なし',incoming??'なし',incoming===undefined?'変更なし':previous===undefined?'追加':'更新',incoming??previous];
 }));
export const valleyTimedPricesTrials={
 atTime:single([
  '売った時刻より後に決まった単価でも、時刻が近ければ取引に使う',
  '売った時刻に設定された単価だけ使う。見つからなければ値段は0とする',
  '売った時刻以前で最後に決まった単価を使う。同時刻だけが条件のときに値が見つからない場面と区別する',
 ],2,[
  'この取引では実際に売った時点で有効な単価を使うので、後で決まった単価は使いません。',
  '時刻が同じ単価がないことと、当時の単価が0であることは異なります。',
  '発生時刻より前に有効になった最新の単価を選ぶ結合です。時刻3の新しい単価は時刻4で使います。',
 ],prices),
 buckets:single([
  '0以上3未満の取引を合わせると6束と12枚。3以上6未満では4束と12枚。遅れたDも発生時刻2の区間に入る',
  'Dは最後に届くので、発生時刻が2でも3以上6未満の区間に入る',
  '同じ時刻に二つの注文がある場合は片方を消してから合計する',
 ],0,[
  '受信順と発生時刻を分け、指定した区間に合うものを全部足しました。',
  'ここでは届いた順ではなく、発生時刻で区間を決めます。',
  'BとDは同じ時刻でも別々の注文です。重複した注文番号とは区別します。',
 ],buckets),
 window:single([
  '累計を出すと注文行は消えるので、どの注文にどの累計が対応するか調べない',
  '各注文の行を残し、発生時刻と同じ時刻の注文番号の順で、そこまでの束数を累計に添える',
  '発生時刻が同じ行は、どんな順で一行ずつ足すか決めなくても、すべての累計がいつも等しい',
 ],1,[
  'グループで一行にまとめる集計のほか、行を残したまま集計を添える方法があります。',
  'ウィンドウ関数で元の行に集計値を添えます。この例は時刻・番号順で一行ずつ足し、累計2、5、6、10になります。',
  '同じ時刻の行を一行ずつ数える場合は、どちらを先にするか番号を使って決めます。',
 ],windowValues),
 merge:single([
  'Aがすでにあっても同じ番号の行を追加する。Cがなくても更新だけを行う',
  '新しい記録にBがないので、どんな通知でも既存のBを自動で削除する',
  'この通知は一部の更新です。番号が一致したAは12へ更新し、Cは7として追加し、Bは3のままにする',
 ],2,[
  '一致の有無ごとに、既存の行を更新するか、新しい行を追加するかを選びます。',
  'この場面では通知に含まれない行には何もしません。全件の置き換えとは異なります。',
  'MERGE などでは一致の条件に応じた操作を指定できます。通知の意味と、番号や更新の条件を先に決めます。',
 ],merged),
};
