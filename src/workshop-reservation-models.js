export const input=[1,1,2,3];
export const initial=count=>({count,previous:{}});
export function reserve(state,id){
 if(Object.hasOwn(state.previous,id))return {state,selected:state.previous[id],repeat:true};
 const selected=state.count>0;
 return {state:{count:state.count-Number(selected),previous:{...state.previous,[id]:selected}},selected,repeat:false};
}
const snapshot=initial(2);
const history=input.reduce(({state,steps},id)=>{
 const result=reserve(state,id);
 return {state:result.state,steps:[...steps,[String(id),result.selected?'受理':'不足',result.repeat?'再送':'初回',String(result.state.count)]]};
},{state:snapshot,steps:[]});
function reactive(){
 const bus=new EventTarget();
 const lifetime=new AbortController();
 const steps=[];
 let state=initial(2);
 bus.addEventListener('request',({detail:id})=>{
  const result=reserve(state,id);
  state=result.state;
  steps.push(result.selected?'受理':'不足');
 },{signal:lifetime.signal});
 for(const id of input)bus.dispatchEvent(new CustomEvent('request',{detail:id}));
 lifetime.abort();
 return {state,steps};
}
const fromEvents=reactive();
const common=history.steps.map(row=>row[1]).join(' → ');
const modes={
 caption:'同じ入力を、制御の流れが異なる三つの方式で処理する',
 columns:['方式','いつ処理するか','返信の順','残り'],
 rows:[
  ['手続き型','用意した列を順番に読む',common,String(history.state.count)],
  ['反応型','イベントの到着で登録した処理を呼ぶ',fromEvents.steps.join(' → '),String(fromEvents.state.count)],
  ['アクター','受信箱から一通ずつ読み、自分の記録を更新',common,String(history.state.count)],
 ],
};
const functional={
 caption:'同じ純粋な更新を、手続き、イベント受信、メッセージ処理で使う',
 columns:['依頼番号','その返信','再送か','更新後の残り'],
 rows:history.steps,
};
const one=initial(1);
const split=[reserve(one,2),reserve(one,3)];
const guarded=[reserve(one,2)];
guarded.push(reserve(guarded[0].state,3));
const independence={
 caption:'残りが1の記録を共有するとき、二つの同時実行案を比べる',
 columns:['方式','番号2','番号3','異なる番号に受理を返した数'],
 rows:[['同じ残りを二人が読んで決める',split],['更新の順を一つにそろえる',guarded]].map(([label,results])=>[
  label,...results.map(result=>result.selected?'受理':'不足'),String(results.filter(result=>result.selected).length),
 ]),
};
const counts={
 caption:'並行でも共通の約束を守る構成を選ぶ',
 columns:['構成','共有するもの','在庫を守る手順'],
 rows:[
  ['共有メモリ','同じ在庫と処理済みの番号','両方の確認と更新を一つの鍵で保護'],
  ['メッセージ','受信箱だけを共有の接点にする','一つのアクターで確認と更新を順に行う'],
  ['別々の在庫','元から独立の二つの記録','互いの在庫を変更せず、それぞれ処理'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopReservationModelsTrials={
 modes:step([
  '反応型でも必ず初めに全ての依頼を持ち、順番を先に決める必要があります。',
  '手続き型は持っている列を順に実行できます。反応型は到着で処理を呼び、アクターでは自分の受信箱から扱います。',
  '同じ依頼に対して、三方式は必ず違う個数を返します。',
 ],1,[
  '反応型では到着に応じて処理を始められます。',
  '制御が始まる理由の違いと、同じ結果を作れる条件を比較しました。',
  '同じ順と更新の規則なら、結果がそろうことを確かめられます。',
 ],modes),
 functional:step([
  '現在の記録と届いた番号を純粋な処理へ渡し、次の記録と返信を受け取ります。前の記録は変えません。',
  '純粋な処理は次の記録を返さず、どの場合でも前の記録を直接書き換えます。',
  'イベントで使うには、同じ依頼がもう一度届いたら必ず在庫を二度減らします。',
 ],0,[
  '状態を計算する処理と、どの知らせを次に届ける処理を分けられました。',
  '渡した記録を保ち、新しい記録を返す形を使います。',
  '同じ番号なら、前の返信を返して在庫はそのままです。',
 ],functional),
 independence:step([
  '新しい記録を返す純粋な処理なら、二人が同じ古い在庫から出発しても過剰な予約は絶対に起きません。',
  '互いに同じ記録を読む場合も、別々に複製して両方を確定すれば正しいです。',
  '同じ残り1を別々に読むと、両方が受理を返す場合があります。確認と更新をまとめて一つずつ行います。',
 ],2,[
  '共有する在庫をいつ読み、どちらの応答を確定するかが残ります。',
  '更新前の同じ記録から判断すると、二件受理してしまいます。',
  'オブジェクトを変えない処理と、更新の順を守る仕組みが別で必要なことを確かめました。',
 ],independence),
 compare:step([
  'どちらの方式でも、在庫の読取りだけを保護し、処理済みの番号は確認しません。',
  '共有メモリなら同じ鍵で確認と更新を囲みます。メッセージなら一つの受付だけが受信順に状態を更新できます。',
  'どの方式でも、二人の係が別々に更新してから、どちらかの結果を捨てます。',
 ],1,[
  '同じ番号の確認と在庫の変更を、まとめて守る必要があります。',
  '複数の作り方で、在庫と再送の両方の約束を保つ手順を選べました。',
  '捨てた結果がすでに返信されていれば、確定の矛盾が起きます。',
 ],counts),
};
